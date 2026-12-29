// Shared drawing helpers for the v3 film (canvas size, easing, picture shader, lettering, petals).
const W = 1080, H = 1920;
const cv = document.getElementById("c"), ctx = cv.getContext("2d");
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, x) => a + (b - a) * x;
const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;   // in-out cubic
const easeIn = x => x * x * x;
const easeOut = x => 1 - Math.pow(1 - x, 3);
const win = (t, a, b) => clamp((t - a) / (b - a));
// fade in over [a, a+fi], hold, fade out over [b, b+fo]
const env = (t, a, b, fi = .9, fo = .7) => easeOut(win(t, a, a + fi)) * (1 - ease(win(t, b, b + fo)));
const noise = (x, s = 0) => { const n = Math.sin(x * 12.9898 + s * 78.233) * 43758.5453; return n - Math.floor(n); };
const smoothNoise = (x, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(noise(i, s), noise(i + 1, s), u); };

const load = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
const newCanvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
function glow(x, y, r, col, a) {
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = clamp(a);
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
}
function bird(x, y, s, ph) {
  const f = Math.sin(ph) * .9;
  ctx.beginPath(); ctx.moveTo(x - 14 * s, y - 6 * s * f); ctx.quadraticCurveTo(x - 6 * s, y - 7 * s * f - 3 * s, x, y);
  ctx.quadraticCurveTo(x + 6 * s, y - 7 * s * f - 3 * s, x + 14 * s, y - 6 * s * f);
  ctx.strokeStyle = "rgba(60,52,48,.75)"; ctx.lineWidth = 2.2 * s; ctx.lineCap = "round"; ctx.stroke();
}
function steam(x, y, k, t, a) {
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = "rgba(255,252,245,.5)"; ctx.lineCap = "round";
  for (let j = 0; j < 3; j++) {
    const ph = t * .55 + j / 3; const life = ph - Math.floor(ph);
    ctx.lineWidth = (7 - life * 4) * k; ctx.globalAlpha = a * Math.sin(life * Math.PI) * .55;
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) { const u = i / 20; const yy = y - (life * 60 + u * 70) * k; const xx = x + Math.sin(u * 5 + t * 2 + j * 2) * 9 * k * u + (j - 1) * 8 * k; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
    ctx.stroke();
  }
  ctx.restore();
}
function track(keys) {
  const n = keys.length, T = keys.map(k => k[0]), V = keys.map(k => k[1]), d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d[i] = (V[i + 1] - V[i]) / (T[i + 1] - T[i]);
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], q = a * a + b * b;
    if (q > 9) { const k = 3 / Math.sqrt(q); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; }
  }
  return t => {
    if (t <= T[0]) return V[0]; if (t >= T[n - 1]) return V[n - 1];
    let i = 0; while (t > T[i + 1]) i++;
    const h = T[i + 1] - T[i], u = (t - T[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * V[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * V[i + 1] + (u3 - u2) * h * m[i + 1];
  };
}
const smooth = x => x * x * x * (x * (x * 6 - 15) + 10);
const TAU = Math.PI * 2, BEAT = 1.27;
const VS = `#version 300 es
in vec2 p; uniform vec4 rect; uniform vec2 res; out vec2 uv; void main(){ uv=p; vec2 q=rect.xy+p*rect.zw; gl_Position=vec4(q.x/res.x*2.-1.,1.-q.y/res.y*2.,0.,1.); }`;
const BIC = `
vec4 smp(sampler2D T, vec2 px, vec2 sz, float k){
  if(k<1.) return textureLod(T,px/sz,log2(1./k));
  vec2 c=floor(px-.5)+.5,f=px-c; vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f);
  vec2 w12=w1+w2,o=w2/w12; vec2 t0=(c-1.)/sz,t3=(c+2.)/sz,t12=(c+o)/sz;
  vec4 r=textureLod(T,vec2(t12.x,t0.y),0.)*w12.x*w0.y+textureLod(T,vec2(t0.x,t12.y),0.)*w0.x*w12.y+textureLod(T,t12,0.)*w12.x*w12.y+textureLod(T,vec2(t3.x,t12.y),0.)*w3.x*w12.y+textureLod(T,vec2(t12.x,t3.y),0.)*w12.x*w3.y;
  r/=(w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y); r=clamp(r,0.,1.); r.rgb=min(r.rgb,r.a); return r; }`;
function mkProg(fs, vs = VS) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.log("shader", gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p); const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name; u[nm.replace("[0]", "")] = gl.getUniformLocation(p, nm); } return { p, u }; }
const TEX = new Map();
function tex(im) { let t = TEX.get(im); if (t) return t; t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); TEX.set(im, t); return t; }
const SC = (px, w = 600) => `${w} ${px}px 'Cormorant SC'`, IT = (px, w = 600) => `italic ${w} ${px}px 'Cormorant Garamond'`, PS = px => `${px}px 'Pinyon Script'`, DV = px => `${px}px 'Tiro Devanagari Hindi'`;
const WORDS = new Map(); let wtmp;
const segs = str => str.split(/[{}]/).map((s, i) => [s.trim(), i % 2]).filter(x => x[0]), small = px => `italic 600 ${px * .37}px 'Spectral'`;
function measure(g, str, font) { g.font = font; if (!str.includes("{")) return g.measureText(str); const px = +font.match(/([\d.]+)px/)[1]; let w = 0; for (const [s, k] of segs(str)) { g.font = k ? small(px) : font; w += g.measureText(s).width; } g.font = font; return { width: w + (segs(str).length - 1) * px * .2, actualBoundingBoxAscent: g.measureText(str).actualBoundingBoxAscent }; }
function word(str, font, col, ls, shadow, blur) {
  const id = [str, font, col, ls, shadow, blur].join("|"); let r = WORDS.get(id); if (r) return r;
  const px = +font.match(/([\d.]+)px/)[1], m = document.createElement("canvas").getContext("2d"); m.font = font; m.letterSpacing = ls + "px"; const w = measure(m, str, font).width - ls, pad = 60;
  const c = newCanvas(Math.ceil((w + pad * 2) * 2), Math.ceil((px * 1.7 + pad * 2) * 2)), g = c.getContext("2d"); g.scale(2, 2); g.font = font; g.letterSpacing = ls + "px"; g.fillStyle = col; if (shadow) { g.shadowColor = shadow; g.shadowBlur = blur * 2; }
  if (font.includes("Great Vibes")) { g.strokeStyle = col; g.lineWidth = px * .0095; g.lineJoin = "round"; }
  if (str.includes("{")) { let x = pad; const y = pad + px * 1.15; for (const [s, k] of segs(str)) { g.font = k ? small(px) : font; if (!k) g.strokeText(s, x, y); g.fillText(s, x, y - (k ? px * .045 : 0)); x += g.measureText(s).width + px * .2; } }
  else { if (font.includes("Great Vibes")) g.strokeText(str, pad, pad + px * 1.15); g.fillText(str, pad, pad + px * 1.15); } r = { c, w: w + pad * 2, h: c.height / 2, base: pad + px * 1.15 }; WORDS.set(id, r); return r;
}
function write(str, x, y, font, col, p, out = 0, { ls = 0, shadow = null, blur = 18 } = {}, c = ctx, z = 1) {
  if (p <= 0 || out >= 1) return; const o = word(str, font, col, ls, shadow, blur); let im = o.c;
  if (p < 1) { wtmp ||= newCanvas(2600, 700); const g = wtmp.getContext("2d"); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, wtmp.width, wtmp.height); g.drawImage(o.c, 0, 0); g.globalCompositeOperation = "destination-in";
    const e = .4, q = -e + smooth(clamp(p)) * (1 + 2 * e), lg = g.createLinearGradient(0, 0, im.width, 0), al = u => clamp((q + e / 2 - u) / e); for (let i = 0; i <= 16; i++) lg.addColorStop(i / 16, `rgba(0,0,0,${smooth(al(i / 16))})`); g.fillStyle = lg; g.fillRect(0, 0, im.width, im.height); im = wtmp; }
  c.save(); c.globalAlpha = 1 - out; c.imageSmoothingQuality = "high"; c.drawImage(im, 0, 0, o.c.width, o.c.height, x - o.w / 2 * z, y - o.base * z, o.w * z, o.h * z); c.restore();
}
function block(t, x, y, t0, t1, col, lines, o = {}) {
  if (t < t0 || t > t1 + 1) return; const out = smooth(win(t, t1, t1 + .9));
  for (const [s, dy, font, ls = 0, d = 0, c2] of lines) write(s, x, y + dy, font, c2 || col, win(t, t0 + d, t0 + d + 1.15), out, { ...o, ls });
}
const clear = (y, a, b) => smooth(win(y, a, b));   // keeps drifting things off the lettering
function petals(c, t, n, seed, cols, a, { pf = 1.15, size = 1, speed = 95 } = {}) {
  if (a <= 0) return; const span = W + 240, vspan = H + 240;
  for (let i = 0; i < n; i++) {
    const r1 = noise(i, seed), r2 = noise(i, seed + 1), r3 = noise(i, seed + 2), v = speed * (.7 + r3 * .7), d = pf * (.85 + r3 * .4);
    let x = r1 * span + Math.sin(t * (.7 + r2) + i) * 46 - c.cx * d, y = r2 * vspan + t * v - c.cy * d; x = ((x % span) + span) % span - 120; y = ((y % vspan) + vspan) % vspan - 120;
    const s = (9 + r3 * 9) * size, rot = t * (1 + r1 * 1.6) + i * 2, tilt = Math.cos(t * (1.6 + r2 * 2) + i);
    ctx.save(); ctx.globalAlpha = a * (.75 + .25 * r1) * clear(y, 650, 780); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, .35 + .6 * Math.abs(tilt));
    ctx.fillStyle = cols[i % cols.length]; ctx.beginPath(); ctx.moveTo(-s, 0); ctx.quadraticCurveTo(-s * .2, -s * .95, s, -s * .1); ctx.quadraticCurveTo(s * .3, s * .85, -s, 0); ctx.fill();
    ctx.strokeStyle = "rgba(90,30,10,.4)"; ctx.lineWidth = 1.1; ctx.stroke(); ctx.restore();
  }
}
