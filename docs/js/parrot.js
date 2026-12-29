/* The suwa: the film's parrot, drawn as bending painted sheets (from source/film/parrot.js; its painted parts are in img/su_*). */
const SUWA = (() => { let ART_SU; const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// ---------- drawing it ----------
const Q=1000,C0=Q/2;let cv,gl,pr,un,T={},buf;
const clampQ=x=>Math.min(1,Math.max(0,x)),sm=x=>{x=clampQ(x);return x*x*(3-2*x)},D=Math.PI/180;
function init(){if(cv)return;cv=cvs(Q,Q);gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:true});
 const V=`#version 300 es
 in vec2 p;in vec3 u;out vec3 v;void main(){v=u;gl_Position=vec4(p.x/${Q/2}.-1.,1.-p.y/${Q/2}.,0.,1.);}`,F=`#version 300 es
 precision highp float;in vec3 v;out vec4 o;uniform sampler2D A,B;uniform float two,a;uniform vec3 tn;void main(){vec4 c=(two>.5&&!gl_FrontFacing)?texture(B,v.xy,-.6):texture(A,v.xy,-.6);c.rgb*=v.z;c.rgb=min(c.rgb,vec3(c.a));c.rgb*=tn;o=c*a;}`;
 pr=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,V],[gl.FRAGMENT_SHADER,F]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.log(gl.getShaderInfoLog(h));gl.attachShader(pr,h)}gl.bindAttribLocation(pr,0,'p');gl.bindAttribLocation(pr,1,'u');gl.linkProgram(pr);{const m={};un=n=>n in m?m[n]:(m[n]=gl.getUniformLocation(pr,n))};gl.useProgram(pr);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(0,2,gl.FLOAT,false,20,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,20,8);gl.uniform1i(un('A'),0);gl.uniform1i(un('B'),1);
 const up=(k,im)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);T[k]=t;T[k].w=im.width;T[k].h=im.height};
 for(const n of['body','over','under','roll','feet','sit','shut'])up(n,ART_SU[n])}
// a painted sheet laid over a grid of points: at(u,v) -> [x, y, light]
function sheet(a,b,nu,nv,at,alpha=1){const P=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(at(i/nu,j/nv));const V=[],put=(i,j)=>{const p=P[j*(nu+1)+i];V.push(p[0],p[1],i/nu,j/nv,p[2]??1)};
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){put(i,j);put(i+1,j);put(i,j+1);put(i+1,j);put(i+1,j+1);put(i,j+1)}
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,T[b||a]);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,T[a]);gl.uniform1f(un('two'),b?1:0);gl.uniform1f(un('a'),alpha);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,V.length/5)}
/* p: beat = where the wings are in their stroke (radians, 0 = highest), work = 0 gliding .. 1 beating, open = 0 folded .. 1 spread,
   yaw = which way it heads when it circles (0 right, half pi towards us, pi left; leave out for a plain side view; mix 0..1 goes over from the side view to this one), bank = leans into the turn,
   pitch = nose up (radians), tail = bend of the tail, swing = angle of the invitation, feet = 0 tucked .. 1 reaching, roll = carries the invitation */
