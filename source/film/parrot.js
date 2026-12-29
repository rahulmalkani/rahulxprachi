/* The suwa of the song: a green parrot, painted in code as a watercolour with ink lines, that carries the invitation from the hills.
   It is not a flip-book: each wing is a painted surface in space, bent along its length, so it turns, foreshortens and trails as a real one does.
   SUWA.fly(ctx, x, y, size, pose) and SUWA.sit(ctx, x, y, size, pose); every pose is worked out from time alone. */
const SUWA = (() => {
// brushes: uneven ink line, washes that pool at their edges, colour bleeding wet in wet, paper grain
const rnd=(i,s=1)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5453;return v-Math.floor(v)}, cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const svg=document.createElementNS('http://www.w3.org/2000/svg','path');
const pts=(d,n)=>{svg.setAttribute('d',d);const L=svg.getTotalLength(),m=n||Math.max(8,L/5|0);return Array.from({length:m+1},(_,i)=>{const p=svg.getPointAtLength(L*i/m);return[p.x,p.y]})};
const sn=(x,s)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return rnd(i,s)*(1-u)+rnd(i+1,s)*u};
function ink(g,d,w,o={}){d.split(/(?=M)/).filter(x=>x.trim()).forEach((x,i)=>ink1(g,x,w,{...o,s:(o.s||1)+i*13}))}
function ink1(g,d,w,{a=.92,col='#2b201c',s=1,taper=1,gap=0}={}){const P=pts(d),n=P.length;g.save();g.fillStyle=col;let L=[],R=[];const flush=()=>{if(L.length>1){g.globalAlpha=a;g.beginPath();L.concat(R.reverse()).forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill()}L=[];R=[]};
 for(let i=0;i<n;i++){const[x,y]=P[i],[x0,y0]=P[Math.max(0,i-1)],[x1,y1]=P[Math.min(n-1,i+1)],l=Math.hypot(x1-x0,y1-y0)||1,nx=-(y1-y0)/l,ny=(x1-x0)/l,u=i/(n-1),t=taper?Math.min(1,.25+4*Math.min(u,1-u)):1,h=w*.5*t*(.6+.8*sn(i*.09,s)),j=(sn(i*.13,s+7)-.5)*w*.5;if(gap&&sn(i*.11,s+3)<gap){flush();continue}L.push([x+nx*(h+j),y+ny*(h+j)]);R.push([x-nx*(h-j),y-ny*(h-j)])}flush();g.restore()}
function wash(g,W,H,d,stops,ax,{edge='#1f4a2c',ea=.5,ew=14,blooms=[],bn=40,br=60,s=1,a=1,box}={}){const c=cvs(W,H),k=c.getContext('2d'),p=new Path2D(d);k.save();
 // slightly ragged edge
 const P=pts(d),q=new Path2D();P.forEach(([x,y],i)=>{const v=(sn(i*.35,s)-.5)*5;q[i?'lineTo':'moveTo'](x+v,y+(sn(i*.35,s+4)-.5)*5)});q.closePath();k.clip(q);
 const l=k.createLinearGradient(...ax);stops.forEach(([o,col])=>l.addColorStop(o,col));k.fillStyle=l;k.fillRect(0,0,W,H);
 const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),bx=box||[Math.min(...xs),Math.min(...ys),Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)];
 for(let i=0;i<bn&&blooms.length;i++){const r=br*(.4+rnd(i,s+1)),x=bx[0]+rnd(i,s+2)*bx[2],y=bx[1]+rnd(i,s+3)*bx[3];k.filter=`blur(${r*.35}px)`;k.globalAlpha=.16+.2*rnd(i,s+5);k.fillStyle=blooms[i%blooms.length];k.beginPath();k.ellipse(x,y,r,r*(.4+.5*rnd(i,s+6)),rnd(i,s+8)*3,0,7);k.fill()}
 // a few hard tide marks, as when a wet stroke dries over another
 k.filter='none';for(let i=0;i<7&&blooms.length;i++){k.globalAlpha=.1;k.fillStyle=edge;const x=bx[0]+rnd(i,s+11)*bx[2],y=bx[1]+rnd(i,s+12)*bx[3],r=br*(.7+rnd(i,s+13));k.beginPath();for(let v=0;v<=24;v++){const o=v/24*6.283,m=r*(.7+.5*sn(v%24*.6,s+20+i));k.lineTo(x+Math.cos(o)*m,y+Math.sin(o)*m*.6)}k.fill()}
 // pigment pools at the edge
 k.filter=`blur(${ew*.45}px)`;k.globalAlpha=ea;k.strokeStyle=edge;k.lineWidth=ew;k.stroke(q);k.restore();g.save();g.globalAlpha=a;g.drawImage(c,0,0);g.restore()}
