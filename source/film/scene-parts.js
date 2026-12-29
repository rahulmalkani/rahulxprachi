// Pieces carried over from the v2 film: stars, sparks, fireworks, the procession figures.
const FF = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D T; uniform vec2 sz; uniform float k,flip,bend,curve,hip,stride,dim; uniform vec3 L; uniform vec2 pad;${BIC}
void main(){ vec2 q=(uv*(1.+2.*pad)-pad); if(flip<0.) q.x=1.-q.x; float v=1.-q.y; float vv=clamp(v,0.,1.);
  q.x-=bend*vv*vv+curve*sin(3.14159*vv);
  if(hip>0.&&v<hip){ float c=L.x; if(abs(q.x-L.y)<abs(q.x-c)) c=L.y; if(abs(q.x-L.z)<abs(q.x-c)) c=L.z; float s=1.-stride*smoothstep(0.,1.,1.-v/hip); q.x=c+(q.x-c)/s; }
  if(q.x<0.||q.x>1.||q.y<0.||q.y>1.){ o=vec4(0.); return; } o=smp(T,q*sz,sz,k); o.rgb*=dim; }`;

function figure(im, x, y, w, h, { flip = 1, bend = 0, curve = 0, hip = 0, stride = 0, legs = [.5, .5, .5], dim = 1, hang = 0, batch = false } = {}) {
  if (x > W + 60 || x + w < -60 || y > H || y + h < 0) return; if (!batch) glClear();
  gl.useProgram(figProg.p); const u = figProg.u, px = .12, py = 0; gl.bindTexture(gl.TEXTURE_2D, tex(im)); gl.uniform2f(u.res, W, H); gl.uniform4f(u.rect, x - w * px, y - h * py, w * (1 + 2 * px), h * (1 + 2 * py)); gl.uniform2f(u.pad, px, py); gl.uniform2f(u.sz, im.width, im.height); gl.uniform1f(u.k, h / im.height);
  gl.uniform1f(u.flip, flip); gl.uniform1f(u.bend, bend - hang); gl.uniform1f(u.curve, curve + hang * .25); gl.uniform1f(u.hip, hip); gl.uniform1f(u.stride, stride); gl.uniform3f(u.L, ...legs); gl.uniform1f(u.dim, dim); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  if (!batch) ctx.drawImage(glc, 0, 0);
}

const STARS = Array.from({ length: 420 }, (_, i) => ({ x: noise(i, 31) * 1500 - 210, y: noise(i, 32), r: .7 + noise(i, 33) ** 3 * 2.4, p: noise(i, 34) * 9 }));
function stars(c, t, a, quiet = 0) {
  if (a <= 0) return; const vs = 2600;
  for (const s of STARS) { let y = s.y * vs - c.cy * .55; y = ((y % vs) + vs) % vs - 340; let x = s.x - (c.cx - Gx - 2940) * .06; x = ((x % 1500) + 1500) % 1500 - 210; if (x < -10 || x > W + 10 || y < -10 || y > H + 10) continue;
    const tw = (.55 + .45 * Math.sin(t * (1.1 + s.p * .15) + s.p * 4)) * (1 - quiet * .8 * (1 - clear(y, 470, 560)) * clear(y, 90, 130)); ctx.globalAlpha = a * tw; ctx.fillStyle = "#fff6dc"; ctx.beginPath(); ctx.arc(x, y, s.r, 0, 7); ctx.fill();
    if (s.r > 2) { ctx.globalAlpha = a * tw * .5; ctx.fillRect(x - s.r * 3.5, y - .5, s.r * 7, 1); ctx.fillRect(x - .5, y - s.r * 3.5, 1, s.r * 7); } }
  ctx.globalAlpha = 1;
}
function sparks(t, t0, t1, n, ox, oy, spread, up, a) {
  for (let i = 0; i < n; i++) { const b = t0 + (t1 - t0) * i / n, life = 2.6 + noise(i, 51) * 2.4, u = (t - b) / life; if (u <= 0 || u >= 1) continue;
    const x = ox + (noise(i, 52) - .5) * spread * (.25 + u) + Math.sin(t * 2.4 + i * 1.7) * 26 * u, y = oy - up * (.7 + noise(i, 53) * .8) * Math.pow(u, .85), f = Math.sin(Math.PI * Math.pow(u, .7)) * (.6 + .4 * Math.sin(t * 13 + i * 5));
    glow(x, y, 13 + 7 * noise(i, 54), "rgba(255,170,70,.9)", a * f * .8); ctx.globalAlpha = clamp(a * f); ctx.fillStyle = "#ffe7b0"; ctx.beginPath(); ctx.arc(x, y, 1.5 + noise(i, 55) * 1.6, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
}
function firework(t, t0, x, y, r, col, climb = 700) {
  const u = (t - t0) / 2.3; if (u <= 0 || u >= 1) return;
  if (u < .28) { const v = u / .28; glow(x, y + (1 - easeOut(v)) * climb, 16, col, .7 * (1 - v * .4)); return; }
  const v = (u - .28) / .72, e = 1 - Math.pow(1 - v, 3), on = smooth(win(v, 0, .1)); glow(x, y, r * 1.7, col, .5 * (1 - v) ** 1.5 * on); glow(x, y, r * .5, "#fff0c8", .8 * (1 - win(v, 0, .3)) * on);
  // each spark leaves a thin painted streak behind it and droops as it dies
  ctx.lineCap = "round"; for (let i = 0; i < 64; i++) { const an = i * 2.39996, R = r * (i % 3 ? 1 : .6) * (.88 + .22 * noise(i, 61)), a = on * (1 - v) ** .8 * (.7 + .3 * Math.sin(t * 18 + i * 4)), at = w => { const q = R * (1 - Math.pow(1 - Math.max(0, w), 3)); return [x + Math.cos(an) * q, y + Math.sin(an) * q + w * w * 80]; }, [hx, hy] = at(v), [mx, my] = at(v - .07), [tx, ty] = at(v - .16);
    ctx.globalAlpha = clamp(a * .35); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(mx, my); ctx.stroke(); ctx.globalAlpha = clamp(a * .8); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(hx, hy); ctx.stroke(); ctx.globalAlpha = clamp(a); ctx.fillStyle = "#fff3cf"; ctx.beginPath(); ctx.arc(hx, hy, 3.4, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
}


const who = (k, x, up, s, m, hip = .3, legs = [.5, .5, .5]) => ({ k, x, up, s, m, hip, legs });
const PARADE = [
  who("K5_4", 640, 96, .37, "walk", .36, [.35, .35, .35]), who("K5_3", 780, 98, .37, "walk", .36, [.48, .48, .48]), who("K5_2", 920, 96, .37, "walk", .36, [.42, .42, .42]), who("K5_1", 1075, 95, .37, "walk", .36, [.42, .42, .42]),
  who("K6_3", 1335, 92, .375, "dance", .27, [.62, .62, .62]), who("K6_1", 1640, 92, .375, "dance", .27, [.45, .45, .45]),
  who("K4_1", -20, 44, .36, "spin", .24, [.6, .6, .6]), who("K4_2", 265, 36, .36, "spin", .17, [.48, .48, .48]), who("K4_3", 520, 46, .36, "spin", .3, [.5, .5, .5]),
  who("K6_6", 1165, 30, .4, "dance", .3, [.45, .45, .45]), who("K6_5", 1340, 26, .4, "saree"), who("K6_4", 1515, 28, .4, "saree"), who("K6_2", 1745, 26, .4, "saree"),
  who("K3", 2290, 34, .5, "ride", .3, [.17, .54, .905])];
function buildBanner() {
  { const k = 1.28, y0 = 151, top = Math.round(900 * k - y0), cut = Math.round(462 * k), h = CUT.K2.height - cut, s = newCanvas(CUT.K2.width, h), g = s.getContext("2d");
    for (let y = 0; y < h - top; y++) {   // the lower cloth is a little wider: ease its edges in to meet the upper part
      const e = smooth(clamp((y - 50) / 320)), l = lerp(202.5, 198.5, e), rr = lerp(1190, 1198.5, e), b = (rr - l) / 1000;
      g.drawImage(CUT.K2, 0, cut + top + y, s.width, 1, l - 198.5 * b, top + y, s.width * b, 1);
    }
    const u = newCanvas(s.width, top + 60), ug = u.getContext("2d"); ug.drawImage(CUT.K2, 0, 0);
    ug.globalCompositeOperation = "destination-out"; const lg = ug.createLinearGradient(0, top, 0, top + 60); lg.addColorStop(0, "rgba(0,0,0,0)"); lg.addColorStop(1, "#000"); ug.fillStyle = lg; ug.fillRect(0, top, s.width, 60);
    g.drawImage(CUT.K2, 0, 0, s.width, top, 0, 0, s.width, top); g.drawImage(u, 0, 0); banner = s; }
}
function buildMist() {
  mist = newCanvas(512, 512);
  { const g = mist.getContext("2d"), rg = g.createRadialGradient(256, 256, 0, 256, 256, 256); rg.addColorStop(0, "rgba(250,247,240,.9)"); rg.addColorStop(.5, "rgba(250,247,240,.45)"); rg.addColorStop(1, "rgba(250,247,240,0)"); g.fillStyle = rg; g.fillRect(0, 0, 512, 512); }
}
function procession(c, t, L, FEET) {
  const todo = [];
  PARADE.forEach((p, i) => {
    const im = CUT[p.k], [x, y] = scr(c, L + p.x, FEET - p.up), w0 = im.width * p.s, h = im.height * p.s; if (x + w0 < -80 || x - w0 > W + 80) return;
    const w = TAU * t / BEAT + i * 1.9, step = .5 - .5 * Math.cos(2 * w); let dy = 0, bend = 0, curve = 0, flip = -1, ww = w0, stride = 0;
    if (p.m === "walk") { dy = -step * 5; bend = Math.sin(w) * .014; stride = .72 * (.5 - .5 * Math.cos(2 * w)); }
    if (p.m === "dance") { dy = -step * 12; bend = Math.sin(w) * .025; stride = .6 * (.5 - .5 * Math.cos(2 * w)); }
    if (p.m === "saree") { dy = -step * 9; bend = Math.sin(w) * .02; }
    if (p.m === "ride") { const r = TAU * t / 1.05; dy = -(.5 - .5 * Math.cos(2 * r)) * 6; bend = Math.sin(r) * .006; stride = .5 * (.5 - .5 * Math.cos(2 * r)); }
    if (p.m === "spin") { dy = -step * 17; bend = Math.sin(w) * .06; curve = Math.sin(w + 1) * .03; stride = .5 * step; bend = Math.sin(w) * .03; curve = 0; ww = w0 * (1 - .1 * (.5 - .5 * Math.cos(w + 1))); }
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, "rgba(10,8,22,.5)"); g.addColorStop(.6, "rgba(10,8,22,.28)"); g.addColorStop(1, "rgba(10,8,22,0)");
    ctx.save(); ctx.translate(x, y - 3); ctx.scale(w0 * (p.m === "ride" ? .5 : .42) * (1 + dy / 120), 17); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 7); ctx.fill(); ctx.restore();
    todo.push([im, x - ww / 2, y + dy - h, ww, h, { flip, bend, curve, hip: p.hip, stride, legs: p.legs, batch: true }]);
  });
  glClear(); for (const f of todo) figure(...f); ctx.drawImage(glc, 0, 0);
}