function fly(g,x,y,size,p){init();const q0=Math.max(64,Math.min(Q,Math.ceil(Q*size/(1240*.5)*2)));gl.viewport(0,Q-q0,q0,q0);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(pr);
 const k=.5,w=p.work??1,o=p.open??1,b=p.beat,cp=Math.cos(p.pitch||0),sp=Math.sin(p.pitch||0),lift=w*o*16*Math.sin(b);   // pushed up while the wings go down
 const put=(X,Y,L)=>{const u=X-1000,v=640-Y;return[C0+(u*cp-v*sp)*k,C0-(u*sp+v*cp)*k,L]};
 // in a turn: forward, up and sideways of the bird, seen from a little above
 const turn=p.yaw!=null&&(p.mix??1)>0,mix=turn?p.mix??1:0,both=(a,b)=>mix>=1?a:[b[0]+(a[0]-b[0])*mix,b[1]+(a[1]-b[1])*mix,b[2]+(a[2]-b[2])*mix],cy=Math.cos(p.yaw||0),sy=Math.sin(p.yaw||0),cb=Math.cos(p.bank||0),sb=Math.sin(p.bank||0),space=(f,u,s,L)=>{const u1=u*cb+s*sb,s1=s*cb-u*sb,f2=f*cp-u1*sp,u2=f*sp+u1*cp;return[C0+(f2*cy-s1*sy)*k,C0+((f2*sy+s1*cy)*.5-u2*.87)*k,L]};
 const wing=side=>{const L=690,HT=310,N=22,M=5,span=[],amp=46*w,lead=.12*side;let sx=0,sy=0,sz=0;
  for(let i=0;i<=N;i++){const s=i/N,c=Math.cos(b-1.15*s-lead*.0),up=clampQ(.5-.62*Math.sin(b-.55)*1)*w,   // up: how far into the upstroke, when the hand folds
    hand=sm((s-.3)/.42),th=(2+14*w+amp*(1+.28*s)*c*(1)+9*s*s*(1-w)-10*w*s*s)*D*o+(1-o)*-14*D,ch=(4+13*s+up*(44*hand-9*(1-hand))+(1-o)*(74-10*s))*D;
    if(i){sx-=Math.sin(ch)*L/N;sy+=Math.sin(th)*Math.cos(ch)*L/N;sz+=Math.cos(th)*Math.cos(ch)*L/N}
    const tw=(-5+w*24*Math.sin(b-.35-.8*s)*(.25+.75*s))*D,ca=ch*.72;span.push([sx,sy,sz,-Math.cos(ca)*Math.cos(tw),Math.sin(tw)*Math.cos(ca)-Math.sin(ca)*Math.sin(th)*.6,-Math.sin(ca)*Math.cos(th),th])}
  const X0=1082,Y0=590;sheet('over','under',N,M,(u,v)=>{const q=span[Math.round(u*N)],c=(v-.12)*HT*(o*.35+.65),px=q[0]+q[3]*c,py=q[1]+q[4]*c,pz=q[2]+q[5]*c+34,
    X=X0+px-side*pz*(.2-.12*(1-w)),Y=Y0-(py*.9-side*pz*(.46+.12*(1-w)))-lift,l=(side>0?1:.86)*(1.02+.16*Math.sin(q[6])*-side-.1*v*(1-u));const flat=put(X,Y,l);return turn?both(space(X0-1000+px,640-Y0+py+lift,side*pz,.95-.1*v*(1-u)),flat):flat});};
 // facing: the near wing shows its upper side when it lies below our eye
 const face=s=>{gl.frontFace(s>0?gl.CW:gl.CCW)};
 const near=turn&&cy<0?-1:1;face(-near);wing(-near);
 if(p.feet>.01&&mix<1)sheet('feet',null,1,1,(u,v)=>put(890+u*128-v*30*p.feet,770+v*120*p.feet-lift,1),clampQ(p.feet*2)*(1-mix));
 const spine=X=>{const S=[[120,905],[400,835],[700,740],[800,735],[1030,668],[1160,592],[1290,590]];let i=0;while(i<5&&X>S[i+1][0])i++;return S[i][1]+(S[i+1][1]-S[i][1])*(X-S[i][0])/(S[i+1][0]-S[i][0])},level=sm(Math.abs(cy)/.65),Fx=cp*cy,Fy=cp*sy*.5-sp*.87,Fl=Math.hypot(Fx,Fy)||1,body=(m,a)=>sheet('body',null,30,2,(u,v)=>{const X=u*1500,Y=440+v*560,t=Math.pow(clampQ((800-X)/690),1.5),h=sm((X-1000)/220),Y2=Y+t*250*(p.tail||0)-lift*(1-.72*h)*(1-.35*t);const f=X-1000,mid=640-spine(X)-(Y2-Y),n=(640-Y2-mid*(1-level))*.95*m/Fl;return both([C0+(f*Fx+n*Fy)*k,C0+(f*Fy-n*Fx)*k,1],mix<1?put(X+t*t*40*Math.abs(p.tail||0),Y2,1):[0,0,1])},a);
 if(turn){const m=sm((cy+.3)/.6);if(m<1)body(-1,1);if(m>0)body(1,m)}   // round like a real body: as thick from every side, and its two sides melt into each other when it is end on (seen so, the line of its back is straight)
 else sheet('body',null,30,2,(u,v)=>{const X=u*1500,Y=440+v*560,t=Math.pow(clampQ((800-X)/690),1.5),h=sm((X-1000)/220);return put(X+t*t*40*Math.abs(p.tail||0),Y+t*250*(p.tail||0)-lift*(1-.72*h)*(1-.35*t),1)});
 if(p.roll!==false){const a=(p.swing||0)-(p.pitch||0)*-1,cs=Math.cos(a),sn_=Math.sin(a);const hang=-20*Math.abs(cy),side0=put(1330,668-lift*.28),[ax,ay]=turn?both([C0+(318*Fx+hang*Fy)*k,C0+(318*Fy-hang*Fx)*k+4,1],[side0[0],side0[1],1]):side0;sheet('roll',null,1,1,(u,v)=>{const X=(u*240-115)*k,Y=(v*220-8)*k;const q=p.swing||0;return[ax+X*Math.cos(q)-Y*Math.sin(q),ay+X*Math.sin(q)+Y*Math.cos(q),1]})}
 face(near);wing(near);
 const s=size/(1240*k);g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.globalAlpha*=p.a??1;g.drawImage(cv,0,0,q0,q0,x-C0*s,y-C0*s,Q*s,Q*s);g.restore()}