// the invitation: a small roll of handmade paper hanging from a red thread
function scrollAt(g,x,y,k){g.save();g.translate(x,y);g.scale(k,k);ink(g,'M0 0 C6 34 -2 60 4 92 M0 0 C14 30 16 62 6 92',5,{col:'#a5262f',s:50,taper:0});g.translate(6,112);g.rotate(-.16);const W=900,H=1420,r='M-80 -20 C-88 -10 -88 12 -80 22 L80 22 C88 12 88 -10 80 -20 Z',c=cvs(260,120),q=c.getContext('2d');q.translate(130,60);
 q.fillStyle='#f0dfb4';q.fill(new Path2D(r));q.save();q.clip(new Path2D(r));q.filter='blur(6px)';q.fillStyle='#c79a5a';q.globalAlpha=.6;q.fillRect(-90,10,180,16);q.fillStyle='#fff8df';q.globalAlpha=.8;q.fillRect(-90,-14,180,10);q.restore();g.drawImage(c,-130,-60);
 ink(g,r,5,{s:51,taper:0});ink(g,'M80 -20 C70 -10 70 12 80 22 M80 -10 C75 -4 75 6 80 12',3.4,{s:53});g.fillStyle='#a5262f';g.fillRect(-9,-21,16,43);ink(g,'M-9 -21 L-9 22 M7 -21 L7 22',2.6,{s:55,a:.6});ink(g,'M0 20 C-10 40 -20 48 -16 62 M2 20 C10 38 16 46 14 58',5,{col:'#a5262f',s:56});g.restore()}
function grain(c,amt=26){const g=c.getContext('2d'),I=g.getImageData(0,0,c.width,c.height),d=I.data,W=c.width,H=c.height,N=(q,s)=>{const w=Math.ceil(W/q)+2,h=Math.ceil(H/q)+2,a=new Float32Array(w*h).map((_,i)=>rnd(i,s));return(x,y)=>{x/=q;y/=q;const i=x|0,j=y|0,u=x-i,v=y-j;return(a[j*w+i]*(1-u)+a[j*w+i+1]*u)*(1-v)+(a[j*w+w+i]*(1-u)+a[j*w+w+i+1]*u)*v}},n1=N(4,31),n2=N(9,32),n3=N(70,33);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(!d[i+3])continue;const v=(n1(x,y)-.5)*amt+(n2(x,y)-.5)*amt*.9+(n3(x,y)-.5)*amt*1.1,L=(d[i]+d[i+1]+d[i+2])/765,k=.35+L;d[i]+=v*k;d[i+1]+=v*k;d[i+2]+=v*k*.85}g.putImageData(I,0,0)}

const G={hi:'#ccd083',lt:'#9bb263',md:'#6a9355',dk:'#3f6c47',deep:'#274c39'};
// perched, looking right. The feet hold the perch at (540,762)
function parrot({scroll=true,shut=false}={}){const W=900,H=1420,c=cvs(W,H),g=c.getContext('2d');
 const body='M520 112 C452 108 398 152 388 224 C382 276 380 318 356 372 C318 452 290 540 288 640 C286 720 300 790 336 846 C400 852 470 826 520 776 C590 706 640 590 632 480 C628 424 612 392 616 340 C624 312 634 280 630 226 C624 158 580 116 520 112 Z';
 const tail='M306 760 C276 880 226 1040 196 1190 C184 1256 172 1310 166 1352 C176 1360 186 1352 196 1338 C246 1240 316 1080 372 960 C396 908 420 860 440 824 Z', tail2='M372 800 C356 900 318 1010 280 1110 C262 1158 250 1190 246 1212 C258 1214 268 1206 280 1190 C340 1094 408 950 452 820 Z';
 const wing='M352 392 C410 372 476 398 494 470 C512 556 470 668 410 770 C372 832 318 900 262 962 C262 900 264 850 268 800 C270 660 292 500 352 392 Z';
 const head='M520 112 C452 108 398 152 388 224 C384 262 386 290 380 318 C430 352 540 372 616 340 C624 312 634 280 630 226 C624 158 580 116 520 112 Z';
 wash(g,W,H,tail2,[[0,G.dk],[.5,'#4f8a5e'],[1,'#c9c56c']],[400,800,250,1210],{blooms:[G.dk,G.lt],s:3,br:34,ew:9});
 wash(g,W,H,tail,[[0,G.dk],[.45,'#3f7f63'],[.8,'#6f9f5c'],[1,'#d8cd77']],[380,780,170,1350],{blooms:['#2f6f6a',G.lt,G.dk],s:4,br:40,ew:10});
 ink(g,'M452 820 C408 950 340 1094 280 1190 C268 1206 258 1214 246 1212',6,{s:25});ink(g,'M306 760 C276 880 226 1040 196 1190 C184 1256 172 1310 166 1352 C176 1360 186 1352 196 1338 C246 1240 316 1080 372 960 C396 908 420 860 440 824',6.5,{s:24});ink(g,'M330 860 C292 980 236 1130 184 1330 M352 900 C320 1000 270 1110 226 1230',3.2,{a:.55,s:70});ink(g,'M414 880 C376 990 330 1080 274 1180',3,{a:.5,s:71});
 const BEAKED=1;
 for(const[x,s]of[[446,1],[490,2]]){g.save();g.translate(0,s==2?-16:-4);const f=`M${x-14} 812 C${x-26} 824 ${x-27} 850 ${x-15} 862 C${x-6} 870 ${x+3} 866 ${x+5} 856 C${x+10} 868 ${x+24} 867 ${x+28} 855 C${x+32} 838 ${x+24} 814 ${x+10} 800 Z`;wash(g,W,H,f,[[0,'#c9a69a'],[1,'#a77e74']],[x,800,x,868],{edge:'#6b4840',ew:6,s:s+40,blooms:['#dcc2b6'],br:12,bn:8});ink(g,f,5,{s:s+9});ink(g,`M${x+5} 856 C${x+4} 842 ${x} 832 ${x-2} 822`,3.6,{s:s+12});g.restore()}
 wash(g,W,H,body,[[0,G.dk],[.3,G.md],[.62,G.lt],[1,G.hi]],[300,520,640,600],{blooms:[G.lt,G.hi,G.md,'#a9bf60'],bn:70,s:1,ew:16});
 // soft shade under the breast and by the vent
 g.save();g.clip(new Path2D(body));g.filter='blur(26px)';g.globalAlpha=.42;g.fillStyle=G.dk;g.beginPath();g.ellipse(430,830,150,60,-.4,0,7);g.fill();g.globalAlpha=.3;g.beginPath();g.ellipse(520,372,120,26,.1,0,7);g.fill();g.globalAlpha=.5;g.fillStyle='#e3dd94';g.beginPath();g.ellipse(588,500,34,92,.05,0,7);g.fill();g.restore();
 wash(g,W,H,head,[[0,'#4e8a4c'],[.55,'#82ad58'],[1,'#a9c166']],[420,130,620,330],{blooms:[G.lt,G.md,G.hi],bn:36,br:40,s:8,ea:.28,a:.9});
 // the ring: dark at the throat, rose at the nape
 g.save();g.clip(new Path2D(body));g.filter='blur(1.5px)';g.globalAlpha=.85;g.strokeStyle='#2c2a2a';g.lineCap='round';g.lineWidth=15;g.beginPath();g.moveTo(618,322);g.bezierCurveTo(590,356,540,362,494,346);g.stroke();g.globalAlpha=.8;g.strokeStyle='#cf6f6a';g.lineWidth=14;g.beginPath();g.moveTo(500,349);g.bezierCurveTo(456,342,414,326,376,304);g.stroke();g.restore();
 wash(g,W,H,wing,[[0,'#4c8a4a'],[.45,'#3b7a48'],[.8,'#2c6450'],[1,'#27504f']],[440,390,280,950],{blooms:[G.md,G.lt,G.deep,'#6fa253'],bn:60,br:46,s:12,ew:14,edge:'#173c2b',ea:.6});
 // feathers: small scallops above, long quills below
 g.save();g.clip(new Path2D(wing));let n=0;for(let r=0;r<6;r++)for(let q=0;q<6;q++){const x=486-q*36-r*7+(r%2)*17,y=430+r*42+q*6,k=25;const d=`M${x-k*.75} ${y-6} C${x-k*.7} ${y+k*.8} ${x+k*.45} ${y+k} ${x+k*.72} ${y-4}`;g.globalAlpha=.3;g.fillStyle=n%3?'#a9c66b':'#1f5238';g.fill(new Path2D(d+'Z'));ink(g,d,3.4,{a:.62,s:++n,col:'#17301f'})}
 for(let k=0;k<6;k++){const x=474-k*30,y=640+k*14,d=`M${x} ${y} C${x-26} ${y+100} ${x-74} ${y+190} ${278-k*2} ${948-k*20}`;g.globalAlpha=.28;g.strokeStyle=k%2?'#86b065':'#4d8f74';g.lineWidth=13;g.stroke(new Path2D(d));ink(g,d,4.4,{a:.75,s:60+k,col:'#152c20'})}g.restore();
 // outline
 ink(g,'M520 112 C452 108 398 152 388 224 C382 276 380 318 356 372 C330 428 308 486 298 548',9,{s:20});ink(g,'M520 112 C580 116 624 158 630 226 M616 340 C612 392 628 424 632 480 C640 590 590 706 520 776 C486 806 452 828 420 838',8,{s:21});ink(g,'M612 300 C614 330 612 380 622 424 C632 470 636 520 622 580 C606 650 570 726 520 776',8.5,{s:22});
 ink(g,wing+'',7,{s:23,taper:0});
 ink(g,'M566 470 C572 486 572 498 568 510 M548 560 C556 574 556 588 550 600 M584 566 C590 580 588 594 582 604 M520 660 C526 672 524 686 516 696',3,{a:.4,s:26,col:'#2c4a2a'});
 // beak: yellow, as the song says
 g.save();g.translate(606,232);g.scale(.84,.84);g.translate(-606,-232);
 const up='M606 178 C650 172 690 204 694 258 C695 282 688 304 676 322 C672 300 658 282 634 276 C620 272 610 262 604 246 Z', lo='M612 266 C632 272 650 284 656 304 C646 320 626 318 614 304 C606 292 606 278 612 266 Z';
 wash(g,W,H,lo,[[0,'#c98a3a'],[1,'#9a5f2b']],[610,270,650,315],{edge:'#6d3a18',ew:7,s:30});wash(g,W,H,up,[[0,'#f2cf6a'],[.55,'#e9ad3f'],[1,'#cf6a2c']],[620,185,682,318],{edge:'#a24a1c',ew:9,blooms:['#f7e09a','#df8a34'],br:16,bn:12,s:31});ink(g,lo,5,{s:32,taper:0});ink(g,up,6.5,{s:33,taper:0});g.fillStyle='#4b2a18';g.globalAlpha=.8;g.beginPath();g.ellipse(622,196,5,3.4,.4,0,7);g.fill();g.globalAlpha=1;
 g.restore();
 // eye
 g.fillStyle='#e6d9a8';g.beginPath();g.ellipse(560,208,18,16,0,0,7);g.fill();ink(g,'M542 208 a18 16 0 1 1 36 0 a18 16 0 1 1 -36 0',3.4,{s:40,taper:0,a:.8});g.fillStyle='#d98b3c';g.beginPath();g.arc(561,208,13,0,7);g.fill();g.fillStyle='#17110f';g.beginPath();g.arc(562,208,9.5,0,7);g.fill();g.fillStyle='#fffdf4';g.beginPath();g.arc(565,204,3,0,7);g.fill();ink(g,'M536 196 C546 184 568 182 582 194',4,{s:41,a:.7});
 if(shut){g.save();g.filter='blur(2px)';g.fillStyle='#8aa960';g.beginPath();g.ellipse(560,207,21,19,0,0,7);g.fill();g.restore();ink(g,'M540 210 C550 220 570 220 581 209',4.4,{s:44,a:.85})}
 if(scroll){scrollAt(g,655,300,1)}
 grain(c);return c}