/* sitting: x, y = where the feet hold on. turn = head tilt, breath, shut = blink, flick = tail, lean = body tips forward, squat = knees bend, swing = the invitation */
function sit(g,x,y,size,p={}){init();const q0=Math.max(64,Math.min(Q,Math.ceil(Q*size/(1240*.5)*2)));gl.viewport(0,Q-q0,q0,q0);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(pr);gl.uniform3f(un('tn'),...(p.tone||[1,1,1]));const k=.5,ln=p.lean||0,cl=Math.cos(ln),sl=Math.sin(ln),sq=1-(p.squat||0),tn=p.turn||0;
 const put=(X,Y)=>{const h=sm((372-Y)/110)*tn,cx=505,cy=345,dx=X-cx,dy=Y-cy;X=cx+dx*Math.cos(h)-dy*Math.sin(h);Y=cy+dx*Math.sin(h)+dy*Math.cos(h);
  const b=sm((Y-380)/120)*(1-sm((Y-640)/160));X+=(X-470)*b*.012*(p.breath||0);const t=Math.pow(clampQ((Y-860)/500),1.5);X-=t*150*(p.flick||0);
  let u=X-468,v=Y-850;if(v<0)v*=sq;const m=1-sm((v)/160)*.55,a=ln*m;return[C0+(u*Math.cos(a)-v*Math.sin(a))*k-20,C0+120+(u*Math.sin(a)+v*Math.cos(a))*k,1]};
 gl.frontFace(gl.CCW);sheet(p.shut?'shut':'sit',null,12,30,(u,v)=>put(u*900,v*1420));
 if(p.roll!==false){const[ax,ay]=put(657,300),q=p.swing||0;sheet('roll',null,1,1,(u,v)=>{const X=(u*240-115)*k,Y=(v*220-8)*k;return[ax+X*Math.cos(q)-Y*Math.sin(q),ay+X*Math.sin(q)+Y*Math.cos(q),1]})}
 const s=size/(1240*k);g.save();g.imageSmoothingQuality='high';g.globalAlpha*=p.a??1;g.drawImage(cv,0,0,q0,q0,x-(C0-20)*s,y-(C0+120)*s,Q*s,Q*s);g.restore()}
let on=false;const when=f=>(...a)=>{if(on)f(...a)};return{fly:when(fly),sit:when(sit),ready:a=>{ART_SU=a;init();on=true}}})();