// ---------- the parts of the flying bird ----------
function bodyArt(){const W=1500,H=560,c=cvs(W,H),g=c.getContext('2d');g.translate(0,-440);
 const tail='M760 668 C600 716 360 806 120 892 C102 902 104 916 122 916 C340 890 570 846 790 786 Z',tail2='M740 740 C600 812 420 876 280 926 C268 936 276 946 294 944 C470 912 640 860 810 790 Z',
 body='M1290 560 C1272 506 1218 484 1162 494 C1112 502 1076 530 1030 548 C940 574 830 622 740 672 C700 696 690 730 700 766 C760 800 850 806 930 794 C1040 778 1140 738 1204 692 C1242 668 1280 640 1292 604 C1296 588 1296 574 1290 560 Z';
 wash(g,W,1000,tail2,[[0,G.md],[1,'#cfc874']],[780,780,280,935],{blooms:[G.dk,G.lt],s:5,ew:9});ink(g,'M810 790 C640 860 470 912 294 944 C276 946 268 936 280 926 C420 876 600 812 740 740',6,{s:11});
 wash(g,W,1000,tail,[[0,G.dk],[.5,'#46806a'],[1,'#d5cc7c']],[760,720,120,905],{blooms:['#35716c',G.lt],s:6,ew:10});ink(g,'M790 786 C570 846 340 890 122 916 C104 916 102 902 120 892 C360 806 600 716 760 668',7,{s:12});ink(g,'M720 730 C530 790 340 850 160 902 M760 756 C590 806 420 852 260 884',3.2,{a:.5,s:13});
 wash(g,W,1000,body,[[0,G.dk],[.34,G.md],[.62,G.lt],[1,G.hi]],[960,540,1010,800],{blooms:[G.lt,G.hi,G.md],bn:60,s:7});
 g.save();g.clip(new Path2D(body));g.filter='blur(16px)';g.globalAlpha=.4;g.fillStyle=G.dk;g.beginPath();g.ellipse(770,700,90,40,-.35,0,7);g.fill();g.filter='blur(1.5px)';g.globalAlpha=.85;g.strokeStyle='#2c2a2a';g.lineWidth=14;g.beginPath();g.moveTo(1196,694);g.bezierCurveTo(1150,668,1128,640,1118,606);g.stroke();g.strokeStyle='#c9716b';g.lineWidth=13;g.beginPath();g.moveTo(1118,606);g.bezierCurveTo(1110,570,1108,540,1112,500);g.stroke();g.filter='none';
 let n=0;for(let r=0;r<3;r++)for(let q=0;q<8;q++){const x=1040-q*40-r*10,y=572+q*16+r*30,k=20,d=`M${x} ${y-k*.7} C${x-k} ${y-k*.6} ${x-k*1.1} ${y+k*.5} ${x-4} ${y+k*.75}`;ink(g,d,3,{a:.35,s:++n+180,col:'#17301f'})}g.restore();
 ink(g,'M1290 560 C1272 506 1218 484 1162 494 C1112 502 1076 530 1030 548 C940 574 830 622 740 672',8,{s:14});ink(g,'M1268 638 C1246 662 1224 680 1204 692 C1140 738 1040 778 930 794 C880 802 840 803 800 798',8,{s:15});
 g.save();g.translate(1290,600);g.rotate(.16);g.scale(.8,.8);const up='M-14 -58 C30 -64 70 -32 74 22 C75 46 68 68 56 86 C52 64 38 46 14 40 C0 36 -10 26 -16 10 Z',lo='M-14 26 C12 34 30 48 36 68 C26 84 6 82 -8 68 C-16 56 -18 40 -14 26 Z';g.fillStyle='#a8692f';g.fill(new Path2D(lo));g.fillStyle='#e9ad3f';g.fill(new Path2D(up));g.save();g.clip(new Path2D(up));g.filter='blur(7px)';g.fillStyle='#cf6a2c';g.globalAlpha=.8;g.beginPath();g.ellipse(66,70,20,40,0,0,7);g.fill();g.fillStyle='#f8e2a0';g.beginPath();g.ellipse(20,-36,30,12,.4,0,7);g.fill();g.restore();ink(g,lo,5.5,{s:32,taper:0});ink(g,up,7,{s:33,taper:0});g.restore();
 g.fillStyle='#e6d9a8';g.beginPath();g.ellipse(1236,560,17,15,0,0,7);g.fill();ink(g,'M1219 560 a17 15 0 1 1 34 0 a17 15 0 1 1 -34 0',3.4,{s:40,taper:0,a:.8});g.fillStyle='#d98b3c';g.beginPath();g.arc(1237,560,12,0,7);g.fill();g.fillStyle='#17110f';g.beginPath();g.arc(1238,560,9,0,7);g.fill();g.fillStyle='#fffdf4';g.beginPath();g.arc(1241,556,3,0,7);g.fill();
 grain(c);return c}
// a spread wing: shoulder at the left, tip at the right, front edge at the top. Seen from above (over) or from below.
function wingArt(over){const W=1400,H=620,c=cvs(W,H),g=c.getContext('2d');
 let d='M6 120 C120 60 300 26 470 30 C620 34 800 74 980 150 C1130 214 1280 306 1386 402 C1330 398 1300 392 1262 384';
 const tips=[[1310,470,1190,414],[1214,516,1096,440],[1108,540,996,462],[1000,552,896,480],[896,560,800,496]];let px=1262,py=384;for(const[x,y,bx,by]of tips){d+=` C${px+20} ${py+30} ${x-10} ${y-16} ${x} ${y} C${x-44} ${y-4} ${bx+30} ${by+16} ${bx} ${by}`;px=bx;py=by}
 for(let k=0;k<7;k++){const x=800-k*108,y=496+k*3;d+=` C${x-4} ${y+62} ${x-72} ${y+72} ${x-108} ${y+3}`}d+=' C30 500 4 300 6 120 Z';
 const col=over?[[0,'#7fa655'],[.3,'#5f9150'],[.62,'#3f7350'],[1,'#2f5c55']]:[[0,'#b9c67c'],[.35,'#93ab6c'],[.7,'#76917a'],[1,'#5f7d74']];
 wash(g,W,H,d,col,[300,20,760,620],{blooms:over?[G.lt,G.md,G.deep,'#7fa45a']:['#cfd694','#8aa57a','#6d8d7c'],bn:80,br:60,s:over?9:10,edge:over?'#1b402f':'#3d5a48',ew:14,ea:.55});
 g.save();g.clip(new Path2D(d));const dark=over?'#152c20':'#33493c';let n=0;
 // long quills, then rows of coverts laid over their roots
 [[1386,402],[1310,470],[1214,516],[1108,540],[1000,552],[896,560]].forEach(([x,y],k)=>{const a=560-k*30,b=130+k*34;g.globalAlpha=.2;g.strokeStyle=over?(k%2?'#8fb56b':'#4f9080'):'#dfe3b8';g.lineWidth=22;g.stroke(new Path2D(`M${a} ${b} C${a+(x-a)*.4} ${b+10} ${a+(x-a)*.75} ${b+(y-b)*.6} ${x} ${y}`));ink(g,`M${a} ${b} C${a+(x-a)*.4} ${b+10} ${a+(x-a)*.75} ${b+(y-b)*.6} ${x} ${y}`,4.6,{a:.62,s:k+300,col:dark})});
 for(const[x,bx,by]of[[1262,700,170],[1190,660,205],[1096,620,240],[996,585,270],[896,555,300]])ink(g,`M${x} ${384+(1262-x)*.26} C${x-150} ${330+(1262-x)*.2} ${bx+130} ${by+20} ${bx} ${by}`,3.4,{a:.45,s:x,col:dark});
 for(let k=0;k<7;k++){const x=750-k*108;ink(g,`M${x+50} ${498+k*3} C${x+52} 430 ${x+46} 380 ${x+34} 330`,3.8,{a:.55,s:k+330,col:dark});ink(g,`M${x-4} ${556+k*3} C${x+2} 470 ${x} 420 ${x-8} 350`,2.8,{a:.3,s:k+345,col:dark})}
 const row=(y0,x0,x1,k,bend)=>{for(let x=x1;x>x0;x-=k*1.25){const y=y0+bend*Math.pow(Math.max(0,x-430)/600,1.6),q=`M${x-k*.72} ${y-k*.5} C${x-k*.7} ${y+k*.7} ${x+k*.5} ${y+k*.8} ${x+k*.72} ${y-k*.4}`;g.globalAlpha=over?.3:.24;g.fillStyle=++n%3?(over?'#b3cd78':'#e4e6b4'):(over?'#24533b':'#7d9a72');g.fill(new Path2D(q+'Z'));ink(g,q,3.4,{a:over?.55:.36,s:n+400,col:dark})}};
 row(318,20,800,46,130);row(250,20,720,38,110);row(192,16,640,31,90);row(142,60,580,26,70);row(98,150,540,22,50);g.restore();
 ink(g,d.slice(0,d.indexOf(' C30 500')),over?9:8,{s:over?24:25,taper:0});grain(c);return c}
function rollArt(){const c=cvs(240,220),g=c.getContext('2d');scrollAt(g,112,8,1);grain(c);return c}
function feetArt(){const c=cvs(160,150),g=c.getContext('2d');for(const[x,s]of[[52,1],[100,2]]){const f=`M${x-8} 6 C${x-14} 40 ${x-20} 64 ${x-34} 104 C${x-30} 116 ${x-18} 112 ${x-12} 92 C${x-14} 124 ${x+2} 132 ${x+4} 96 C${x+16} 122 ${x+28} 114 ${x+20} 96 C${x+12} 70 ${x+8} 36 ${x+10} 6 Z`;wash(g,160,150,f,[[0,'#c9a69a'],[1,'#a77e74']],[x,0,x,130],{edge:'#6b4840',ew:6,s:s+40});ink(g,f,5,{s:s+9})}return c}

// ---------- drawing it ----------
const Q=1000,C0=Q/2;let cv,gl,pr,un,T={},buf;
const clampQ=x=>Math.min(1,Math.max(0,x)),sm=x=>{x=clampQ(x);return x*x*(3-2*x)},D=Math.PI/180;
function init(){if(cv)return;cv=cvs(Q,Q);gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:true});
 const V=`#version 300 es
 in vec2 p;in vec3 u;out vec3 v;void main(){v=u;gl_Position=vec4(p.x/${Q/2}.-1.,1.-p.y/${Q/2}.,0.,1.);}`,F=`#version 300 es
 precision highp float;in vec3 v;out vec4 o;uniform sampler2D A,B;uniform float two,a;void main(){vec4 c=(two>.5&&!gl_FrontFacing)?texture(B,v.xy,-.6):texture(A,v.xy,-.6);c.rgb*=v.z;c.rgb=min(c.rgb,vec3(c.a));o=c*a;}`;
 pr=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,V],[gl.FRAGMENT_SHADER,F]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.log(gl.getShaderInfoLog(h));gl.attachShader(pr,h)}gl.bindAttribLocation(pr,0,'p');gl.bindAttribLocation(pr,1,'u');gl.linkProgram(pr);un=n=>gl.getUniformLocation(pr,n);gl.useProgram(pr);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(0,2,gl.FLOAT,false,20,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,20,8);gl.uniform1i(un('A'),0);gl.uniform1i(un('B'),1);
 const up=(k,im)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);T[k]=t;T[k].w=im.width;T[k].h=im.height};
 up('body',bodyArt());up('over',wingArt(true));up('under',wingArt(false));up('roll',rollArt());up('feet',feetArt());up('sit',parrot({scroll:false}));up('shut',parrot({scroll:false,shut:true}))}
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
 const s=size/(1240*k);g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.globalAlpha*=p.a??1;if(p.tone)g.filter=p.tone;g.drawImage(cv,0,0,q0,q0,x-C0*s,y-C0*s,Q*s,Q*s);g.restore()}
/* sitting: x, y = where the feet hold on. turn = head tilt, breath, shut = blink, flick = tail, lean = body tips forward, squat = knees bend, swing = the invitation */
function sit(g,x,y,size,p={}){init();const q0=Math.max(64,Math.min(Q,Math.ceil(Q*size/(1240*.5)*2)));gl.viewport(0,Q-q0,q0,q0);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(pr);const k=.5,ln=p.lean||0,cl=Math.cos(ln),sl=Math.sin(ln),sq=1-(p.squat||0),tn=p.turn||0;
 const put=(X,Y)=>{const h=sm((372-Y)/110)*tn,cx=505,cy=345,dx=X-cx,dy=Y-cy;X=cx+dx*Math.cos(h)-dy*Math.sin(h);Y=cy+dx*Math.sin(h)+dy*Math.cos(h);
  const b=sm((Y-380)/120)*(1-sm((Y-640)/160));X+=(X-470)*b*.012*(p.breath||0);const t=Math.pow(clampQ((Y-860)/500),1.5);X-=t*150*(p.flick||0);
  let u=X-468,v=Y-850;if(v<0)v*=sq;const m=1-sm((v)/160)*.55,a=ln*m;return[C0+(u*Math.cos(a)-v*Math.sin(a))*k-20,C0+120+(u*Math.sin(a)+v*Math.cos(a))*k,1]};
 gl.frontFace(gl.CCW);sheet(p.shut?'shut':'sit',null,12,30,(u,v)=>put(u*900,v*1420));
 if(p.roll!==false){const[ax,ay]=put(657,300),q=p.swing||0;sheet('roll',null,1,1,(u,v)=>{const X=(u*240-115)*k,Y=(v*220-8)*k;return[ax+X*Math.cos(q)-Y*Math.sin(q),ay+X*Math.sin(q)+Y*Math.cos(q),1]})}
 const s=size/(1240*k);g.save();g.imageSmoothingQuality='high';g.globalAlpha*=p.a??1;if(p.tone)g.filter=p.tone;g.drawImage(cv,0,0,q0,q0,x-(C0-20)*s,y-(C0+120)*s,Q*s,Q*s);g.restore()}
return{fly,sit,_:{bodyArt,wingArt,parrot,init,T}}})();
