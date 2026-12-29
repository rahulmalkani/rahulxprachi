/* Rahul & Prachi, the full film (v3). From the hills, up through the house floor by floor, to the wedding, and back to the hills.
   Nothing painted ever bends: rooms are still pictures, people and kites are separate layers, and only the camera and real loose things move.
   render(t) draws any moment. Three places, joined by two doorways the camera really passes through:
     1 hills + the front of the house   2 the house, rooftop, night sky, lane   3 the mandap, night sky, hills at dusk */
let gl, glc, prog, figProg, mist, banner; const IMG = {}, CUT = {}, META = LAYER_BOXES, S = 1.5, W0 = 2986;
const DX = 3846 * S, EX = (3846 + 1946) * S, EY = -1500 * S, FX = EX + 2150 * S, FY = EY - 1500 * S;   // where the courtyard, verandah and rooftop stand
const FS = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D T; uniform vec2 sz; uniform vec4 src; uniform float k; uniform vec4 fl; uniform vec4 fx; uniform float a;${BIC}
void main(){ vec2 q=src.xy+uv*src.zw; float g=clamp((q.y-fl.x)/(fl.y-fl.x),0.,1.)*smoothstep(fx.x,fx.y,q.x)*(1.-smoothstep(fx.z,fx.w,q.x)); q.x-=fl.z*g; if(q.x<0.||q.y<0.||q.x>sz.x||q.y>sz.y){ o=vec4(0.); return; } o=smp(T,q,sz,k)*a; }`;

const ROOM = { D: { floor: [925, 1280], fade: [760, 900, 1980, 2100], x0: 1493, depth: .055 }, E: { floor: [880, 1280], fade: [-2, -1, 2230, 2430], x0: 1000, depth: .062 }, F: { floor: [860, 1280], fade: [700, 900, 2480, 2600], x0: 1330, depth: .062 } };
const LAYERS = { D: [["D_people", 1150]], E: [["E_left", 1130], ["E_mid", 1110]], F: [["F_music", 1130], ["F_dance", 1190]], N: [["N_music", 1130], ["N_dance", 1190]] };
/* The living-room wall. [picture, left, top, width] picks a part of a photograph (its own pixels); [picture, centre x, centre y, zoom] is for our paintings.
   Frames: 0 tall · 1 wide · 2 small square · 3 biggest · 4 tall small · 5 wide · 6 wide small · 7 tall small · 8 tall big · 9 tall · 10 at the left edge */
const FRAMES = [[139, 387, 94, 144], [313.5, 363.5, 76.5, 54], [316.5, 484, 71.5, 70], [473, 383.5, 98, 150.5], [662, 368, 63, 89], [654.5, 529, 78.5, 58], [797, 361.5, 71.5, 47.5], [806, 472.5, 59, 87], [949, 386.5, 95, 141], [1131, 404.5, 74.5, 108.5], [0, 402, 47.5, 111]];   // measured off the painted wall
const PH = (f, x, y, w) => ({ f: "../photos/" + f, x, y, w }), PHOTOS = [PH("3.jpg", 700, 760, 2020), PH("4.jpg", 450, 830, 3100), ["A3", .5, .45, 1.3], PH("2.jpg", 440, 20, 860), PH("2.jpg", 110, 1372, 760), ["A1", .5, .42, 1.1], ["I2", .45, .36, 1.5], PH("2.jpg", 1330, 1366, 610), PH("1.jpg", 170, 0, 1640), PH("4.jpg", 1330, 450, 1500), ["I1", .5, .37, 1.3]];
const fadeEdge = (c, x0, y0, x1, y1, X, Y, w, h) => { const g = c.getContext("2d"); g.save(); g.globalCompositeOperation = "destination-out"; const l = g.createLinearGradient(x0, y0, x1, y1); for (let i = 0; i <= 8; i++) l.addColorStop(i / 8, `rgba(0,0,0,${1 - smooth(i / 8)})`); g.fillStyle = l; g.fillRect(X, Y, w, h); g.restore(); };
const copy = im => { const c = newCanvas(im.width, im.height); c.getContext("2d").drawImage(im, 0, 0); return c; };
// a strip of sky or plain wall above a painting: its own top rows, mirrored, optionally melting away upwards
function above(im, h, x0, x1, melt = 0) { const c = newCanvas(x1 - x0, h + 1), g = c.getContext("2d"); g.translate(0, h); g.scale(1, -1); g.drawImage(im, x0, 0, x1 - x0, h, 0, 0, x1 - x0, h); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(im, x0, 0, x1 - x0, 1, 0, h, x1 - x0, 1); if (melt) fadeEdge(c, 0, 0, 0, melt, 0, 0, c.width, melt); return c; }
function fold(im, h, x0, x1, b) { const w = x1 - x0, c = newCanvas(w, h + 1), g = c.getContext("2d"); for (let i = 0; i <= h; i++) { const d = h - i, m = d % (2 * b), y = m < b ? m : 2 * b - 1 - m; g.drawImage(im, x0, y, w, 1, 0, i, w, 1); } return c; }
/* the brass plate on the gate wall: the address, the way Delhi homes have it. PLATE = its place on the street painting */
const PLATE = [2236, 1005, 98, 60], PQ = 9;
function paintPlate() { const [, , w, h] = PLATE, c = newCanvas((w + 8) * PQ, (h + 8) * PQ), g = c.getContext("2d"); g.scale(PQ, PQ); g.translate(4, 4); g.lineJoin = "round"; const box = (q, r) => { g.beginPath(); g.roundRect(q, q, w - 2 * q, h - 2 * q, r); };
  g.save(); g.filter = `blur(${1.2 * PQ}px)`; g.fillStyle = "rgba(70,45,40,.45)"; g.translate(-1.6, 2); box(0, 2); g.fill(); g.restore();
  const l = g.createLinearGradient(0, 0, w, h); for (const [p, k] of [[0, "#e6cd84"], [.35, "#f6e6ae"], [.6, "#dfc276"], [1, "#caa656"]]) l.addColorStop(p, k); g.fillStyle = l; box(0, 2); g.fill();
  g.save(); box(0, 2); g.clip(); for (let k = 0; k < 40; k++) { g.globalAlpha = .1; g.fillStyle = k % 2 ? "#fff4cc" : "#a97f35"; g.beginPath(); g.ellipse(noise(k, 11) * w, noise(k, 12) * h, 5 + 10 * noise(k, 13), 2 + 4 * noise(k, 14), -.5, 0, 7); g.fill(); } g.restore();
  g.strokeStyle = "#2f1d12"; g.lineWidth = 1.1; box(0, 2); g.stroke(); g.lineWidth = .5; g.globalAlpha = .75; box(3, 1.4); g.stroke(); g.globalAlpha = 1; for (const [x, y] of [[6.2, 6.2], [w - 6.2, 6.2], [6.2, h - 6.2], [w - 6.2, h - 6.2]]) { g.beginPath(); g.arc(x, y, 1.4, 0, 7); g.fillStyle = "#b38a3c"; g.fill(); g.lineWidth = .5; g.stroke(); }
  g.textAlign = "center"; g.fillStyle = "#40180c"; for (const [str, y, px, ls] of [["40 A/3, Block 40", 22.5, 11.8, 0], ["Ashok Nagar", 36, 11.2, 0], ["Delhi – 110018", 49.2, 11.2, 0]]) { g.font = `600 ${px}px 'Spectral'`; g.letterSpacing = ls * PQ / PQ + "px"; g.fillText(str, w / 2 + ls / 2, y); } return c; }
const ABIRDS = [[1152, 714, 42, 24, 0, -90], [1042, 774, 30, 18, -90, 0], [1100, 794, 24, 14, 0, 45], [1208, 856, 16, 12, 0, -70]];
const ready = (async () => {
  await document.fonts.load("600 40px 'Spectral'"); IMG.plate = paintPlate(); const plateOn = c => { const g = c.getContext("2d"), [x, y, w, h] = PLATE; g.save(); g.imageSmoothingQuality = "high"; g.drawImage(IMG.plate, x - 4, y - 4, w + 8, h + 8); g.restore(); };
  const get = async (k, f) => { IMG[k] = await load(f); };
  await Promise.all([...["A", "B", "C", "D", "E", "F", "N", "H", "I", "door", "gate", "D_people", "E_left", "E_mid", "F_dance", "F_music", "N_dance", "N_music", "H_people", "kite1", "kite2", "kite3", "kite4", "kite5"].map(k => get(k, ART[k])), ...["G", "M2", "easel1", "easel2", "sky0", "sky1", "sky2", "sky3", "sky4", "sky5"].map(k => get(k, ART[k])),
    ...["K2", "K3", "K4_1", "K4_2", "K4_3", "K5_1", "K5_2", "K5_3", "K5_4", "K6_1", "K6_2", "K6_3", "K6_4", "K6_5", "K6_6"].map(async k => { CUT[k] = await load(ART[k]); })]);
  const L3 = await load(ART.L3), M4 = await load(ART.M4);
  // two pieces: the solid roof edge, and the marigold garland alone, which hangs in front of the ceiling below
  { const r = 1512 / 810, y0 = 632, seam = 900, h = 366, w = 810 * S, tiles = [-3, -2, -1, 0, 1], one = newCanvas(w, h * S), o = one.getContext("2d", { willReadFrequently: true }); o.imageSmoothingQuality = "high"; o.drawImage(L3, 0, y0 * r, 1512, h * r, 0, 0, w, h * S);
    const gy = Math.round((seam - 22 - y0) * S), im = o.getImageData(0, gy, w, one.height - gy), n = w * im.height, m = new Uint8Array(n), d = im.data;
    for (let i = 0; i < n; i++) m[i] = d[i * 4] > 165 && d[i * 4 + 2] < 92 && d[i * 4] - d[i * 4 + 2] > 105 ? 1 : 0;
    const soft = newCanvas(w, im.height), sg = soft.getContext("2d"), mk = sg.createImageData(w, im.height); for (let i = 0; i < n; i++) if (m[i]) { const x = i % w, y = (i / w) | 0; let k = 0; for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) { const q = (y + v) * w + x + u; if (q >= 0 && q < n) k += m[q]; } if (k > 14) for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (u * u + v * v < 11) { const q = (y + v) * w + x + u; if (q >= 0 && q < n && x + u >= 0 && x + u < w) mk.data[q * 4 + 3] = 255; } } sg.putImageData(mk, 0, 0);
    const gar = newCanvas(w, im.height), gg = gar.getContext("2d"); gg.filter = "blur(1px)"; gg.drawImage(soft, 0, 0); gg.filter = "none"; gg.globalCompositeOperation = "source-in"; gg.drawImage(one, 0, -gy);
    const wide = (src, H2) => { const c = newCanvas(w * tiles.length, H2), g = c.getContext("2d"); tiles.forEach((i, j) => { g.save(); g.translate(w * j, 0); if (i % 2) { g.translate(w, 0); g.scale(-1, 1); } g.drawImage(src, 0, 0); g.restore(); }); return c; };
    const sh = Math.round((seam + 7 - y0) * S), c = wide(one, sh), g = c.getContext("2d"); g.globalCompositeOperation = "destination-out"; const l = g.createLinearGradient(0, 0, 0, 30 * S); for (let i = 0; i <= 8; i++) l.addColorStop(i / 8, `rgba(0,0,0,${1 - smooth(i / 8)})`); g.fillStyle = l; g.fillRect(0, 0, c.width, 30 * S);
    g.fillStyle = "#000"; g.fillRect(0, 0, 3 * w, 47 * S); g.fillRect(4 * w, 0, w, 47 * S);   // beyond the painted join only the slab continues
    { const yb = Math.round((seam - 17 - y0) * S), hb = sh - yb; g.globalCompositeOperation = "source-over"; g.drawImage(one, 235, yb, 100, hb, 0, yb, 3 * w, hb); g.drawImage(one, 235, yb, 100, hb, 4 * w, yb, w, hb); }   // and plain ceiling under the beam
    IMG.edge = c; IMG.gar = wide(gar, gar.height); ROOM.edge = { x: FX - 3 * w, y: FY + (600 + y0) * S }; ROOM.gar = { x: FX - 3 * w, y: ROOM.edge.y + gy }; }

  // courtyard to verandah: the same kind of join, painted as one piece
  { const r = 1512 / 810, y0 = 640, h = 380, c = newCanvas(1620 * S, h * S), g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.save(); g.translate(1620 * S, 0); g.scale(-1, 1); g.drawImage(M4, 0, 681 * r, 1512, 148 * r, 0, 41 * S, 810 * S, 148 * S); g.restore(); g.clearRect(0, 0, 810 * S, c.height); g.drawImage(M4, 0, y0 * r, 1512, h * r, 0, 0, 810 * S, h * S);
    fadeEdge(c, 0, 0, 0, 26 * S, 0, 0, 810 * S, 26 * S); fadeEdge(c, 0, c.height, 0, c.height - 60 * S, 0, c.height - 60 * S, c.width, 60 * S); IMG.join = c; ROOM.join = { x: EX + 230 * S, y: EY + (600 + y0) * S }; }
  { const c = copy(IMG.M2), k = 2618 / 2276; const g = c.getContext("2d"); const w = Math.ceil(620 * k), d = g.getImageData(0, 0, w, c.height); for (let y = 0; y < c.height; y++) { const v = smooth(clamp((y / k - 850) / 90)), x0 = lerp(520, 491, v), x1 = lerp(620, 512, v); for (let x = 0; x < w; x++) d.data[(y * w + x) * 4 + 3] *= smooth(clamp((x / k - x0) / (x1 - x0))); } g.putImageData(d, 0, 0); IMG.M2 = c; IMG.M2up = above(IMG.M2, 250, Math.round(500 * k), Math.round(990 * k)); }
  { const c = copy(IMG.D); fadeEdge(c, 0, 0, 90, 0, 0, 0, 90, c.height); IMG.D = c; }
  { const c = copy(IMG.C), g = c.getContext("2d"), X = 2714, w = 32, h = 450, o = g.getImageData(X - w, 0, w * 3, h), d = g.getImageData(X, 0, w, h); for (let y = 0; y < h; y++) { const v = 1 - smooth(clamp((y - 330) / 115)); for (let x = 0; x < w; x++) { const e = v * smooth(clamp(Math.min(x, w - 1 - x) / 6)), f = smooth(x / (w - 1)); for (let j = 0; j < 3; j++) { const i = (y * w + x) * 4 + j, L = o.data[(y * w * 3 + x) * 4 + j], R = o.data[(y * w * 3 + x + 2 * w) * 4 + j]; d.data[i] = lerp(d.data[i], lerp(L, R, f), e); } } } g.putImageData(d, X, 0); IMG.C = c; }
  { const ims = await Promise.all(PHOTOS.map(p => load(p.f || ART[p[0]]))); IMG.C = copy(IMG.C); hang(IMG.C, ims, 1, 0, 0); IMG.wall = newCanvas(1215 * 3, 270 * 3); hang(IMG.wall, ims, 3, 0, 350); }
  { const c = copy(IMG.G); plateOn(c); const g = c.getContext("2d"); const t = newCanvas(140, 140), tg = t.getContext("2d"); tg.drawImage(c, 2876 - 70 - 165, 1168 - 70 + 6, 140, 140, 0, 0, 140, 140); tg.globalCompositeOperation = "destination-in"; const rg = tg.createRadialGradient(70, 70, 32, 70, 70, 70); rg.addColorStop(0, "#000"); rg.addColorStop(1, "rgba(0,0,0,0)"); tg.fillStyle = rg; tg.fillRect(0, 0, 140, 140); g.drawImage(t, 2806, 1098);
    fadeEdge(c, 0, 0, 0, 150, 0, 0, c.width, 150); fadeEdge(c, 0, 0, 90, 0, 0, 0, 90, c.height); IMG.G = c;
    // the same picture without its sky: its warm windows and lit walls, for the evening
    const e = copy(c), eg = e.getContext("2d"), im = eg.getImageData(0, 0, e.width, 620), d = im.data; for (let i = 0; i < d.length; i += 4) d[i + 3] *= 1 - smooth(clamp((d[i + 2] - d[i] - 14) / 20)); eg.putImageData(im, 0, 0); IMG.Glit = e; }
  { const y0 = Math.round((SKY.up - 330) * SKY.k), h = Math.round(500 * SKY.k), c = newCanvas(IMG.sky0.width, h); c.getContext("2d").drawImage(IMG.sky0, 0, -y0); fadeEdge(c, 0, h, 0, Math.round(230 * SKY.k), 0, 0, c.width, h); IMG.skyRoof = c; }   // the part of the night sky that runs softly into the rooftop picture
  { const c = copy(await load(ART.B)); plateOn(c); { const g = c.getContext("2d"), im = g.getImageData(0, 0, c.width, 620), d = im.data; for (let i = 0; i < d.length; i += 4) { const L = (d[i] + d[i + 1] + d[i + 2]) / 3, w = smooth(clamp((d[i + 2] - d[i] + 26) / 30)) * smooth(clamp((L - 165) / 40)); if (w > 0) { const v = 1 - (250 - Math.min(250, L)) / 250 * .35; d[i] = lerp(d[i], 255 * v, w); d[i + 1] = lerp(d[i + 1], 252 * v, w); d[i + 2] = lerp(d[i + 2], 246 * v, w); } } g.putImageData(im, 0, 0); }   // its pale blue sky becomes plain paper, so it takes the colour of the evening
    { const g = c.getContext("2d"); g.fillStyle = "#fffcf6"; for (const [x, y, w, h] of [[1035, 185, 85, 55], [1150, 150, 45, 32], [1685, 205, 95, 90], [1775, 130, 105, 90]]) { const q = newCanvas(w + 60, h + 60), k = q.getContext("2d"); k.filter = "blur(9px)"; k.fillStyle = "#fffcf6"; k.fillRect(24, 24, w + 12, h + 12); g.drawImage(q, x - 30, y - 30); }
      const X = 530, w = 390, Y = 930, h = 320, N = newCanvas(w, h), k = N.getContext("2d"); k.drawImage(await load(ART.G), X, Y, w, h, 0, 0, w, h); const n = k.getImageData(0, 0, w, h), d = g.getImageData(X, Y, w, h), gain = (x0, y, j) => { let a = 0, b = 0; for (let v = Math.max(0, y - 14); v < Math.min(h, y + 14); v += 2) for (let x = x0; x < x0 + 26; x += 2) { const i = (v * w + x) * 4 + j; a += d.data[i]; b += n.data[i]; } return a / Math.max(1, b); };
      for (let y = 0; y < h; y++) { const L = [0, 1, 2].map(j => gain(0, y, j)), R = [0, 1, 2].map(j => gain(w - 27, y, j)); for (let x = 0; x < w; x++) { const f = x / w, e = smooth(clamp(Math.min(x, w - 1 - x) / 24)) * smooth(clamp(Math.min(y, h - 1 - y) / 24)); for (let j = 0; j < 3; j++) { const i = (y * w + x) * 4 + j; d.data[i] = lerp(d.data[i], Math.min(255, n.data[i] * lerp(L[j], R[j], f)), e); } } } g.putImageData(d, X, Y); }
    fadeEdge(c, 0, 0, 0, 150, 0, 0, c.width, 150); fadeEdge(c, 0, 0, 90, 0, 0, 0, 90, c.height); IMG.Gday = c; }   // the same street by day; both paintings match line for line
  { const y = newCanvas(1390, 300); y.getContext("2d").drawImage(await load(ART.K7), 0, 0, 1390, 300); IMG.string = y; }   // the marigold string of the rooftop, seen from the street
  { const c = copy(IMG.gate); fadeEdge(c, 0, 0, 0, 520, 0, 0, c.width, 520); IMG.gate = c; }
  IMG.Cup = above(IMG.C, 320, 0, 1640, 110); { const h = 420, c = newCanvas(W0, h), g = c.getContext('2d'), b = 46; for (let i = 0; i < h; i++) { const m = i % (2 * b), y = m < b ? m : 2 * b - 1 - m; g.drawImage(IMG.C, 0, 1278 - y, W0, 1, 0, i, W0, 1); } fadeEdge(c, 0, h, 0, 0, 0, 0, W0, h); IMG.Cdn = c; } IMG.Cup2 = fold(IMG.C, 210, 1640, W0, 115); { const q = copy(IMG.D), g = q.getContext('2d'); g.save(); g.beginPath(); g.rect(1900, 0, W0 - 1900, 60); g.clip(); g.translate(3800, 0); g.scale(-1, 1); g.drawImage(IMG.D, 0, 0); g.restore(); IMG.Dup = fold(q, 210, 0, W0, 34); } IMG.Fup = (() => { const F = IMG.F, a = above(F, 210, 0, W0), g = a.getContext("2d"); g.save(); g.translate(870, 0); g.scale(-1, 1); g.drawImage(a, 430, 0, 440, 211, 0, 0, 440, 211); g.restore(); return a; })();
  // the living room carries on a little past its left edge, seen for a moment on the way in
  { const side = im => { const w = 360, b = 88, c = newCanvas(w + 1, im.height), g = c.getContext("2d"); for (let i = 0; i <= w; i++) { const m = (w - i) % (2 * b), x = 14 + (m < b ? m : 2 * b - 1 - m); g.drawImage(im, x, 0, 1, im.height, i, 0, 1, im.height); } return c; }; IMG.Cl = side(IMG.C); IMG.Cupl = side(IMG.Cup); IMG.Cdnl = side(IMG.Cdn); }
  IMG.Nup = (() => { const a = newCanvas(W0, 211), g = a.getContext('2d'); g.fillStyle = '#232f50'; g.fillRect(0, 0, W0, 211); const m = above(IMG.N, 130, 0, W0), k = m.getContext('2d'); k.save(); k.translate(870, 0); k.scale(-1, 1); k.drawImage(m, 430, 0, 440, 131, 0, 0, 440, 131); k.restore(); fadeEdge(m, 0, 0, 0, 128, 0, 0, W0, 128); g.drawImage(m, 0, 80); const all = newCanvas(W0, 210 + 1280), q = all.getContext('2d'); q.drawImage(a, 0, 0); q.drawImage(IMG.N, 0, 210); return all; })();
  // the painted birds would fly behind the words: plain sky in their place (the living birds are drawn in place1)
  { const im = IMG.A, c = copy(im), g = c.getContext('2d'); for (const [x, y, a, b, dx, dy] of ABIRDS) { const q = newCanvas(a * 2 + 40, b * 2 + 40), k = q.getContext('2d'); k.filter = 'blur(6px)'; k.fillRect(20, 20, a * 2, b * 2); k.filter = 'none'; k.globalCompositeOperation = 'source-in'; k.drawImage(im, x - a - 20 + dx, y - b - 20 + dy, q.width, q.height, 0, 0, q.width, q.height); g.drawImage(q, x - a - 20, y - b - 20); } IMG.A = c; }
  IMG.Aup = above(IMG.A, 520, 0, IMG.A.width, 420); { const m = c => { const o = newCanvas(1000, c.height), g = o.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); fadeEdge(o, 1000, 0, 150, 0, 150, 0, 850, o.height); return o; }; IMG.Ar = m(IMG.A); IMG.Aupr = m(IMG.Aup); } { const c = newCanvas(W0 - 1600, 1280); c.getContext('2d').drawImage(IMG.B, -1600, 0); fadeEdge(c, 0, 0, 330, 0, 0, 0, 330, 1280); IMG.Bup = above(IMG.B, 128, 1600, W0, 126); fadeEdge(IMG.Bup, 0, 0, 330, 0, 0, 0, 330, 129); IMG.B = c; }
  for (const k of ["easel1", "easel2"]) { const c = copy(IMG[k]), w = c.width, h = c.height, e = 170; fadeEdge(c, 0, 0, e, 0, 0, 0, e, h); fadeEdge(c, w, 0, w - e, 0, w - e, 0, e, h); fadeEdge(c, 0, 0, 0, e, 0, 0, w, e); fadeEdge(c, 0, h, 0, h - e, 0, h - e, w, e); IMG[k] = c; }
  { const c = copy(IMG.H); fadeEdge(c, 0, 0, 0, 200, 0, 0, c.width, 200); IMG.H = c; }
  // the front of the house with a real hole where the door stands open
  { const c = copy(IMG.B), g = c.getContext("2d"); g.clearRect(2290 - 1600 + 100, 522 + 335, 108, 250); IMG.B = c; const d = copy(IMG.door), w = d.width, h = d.height, e = 110; fadeEdge(d, 0, 0, e, 0, 0, 0, e, h); fadeEdge(d, w, 0, w - e, 0, w - e, 0, e, h); fadeEdge(d, 0, 0, 0, e, 0, 0, w, e); fadeEdge(d, 0, h, 0, h - e, 0, h - e, w, e); IMG.door = d; }
  buildBanner(); buildMist(); IMG.toran = await load(ART.K7);
  await Promise.all(["110px 'Great Vibes'", "italic 600 40px 'Spectral'", "600 40px 'Spectral'"].map(f => document.fonts.load(f))); await document.fonts.load("40px 'Tiro Devanagari Hindi'", "श्री"); await document.fonts.ready;
  glc = newCanvas(W, H); gl = glc.getContext("webgl2", { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }); prog = mkProg(FS); figProg = mkProg(FF); quadProg = mkProg(QF, QS);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.viewport(0, 0, W, H); for (const im of [...Object.values(IMG), ...Object.values(CUT)]) tex(im); return true;
})();
window.__ready = ready;
const glClear = () => { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }, flush = () => { ctx.drawImage(glc, 0, 0); glClear(); };
/* photographs behind glass: filled to the frame, warmed like an old print, with the mount's soft shadow. The photo itself is not altered. */
function hang(c, ims, q, ox, oy) { const g = c.getContext("2d"); FRAMES.forEach(([x0, y0, w0, h0], i) => { const im = ims[i], P = PHOTOS[i], x = (x0 - ox) * q, y = (y0 - oy) * q, w = w0 * q, h = h0 * q; let sw, sh, sx, sy; if (P.f) { sw = P.w; sh = sw * h / w; sx = P.x; sy = P.y; } else { const k = Math.max(w / im.width, h / im.height) * P[3]; sw = w / k; sh = h / k; sx = clamp(P[1] * im.width - sw / 2, 0, im.width - sw); sy = clamp(P[2] * im.height - sh / 2, 0, im.height - sh); }
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.imageSmoothingQuality = "high"; let s = im, X = sx, Y = sy, w1 = sw, h1 = sh; while (w1 > w * 2) { const t = newCanvas(Math.round(w1 / 2), Math.round(h1 / 2)); const tg = t.getContext("2d"); tg.imageSmoothingQuality = "high"; tg.drawImage(s, X, Y, w1, h1, 0, 0, t.width, t.height); s = t; X = Y = 0; w1 = t.width; h1 = t.height; } g.drawImage(s, X, Y, w1, h1, x, y, w, h);
  g.globalCompositeOperation = "multiply"; g.fillStyle = "#fbf0dc"; g.fillRect(x, y, w, h); g.globalCompositeOperation = "source-over"; g.strokeStyle = "rgba(60,30,10,.5)"; g.lineWidth = 2.5 * q; g.strokeRect(x, y, w, h); const l = g.createLinearGradient(x, y, x, y + 8 * q); l.addColorStop(0, "rgba(50,25,10,.32)"); l.addColorStop(1, "rgba(50,25,10,0)"); g.fillStyle = l; g.fillRect(x, y, w, 8 * q); g.restore(); }); }
const scr = (c, x, y) => [(x - c.cx) * c.z + W / 2, (y - c.cy) * c.z + H / 2];
/* one picture at world (x, y); fl = [floor top, floor bottom, slide in picture pixels] */
function pic(c, im, x, y, s, { fl = [0, 1, 0], fade = [-2, -1, 1e6, 1e6 + 1], a = 1 } = {}) {
  const w = im.width, h = im.height, [px, py] = scr(c, x, y), k = s * c.z; if (px > W || py > H || px + w * k < 0 || py + h * k < 0) return false;
  gl.useProgram(prog.p); const u = prog.u; gl.bindTexture(gl.TEXTURE_2D, tex(im)); gl.uniform2f(u.res, W, H); gl.uniform4f(u.rect, px, py, w * k, h * k); gl.uniform4f(u.src, 0, 0, w, h); gl.uniform2f(u.sz, w, h); gl.uniform1f(u.k, k);
  gl.uniform4f(u.fl, fl[0], fl[1], fl[2], 0); gl.uniform4f(u.fx, ...fade); gl.uniform1f(u.a, a); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return true;
}
const slide = (c, R, ox) => { const r = 620, d = ox + R.x0 * S - c.cx; return R.depth * r * Math.tanh(d / r) / S; };   // picture pixels at the very front of the floor
const at = (R, y) => clamp((y - R.floor[0]) / (R.floor[1] - R.floor[0]));
const KITES = [["kite1", 951, 212, 900, 640, .9, 0, -235, 30], ["kite2", 1081, 290, 760, 640, 1.2, 2, -470, 10], ["kite3", 2028, 160, 1700, 620, .8, 4], ["kite4", 2240, 160, 2360, 640, 1.1, 1], ["kite5", 1860, 250, 1980, 640, 1.3, 3]];
function kites(c, t) {
  for (const [k, x, y, hx, hy, sp, ph, ox = 0, oy = 0] of KITES) {
    const im = IMG[k], [bx, by, w, h] = META[k], far = (c.cx - FX - 1330 * S) * .1 / S, dx = Math.sin(t * .5 * sp + ph) * 20 + far, dy = Math.sin(t * .73 * sp + ph * 2) * 12, rot = Math.sin(t * .9 * sp + ph) * .09;
    const [X, Y] = scr(c, FX + (x + ox + dx) * S, FY + (y + oy + dy) * S), [ax, ay] = scr(c, FX + (hx + far) * S, FY + hy * S), q = S * c.z; if (X < -300 || X > W + 300 || Y > H || Y < -300) { if (Y > H || Y < -900) continue; }
    ctx.save(); ctx.strokeStyle = "rgba(90,75,70,.38)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(X, Y + 14 * q); ctx.quadraticCurveTo(lerp(X, ax, .45) - 18, lerp(Y, ay, .62) + 26, ax, ay); ctx.stroke();
    ctx.translate(X, Y); ctx.rotate(rot); ctx.imageSmoothingQuality = "high"; ctx.drawImage(im, (bx - x) * q, (by - y) * q, w * q, h * q); ctx.restore();
  }
}

/* ---------- camera paths ---------- straight runs joined by round bends; speed is set by place */
function mkPath(pts, rad, d = 4) { const xs = [], ys = []; let prev = pts[0]; const line = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / d)); for (let i = 0; i < n; i++) { xs.push(lerp(a[0], b[0], i / n)); ys.push(lerp(a[1], b[1], i / n)); } };
  for (let i = 1; i < pts.length - 1; i++) { const p = pts[i], q = pts[i + 1], r = rad[i - 1], u = [Math.sign(p[0] - pts[i - 1][0]), Math.sign(p[1] - pts[i - 1][1])], v = [Math.sign(q[0] - p[0]), Math.sign(q[1] - p[1])], a = [p[0] - u[0] * r, p[1] - u[1] * r]; line(prev, a);
    const n = Math.round(Math.PI / 2 * r / d); for (let j = 0; j < n; j++) { const f = Math.PI / 2 * j / n; xs.push(a[0] + r * (u[0] * Math.sin(f) + v[0] * (1 - Math.cos(f)))); ys.push(a[1] + r * (u[1] * Math.sin(f) + v[1] * (1 - Math.cos(f)))); } prev = [p[0] + v[0] * r, p[1] + v[1] * r]; }
  line(prev, pts[pts.length - 1]); xs.push(pts[pts.length - 1][0]); ys.push(pts[pts.length - 1][1]); return { xs, ys, n: xs.length }; }
const find = (P, f, from = 0) => { for (let i = from; i < P.n; i++) if (f(P.xs[i], P.ys[i])) return i; return P.n - 1; };
function clock(P, keys) { const tr = track(keys.map(([i, v]) => [i, Math.log(v)])), n = P.n; let v = Float64Array.from({ length: n }, (_, i) => tr(i)); for (let k = 0; k < 3; k++) { const o = new Float64Array(n); for (let i = 0; i < n; i++) { const m = Math.min(22, i, n - 1 - i); let q = 0; for (let j = -m; j <= m; j++) q += v[i + j]; o[i] = q / (2 * m + 1); } v = o; }
  const T = new Float64Array(n); for (let i = 1; i < n; i++) T[i] = T[i - 1] + Math.hypot(P.xs[i] - P.xs[i - 1], P.ys[i] - P.ys[i - 1]) / Math.exp((v[i] + v[i - 1]) / 2); P.T = T; P.end = T[n - 1]; }
function go(P, t) { if (t <= 0) return [P.xs[0], P.ys[0], 0]; if (t >= P.end) return [P.xs[P.n - 1], P.ys[P.n - 1], P.n - 1]; let a = 0, b = P.n - 1; while (b - a > 1) { const m = (a + b) >> 1; P.T[m] <= t ? a = m : b = m; } const f = (t - P.T[a]) / (P.T[b] - P.T[a]); return [lerp(P.xs[a], P.xs[b], f), lerp(P.ys[a], P.ys[b], f), a + f]; }
/* going through a doorway: d is the distance to it. What stands behind it is farther away by k, so it grows more slowly, as in life. */
const dolly = (keys, k) => { const f = track(keys), e = keys[keys.length - 1][1]; return { d: f, room: d => (e + k) / (d + k), t0: keys[0][0], t1: keys[keys.length - 1][0], d0: keys[0][1] }; };

/* 1 · hills, sky, home */
const BX = -1204, BY = 330, HOME = [BX + 2440 * S, BY + 1914 - 960 / .76], DOOR = [BX + (2290 + 562 / 1512 * 414) * S, BY + (522 + 1667 / 1512 * 414) * S], ZB = .76;
const P1 = mkPath([[756, 1660], [756, -480], [HOME[0], -480], [HOME[0], HOME[1]]], [700, 640]);
const up1 = y => find(P1, (a, b) => b <= y), dn1 = y => find(P1, (a, b) => a > HOME[0] - 5 && b >= y);
clock(P1, [[0, 42], [up1(1500), 66], [up1(1290), 84], [up1(1130), 170], [up1(960), 640], [up1(500), 940], [find(P1, x => x > 1600), 980], [dn1(300), 820], [dn1(600), 540], [dn1(820), 250], [dn1(HOME[1] - 50), 84], [P1.n - 1, 18]]);
const z1 = (() => { const a = track([[0, .86], [up1(1290), .8], [up1(300), .86], [find(P1, x => x > 1600), .9], [dn1(300), .82], [P1.n - 1, ZB]]); return i => a(i); })();
const T1 = P1.end, PUSH1 = dolly([[T1 - 1.6, 1 / ZB], [T1 + 1.5, 1.2], [T1 + 3.5, .54], [T1 + 5.2, .455], [T1 + 7.1, -.1]], .345);
// on the way to the door we lean towards the address tile, stay with it for a breath, and a glint runs over the brass
const TILE = T1 + 3.6, LEAN = t => { const v = smooth(win(t, T1 + 1.3, T1 + 3.7)) * (1 - smooth(win(t, T1 + 4.9, T1 + 6.6))); return [150 * v, -58 * v]; };
/* 2 · the house */
const SKY = { k: 1.26, left: 1850, up: 2050 };   // the tall sky: its pixels per film pixel, and how far it reaches left of the way up and above the rooftop picture
const CXD = DX + 2590 * S, CXE = EX + 2590 * S, XU = FX + 2230 * S, Y2 = FY + 960, YT = FY - 940, YG = YT + 1500, GX = XU + 900 - 2976, SG = 1.2, GY = YG - 576, GATE0 = [GX - 1080 * SG, GY], ARCH = [GATE0[0] + 539 * SG, GY + 790 * SG];
const P2 = mkPath([[470 * S, 960], [CXD, 960], [CXD, EY + 960], [CXE, EY + 960], [CXE, Y2], [XU, Y2], [XU, YT], [XU + 900, YT], [XU + 900, YG], [ARCH[0], YG]], [620, 380, 640, 600, 480, 450, 450, 300]);
const flat = (x, y) => find(P2, (a, b) => Math.abs(b - y) < 2 && a >= x), iC = x => flat(x * S, 960), iD = x => flat(DX + x * S, 960), iE = x => flat(EX + x * S, EY + 960), iF = x => flat(FX + x * S, Y2), iN = y => find(P2, (a, b) => a >= XU - 1 && b <= y, iF(1700)), iTop = find(P2, (a, b) => a > XU + 450), iG = x => find(P2, (a, b) => b > YG - 2 && a <= GX + x, iTop);
const rise = (cx, y) => find(P2, (a, b) => Math.abs(a - cx) < 2 && b <= y);
clock(P2, [[0, 26], [iC(505), 135], [iC(640), 158], [iC(960), 215], [iC(1290), 860], [iC(1500), 900], [iC(2150), 640], [iC(2350), 300], [iC(2480), 70], [iC(2780), 66], [iC(2875), 340], [iC(3300), 880], [iD(760), 780], [iD(1060), 230], [iD(1250), 138], [iD(1610), 144], [iD(1820), 520], [rise(CXD, 200), 1060], [rise(CXD, EY + 1700), 1040], [iE(860), 330], [iE(970), 118], [iE(1340), 124], [iE(1450), 360], [rise(CXE, EY + 400), 1040], [rise(CXE, Y2 + 700), 960], [iF(850), 480], [iF(1010), 180], [iF(1400), 140], [iF(1570), 170], [iF(1700), 300], [iF(1880), 340], [iN(Y2 - 420), 580], [iN(FY + 250), 120], [iN(FY + 60), 40], [iN(FY - 20), 45], [iN(FY - 130), 160], [iN(FY - 440), 800], [iTop, 860], [find(P2, (a, b) => a > XU + 895 && b > YT + 560, iTop), 800], [find(P2, (a, b) => a > XU + 895 && b > YG - 420, iTop), 430], [iG(2700), 280], [iG(2520), 160], [iG(2350), 98], [iG(1960), 104], [iG(1740), 250], [iG(900), 262], [iG(450), 350], [iG(-330), 440], [P2.n - 1, 84]]);
const z2 = track([[0, .885], [iC(1000), .885], [iC(1700), .97], [iC(2380), .885], [iC(2790), .885], [iC(2990), 1.02], [iD(480), 1.02], [iD(1060), .885], [iD(1700), .885], [rise(CXD, 500), 1.085], [rise(CXD, EY + 1500), 1.085], [iE(1010), .885], [iE(1330), .885], [rise(CXE, EY + 500), 1.085], [rise(CXE, Y2 + 600), 1.085], [iF(1130), .885], [iF(1900), .885], [iN(FY + 210), 1.16], [iN(FY - 90), 1.1], [iTop, 1.36], [find(P2, (a, b) => a > XU + 895 && b > YG - 400, iTop), 1.62], [iG(2900), 1.5], [iG(2470), 1], [P2.n - 1, 1]]);
const iLand = find(P2, a => a > XU + 899.9);
const T2 = PUSH1.t1 - 1.5, at2 = i => T2 + P2.T[i], T2E = T2 + P2.end, PUSH2 = dolly([[T2E - 1.6, 1], [T2E + .1, .84], [T2E + 2.3, 0]], 2.4);
const cam2 = t => { const [x, y, i] = go(P2, t - T2), z = z2(i), a = 1 - smooth(clamp((i - iF(1900)) / (iN(Y2 - 700) - iF(1900)))); return { cx: x, cy: y + (960 - 960 / z - 6) * a, z, sx: i >= iLand ? x - 900 : Math.min(x, XU) }; };
/* 3 · the mandap; then we draw back, and the wedding is a painting on the easel outside the house in the hills.
   zP = screen pixels per mandap pixel. The canvas shows the part SHEET of the mandap picture; QUADS are its corners in the hill painting. */
const T3 = PUSH2.t1, TP = T3 + 5.3, SHEET = { x: 756 - 830, y: 1420 - 1111, w: 1660, h: 2222 }, KS = 1660 / 81.03, TOTAL = Math.ceil(TP + 15);
const lnZ = track([[T3 - 1.6, Math.log(.93)], [T3 + .6, Math.log(.929)], [TP, Math.log(.902)], [TP + 1.3, Math.log(.74)], [TP + 2.65, Math.log(.36)], [TP + 4, Math.log(.145)], [TP + 5.35, Math.log(.063)], [TP + 7.4, Math.log(.0362)], [TP + 16, Math.log(.0351)]]), zP = t => Math.exp(lnZ(t)), calm = t => smooth(win(t, TP - 1.3, TP - .1));
const cam3 = t => ({ cx: 756, cy: 1420, z: t < T3 - 1.6 ? .93 : zP(t) });

/* ---------- lettering ----------
   One rule for every card: centred, still, inside the safe area (90 px at the sides, 250 px at the top), shown only while the camera is calm. */
const SAFE = { x0: 90, x1: 990, y0: 160 }, INK = "#391a33", TITLE = "#7b1631", GOLD = "#ecca85", CREAM = "#fdf3df", SOFTINK = "#5c3b51", SOFTCREAM = "#dcd2c3", DVN = "॥ श्री गणेशाय नमः ॥", FLAME = "rgba(255,180,80,.85)";
const FONT = { g: px => `${px}px 'Great Vibes'`, s: px => `600 ${px}px 'Spectral'`, i: px => `italic 600 ${px}px 'Spectral'`, d: px => DV(px) }, BAR0 = at2(iG(1900)) + .95, BAR1 = at2(iG(430));
/* m: [motif, y] above the name, or [motif, y, dx] on both sides of it */
const RES = "At our residence";
/* One type scale for the whole film (1080 px wide; on a phone 2.8 px is about 1 pt, so nothing is under 16 pt):
   g  names 152-156 · ceremony 140 (Sehra Bandi & Ghudchadi 102, to stay on one line)      s  people 62/50 · date and time DT      i  place and small lines PL
   Colours: light scenes burgundy headings + dark plum; dark scenes muted gold headings + warm ivory. */
const DT = 49, PL = 47;
const CARDS = [
  { in: () => .5, out: () => P1.T[up1(1130)], glow: "248,244,232", lines: [[DVN, 262, 58, "d", TITLE, 0], ["With the divine blessings of", 368, PL, "i", INK, 1.35], ["Late Smt. Parvati Devi", 448, 50, "s", TITLE, 1.6], ["& Late Shri Narottam Chandra Melkani", 518, 50, "s", TITLE, 1.85]] },
  { in: () => T1 - 3.5, out: () => T1 + 1.55, glow: "248,250,248", m: ["diya", 240], lines: [["Mrs. Tara &", 340, 62, "s", TITLE], ["Mr. Puran Chandra Melkani", 418, 62, "s", TITLE], ["invite you to the wedding of their son", 494, PL, "i"]] },
  { in: () => PUSH1.t1 - .7, out: () => at2(iC(970)), glow: "255,244,222", m: ["lotus", 240], lines: [["Rahul {with} Prachi", 418, 152, "g"], ["(D/o Mrs. Manju & Mr. Rajbeer Singh)", 520, PL, "i"]] },
  { in: () => at2(iC(2500)), out: () => at2(iC(2815)), glow: "255,244,222", m: ["kalash", 206], lines: [["Ganesh Pujan", 390, 152, "g"], ["Friday, 29 January  ·  9:00 AM", 504, 54, "s"], [RES, 602, PL, "i", TITLE], ["40 A/3, Block 40, Ashok Nagar", 662, 44, "i", SOFTINK], ["Delhi – 110018", 718, 44, "i", SOFTINK]] },
  { in: () => at2(iD(1040)), out: () => at2(iD(1565)), glow: "255,250,238", m: ["haldi", 212], lines: [["Haldi", 388, 140, "g"], ["Friday, 29 January  ·  11:00 AM onwards", 498, DT, "s"], [RES, 566, PL, "i"]] },
  { in: () => at2(iE(915)), out: () => at2(iE(1390)), glow: "255,232,196", m: ["mehendi", 384, 318], lines: [["Mehendi", 424, 140, "g"], ["Friday, 29 January  ·  4:00 PM onwards", 504, DT, "s"], [RES, 566, PL, "i"]] },
  { in: () => at2(iF(1000)), out: () => at2(iF(1530)), glow: "255,250,238", m: ["dhol", 212], lines: [["Sangeet Samaroh", 388, 140, "g"], ["Saturday, 30 January  ·  1:00 PM onwards", 498, DT, "s"], [RES, 566, PL, "i"]] },
  { in: () => lerp(DAY0, DAY1, .215), out: () => lerp(DAY0, DAY1, .5), glow: "255,250,238", gy: 740, lines: [["And finally,", 690, 124, "g"], ["the wedding day…", 826, 124, "g"]] },
  { in: () => at2(iG(2490)) + .3, out: () => at2(iG(1900)), dark: true, ga: .3, glow: "16,28,62", m: ["safa", 200], lines: [["Sehra Bandi {&} Ghudchadi", 344, 102, "g", GOLD], ["Sunday, 31 January  ·  6:00 PM", 442, DT, "s", CREAM], ["From our residence", 510, PL, "i", CREAM]] },
  { in: () => BAR0, out: () => BAR1, dark: true, glow: "10,16,40", m: ["swords", 200], lines: [["Baraat Aagman", 372, 140, "g", GOLD], ["Sunday, 31 January  ·  7:30 PM", 480, DT, "s", CREAM], ["At Starland Gold, Ashok Vihar", 547, PL, "i", CREAM]] },
  { in: () => TP + 6.1, out: () => 999, dark: true, glow: "10,16,40", gap: .5, ga: .26, lines: [["Rahul {&} Prachi", 306, 160, "g", GOLD], ["29 – 31 January 2027  ·  Delhi", 398, 51, "s", CREAM], ["Come celebrate with us and bless them", 482, 45, "i", SOFTCREAM], ["as they begin their life together", 537, 45, "i", SOFTCREAM], ["With love, the Melkani family", 622, 45, "s", GOLD]] }];
/* small line drawings in the manner of aipan: one for each occasion */
const petal = a => { const c = Math.cos(a), s = Math.sin(a), f = (x, y) => `${(x * c - y * s).toFixed(1)} ${(x * s + y * c).toFixed(1)}`; return `M0 22C${f(-15, -16)} ${f(-12, -40)} ${f(0, -54)}C${f(12, -40)} ${f(15, -16)} 0 22Z`; };
const MOTIFS = Object.fromEntries(Object.entries({
  kalash: "M-24 -6C-40 8 -30 32 0 32C30 32 40 8 24 -6ZM-20 -6H20M-15 -13H15M0 -46C-11 -40 -13 -24 -8 -14H8C13 -24 11 -40 0 -46ZM-10 -16C-26 -18 -34 -26 -36 -38C-22 -38 -12 -30 -10 -16ZM10 -16C26 -18 34 -26 36 -38C22 -38 12 -30 10 -16ZM-22 12L-11 20L0 12L11 20L22 12",
  swords: "M16 0C16 9 9 16 0 16C-9 16 -16 9 -16 0C-16 -9 -9 -16 0 -16C9 -16 16 -9 16 0ZM5 0C5 3 3 5 0 5C-3 5 -5 3 -5 0C-5 -3 -3 -5 0 -5C3 -5 5 -3 5 0ZM-13 11L-36 32M-41 25L-30 37M13 11L36 32M41 25L30 37M12 -12C24 -22 32 -32 34 -46C24 -38 14 -30 4 -17M-12 -12C-24 -22 -32 -32 -34 -46C-24 -38 -14 -30 -4 -17",
  lotus: [-1.1, -.58, 0, .58, 1.1].map(petal).join(""),
  diya: "M-34 2C-30 26 -14 30 0 30C14 30 30 26 40 -2C28 6 -20 8 -34 2ZM-24 14C-8 20 10 20 26 12M4 0C-9 -12 -5 -26 5 -38C13 -26 16 -12 4 0Z",
  haldi: "M-36 -2H36C32 20 16 30 0 30C-16 30 -32 20 -36 -2ZM-32 8L-24 16L-16 8L-8 16L0 8L8 16L16 8L24 16L32 8M-28 -3C-18 -22 18 -22 28 -3M0 -18C-12 -26 -10 -38 0 -46C10 -38 12 -26 0 -18Z",
  mehendi: "M6 32C-24 32 -30 4 -12 -12C0 -22 14 -24 20 -40C32 -16 32 32 6 32ZM4 20C-10 18 -12 4 -3 -3C4 -8 10 -9 15 -16C18 2 16 20 4 20Z",
  dhol: "M-32 -20C-12 -30 12 -30 32 -20M-32 20C-12 30 12 30 32 20M-32 -20C-42 -12 -42 12 -32 20C-22 12 -22 -12 -32 -20ZM32 -20C22 -12 22 12 32 20C42 12 42 -12 32 -20ZM-24 -23L-12 26L0 -27L12 26L24 -23",
  safa: "M-34 22C-40 -8 -14 -24 6 -21C32 -18 38 4 32 22C12 12 -14 12 -34 22ZM-34 10C-14 -6 14 -8 34 6M-26 -6C-10 -16 10 -17 25 -10M0 -21C-6 -34 2 -42 8 -50C14 -40 12 -30 6 -21M32 18C44 22 40 34 46 42" }).map(([k, v]) => [k, new Path2D(v)]));
function motif(k, x, y, col, a, flip = 1, wings = true) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(flip * .86, .86); ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = 3.4; ctx.lineCap = ctx.lineJoin = "round"; ctx.stroke(MOTIFS[k]);
  if (wings) { ctx.lineWidth = 2; ctx.globalAlpha = a * .7; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 68, 4); ctx.lineTo(s * lerp(68, 142, a), 4); ctx.stroke(); } } ctx.restore(); }
const lag = (k, i) => k.lines[i][5] ?? i * (k.gap || .22);
// the dusk sky deepens as the Ghudchadi words arrive, evenly from edge to edge, and stays deep until night has fallen: it never gets lighter again
function deepDusk(t) { const v = .5 * smooth(win(t, at2(iG(2490)) - .5, at2(iG(2490)) + 1.3)) * (1 - NIGHTFALL(t)); if (v <= 0) return; const l = ctx.createLinearGradient(0, 0, 0, 700); for (let i = 0; i <= 10; i++) l.addColorStop(i / 10, `rgba(16,28,62,${v * (1 - smooth(clamp((i - 5) / 5)))})`); ctx.fillStyle = l; ctx.fillRect(0, 0, W, 700); }
function card(t, k) {
  const a = k.in(), b = k.out(); if (t < a || t > b + 1) return; const vis = smooth(win(t, a, a + .9)) * (1 - smooth(win(t, b, b + .8)));
  ctx.save(); ctx.translate(W / 2, k.gy || 470); ctx.scale(1, .42); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 640); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, `rgba(${k.glow},${(k.ga ?? (k.dark ? .5 : .66)) * vis * (1 - smooth(i / 8))})`); ctx.fillStyle = g; ctx.fillRect(-640, -640, 1280, 1280); ctx.restore();
  block(t, W / 2, 0, a, b, INK, k.lines.map(([s, y, px, f, col], i) => [s, y, FONT[f](px), 0, lag(k, i) + (k.m ? .12 : 0), col || (f === "g" ? TITLE : INK)]), { shadow: `rgba(${k.glow},.9)`, blur: k.dark ? 20 : 16 });
  if (k.m) { const [n, y, dx] = k.m, q = smooth(win(t, a, a + 1.1)) * (1 - smooth(win(t, b, b + .8))), col = k.lines.find(l => l[3] === "g")?.[4] || (k.dark ? GOLD : TITLE); if (dx) for (const f of [-1, 1]) motif(n, W / 2 + f * dx, y, col, q, -f, false); else motif(n, W / 2, y, col, q); }
}
function textBoxes() { const g = newCanvas(8, 8).getContext("2d"); return CARDS.map(k => { const n = k.lines.length, full = k.out() - (k.in() + lag(k, n - 1) + 1.15); const bad = k.lines.filter(([s, y, px, f]) => { g.font = FONT[f](px); const m = measure(g, s, FONT[f](px)), w = m.width / 2; return W / 2 - w < SAFE.x0 || y - m.actualBoundingBoxAscent < SAFE.y0; }).map(l => l[0]); return { card: k.lines[Math.min(1, n - 1)][0], in: +k.in().toFixed(1), out: +k.out().toFixed(1), full: +full.toFixed(1), bad, rows: k.lines.map(([s, y, px, f, col]) => [s, y, px, measure(g, s, FONT[f](px)).width, col || (f === "g" ? TITLE : INK)]) }; }); }
/* ---------- drawing ---------- */
const MOTES = Array.from({ length: 46 }, (_, i) => [noise(i, 71), noise(i, 72), noise(i, 73), noise(i, 74)]);
function motes(c, t, a) { if (a <= 0) return; for (const [r1, r2, r3, r4] of MOTES) { const d = 1.05 + r3 * .5, w = W + 160, x = (((r1 * w + Math.sin(t * (.3 + r2 * .4) + r4 * 9) * 40 + t * 9 - c.cx * d) % w) + w) % w - 80, y = 560 + ((r2 * 1150 - t * (10 + 16 * r4)) % 1150 + 1150) % 1150 - (c.cy - EY - 960); glow(x, y, 7 + 9 * r3, "rgba(255,226,160,.9)", a * (.3 + .5 * r4) * (.5 + .5 * Math.sin(t * (1 + r1) + r2 * 9))); } }

function people(c, key, set, ox, oy, q, a = 1) { for (const [k, foot] of LAYERS[set]) { const [bx, by] = META[k]; pic(c, IMG[k], ox + (bx + q * at(ROOM[key], foot)) * S, oy + by * S, S, { a }); } }
const sees = (c, x0, x1, y0, y1) => { const w = W / 2 / c.z, h = H / 2 / c.z; return c.cx + w > x0 && c.cx - w < x1 && c.cy + h > y0 && c.cy - h < y1; };
function flames(c, t, pts, ox, oy, s = S, r = 90, a = .7) { pts.forEach(([x, y], i) => { const [fx, fy] = scr(c, ox + x * s, oy + y * s), f = .55 + .35 * lerp(smoothNoise(t * 5 + i * 3, i), .5, calm(t)); if (fx < -100 || fx > W + 100) return; glow(fx, fy, r * c.z, FLAME, f * a); glow(fx, fy - 6 * c.z, r * .28 * c.z, "rgba(255,240,200,1)", f * a * .7); }); }
function bulbs(c, t, pts, ox, oy, s, r, a) { if (a <= 0) return; pts.forEach(([x, y], i) => { const [fx, fy] = scr(c, ox + x * s, oy + y * s); if (fx < -60 || fx > W + 60 || fy < -60 || fy > H + 60) return; glow(fx, fy, r * c.z, "rgba(255,205,110,.9)", a * (.35 + .65 * smoothNoise(t * 1.6 + i * 7.3, i))); }); }
const cloud = (c, x, y, w, h, a) => { const [mx, my] = scr(c, x, y); if (mx + w * c.z < 0 || mx - w * c.z > W || my + h * c.z < 0 || my - h * c.z > H) return; ctx.save(); ctx.globalAlpha = a; ctx.drawImage(mist, mx - w * c.z, my - h * c.z, 2 * w * c.z, 2 * h * c.z); ctx.restore(); };
const HOMELIGHTS = [[2110, 190], [2180, 205], [2250, 200], [2330, 165], [2400, 200], [2460, 215], [2530, 212], [2600, 200], [2680, 185], [2740, 172], [2000, 330], [2010, 460], [2030, 590], [2150, 500], [2260, 520], [2420, 500], [2560, 520], [2700, 500], [2160, 760], [2300, 780], [2500, 775], [2690, 770]];
const ROOFLIGHTS = [[78, 368], [128, 352], [830, 350], [1010, 395], [1130, 405], [1260, 412], [1390, 412], [1600, 412], [1750, 405], [1900, 395], [2050, 372], [2660, 262], [2780, 316], [2895, 310]];
function place1(t, c) {
  ctx.fillStyle = "#e2e6de"; ctx.fillRect(0, 0, W, H); { const u = smooth(clamp((c.cx - 756) / (HOME[0] - 756))); ctx.save(); ctx.globalAlpha = u; ctx.fillStyle = "#cfdfe3"; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  glClear(); pic(c, IMG.A, 0, 0, 1); pic(c, IMG.Aup, 0, -520, 1); if (c.cx > 770) { pic(c, IMG.Ar, 1511, 0, 1); pic(c, IMG.Aupr, 1511, -520, 1); } flush();
  for (const [x, y, w, h, a, v] of [[300, 1180, 520, 90, .3, 12], [1000, 1320, 620, 100, .28, 17], [500, 1450, 560, 90, .22, 9], [900, -900, 700, 190, .55, 22], [1700, -1250, 800, 210, .6, 16], [2700, -1500, 760, 200, .5, 20], [2300, -700, 800, 190, .5, 14], [3000, -200, 700, 160, .5, 18], [1900, 120, 700, 130, .4, 12]]) cloud(c, x + t * v, y, w, h, a);
  { const [dx, dy] = scr(c, 380, 2290); glow(dx, dy, 60 * c.z, "rgba(255,190,90,.9)", .55 + .25 * smoothNoise(t * 5, 1)); }
  for (let i = 0; i < 5; i++) { const u = t - 2.2, x = 300 + u * 150 - [0, 78, 118, 205, 260][i], y = 1250 - u * 175 + [0, 40, -26, 22, -50][i] + Math.sin(t * 1.3 + i) * 7, [bx, by] = scr(c, x, y); if (u > 0 && by > 700 && by < H + 30) bird(bx, by, 1.15 - i * .09, t * (8.4 + i * .5) + i * 1.7); }
}
function glint(t, c) { const u = win(t, TILE + .1, TILE + 1.3); if (u <= 0 || u >= 1) return; const [x, y] = scr(c, BX + PLATE[0] * S, BY + PLATE[1] * S), w = PLATE[2] * S * c.z, h = PLATE[3] * S * c.z, q = lerp(-.5, 1.5, ease(u)) * w, f = Math.sin(Math.PI * u);
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 3 * S * c.z); ctx.clip(); const l = ctx.createLinearGradient(x + q - w * .2, y, x + q + w * .2, y + h * .35); for (const [p, a] of [[0, 0], [.35, .16], [.5, .42], [.65, .16], [1, 0]]) l.addColorStop(p, `rgba(255,250,225,${a * f})`); ctx.fillStyle = l; ctx.fillRect(x, y, w, h); ctx.restore(); glow(x + w / 2, y + h / 2, w * .95, "rgba(255,214,130,.8)", .2 * f); }
function facade(t, c) { glClear(); pic(c, IMG.Bup, BX + 1600 * S, BY - 128 * S, S); pic(c, IMG.B, BX + 1600 * S, BY, S); pic(c, IMG.door, BX + 2290 * S, BY + 522 * S, 414 / 1512 * S); pic(c, IMG.plate, BX + (PLATE[0] - 4) * S, BY + (PLATE[1] - 4) * S, S / PQ); flush(); bulbs(c, t, HOMELIGHTS, BX, BY, S, 46, .4 * smooth(clamp((c.cx - 1500) / 600)) * smooth(clamp(1.6 - c.z / 2))); glint(t, c); }
const dusk = t => smooth(win(t, at2(iF(1500)), at2(iN(Y2 - 260)))), TA = at2(iTop);
function place2(t, c = cam2(t)) {
  const sky = t > TA || (c.cy < Y2 + 200 && c.cx > FX + 900 * S); const n = dusk(t), ln = smooth(win(t, TA - .45, TA + .45));
  ctx.fillStyle = sky ? "#1e2f52" : c.cy > 500 ? (c.cx < 2700 * S ? "#e2c9a8" : "#e9ebe2") : "#e9d3b0"; ctx.fillRect(0, 0, W, H);
  if (sky && n > .5) { theSky(t, c); if (ln >= 1) nightStars(c, t, NIGHTFALL(t)); }
  const passing = t > DAY0 && ln < 1; sunPass(t, c); if (passing) roofDay(t, c);
  if (sees(c, 0, DX + 1200, -300, 2000)) {
    { const y0 = scr(c, 0, 1277 * S)[1]; if (y0 < H) { ctx.fillStyle = "#a9563f"; ctx.fillRect(0, y0, W, H - y0); } }
    glClear(); pic(c, IMG.Cup, 0, -320 * S, S); pic(c, IMG.Cup2, 1640 * S, -210 * S, S); pic(c, IMG.Cdn, 0, 1279 * S, S); pic(c, IMG.C, 0, 0, S); pic(c, IMG.wall, 0, 350 * S, S / 3); pic(c, IMG.Cupl, -346 * S, -320 * S, S); pic(c, IMG.Cdnl, -346 * S, 1279 * S, S); pic(c, IMG.Cl, -346 * S, 0, S); pic(c, IMG.M2, 2346 * S, 0, S * 2276 / 2618); pic(c, IMG.M2up, 2346 * S + 500 * S, -250 * S * 2276 / 2618, S * 2276 / 2618); flush();
    const [mx, my] = scr(c, 272 * S, 752 * S); if (mx > -200 && mx < W + 200) steam(mx, my, c.z, t, 1); { const [ix, iy] = scr(c, 2455 * S, 1000 * S); if (ix > -200 && ix < W + 200) steam(ix, iy, c.z * 1.5, t * .7, .8); } flames(c, t, [[2499, 905], [2562, 920], [2627, 902], [2476, 1010]], 0, 0);
  }
  if (sees(c, DX, DX + W0 * S, -300, 2000)) {
    glClear(); pic(c, IMG.Dup, DX, -210 * S, S); const q = slide(c, ROOM.D, DX); pic(c, IMG.D, DX, 0, S, { fl: [...ROOM.D.floor, q], fade: ROOM.D.fade }); people(c, "D", "D", DX, 0, q); flush(); flames(c, t, [[556, 795], [530, 1005]], DX, 0, S, 70, .6);
  }
  petals(c, t, 26, 3, ["#f2b01e", "#f7c948", "#e98a15"], env(t, at2(iD(700)), at2(iD(2000)), 1.4, 1) * .95);
  if (sees(c, EX, EX + W0 * S, EY - 400, EY + 1920)) { glClear(); const q = slide(c, ROOM.E, EX); pic(c, IMG.E, EX, EY, S, { fl: [...ROOM.E.floor, q], fade: ROOM.E.fade }); people(c, "E", "E", EX, EY, q); flush(); flames(c, t, [[2203 + q * .7, 1050], [2225 + q * .7, 1056]], EX, EY); }
  if (ln < 1 && !passing && sees(c, FX, FX + W0 * S, FY - 400, FY + 1920)) {
    const q = slide(c, ROOM.F, FX), o = { fl: [...ROOM.F.floor, q], fade: ROOM.F.fade }; glClear(); ctx.save(); ctx.globalAlpha = 1 - ln;
    if (n < 1) { pic(c, IMG.Fup, FX, FY - 210 * S, S); pic(c, IMG.F, FX, FY, S, o); flush(); if (n < .4) { ctx.save(); ctx.globalAlpha = 1 - smooth(n / .4); kites(c, t); ctx.restore(); } }
    if (n > 0) { pic(c, IMG.Nup, FX, FY - 210 * S, S, { ...o, fl: [o.fl[0] + 210, o.fl[1] + 210, q], a: n }); flush();
      pic(c, IMG.skyRoof, XU - SKY.left, FY - 330, 1 / SKY.k, { a: n }); flush(); doves(ctx, c, t, 0); }
    people(c, "F", "F", FX, FY, q); if (n > 0) people(c, "F", "N", FX, FY, q, n); flush(); ctx.restore(); { const on = smooth(clamp((n - .25) / .4)); bulbs(c, t, ROOFLIGHTS, FX, FY, S, 40 + 34 * on, .3 + .7 * on); }
    { const g = Math.sin(Math.PI * clamp(n / .85)) ** 2; if (g > .01) { ctx.save(); ctx.globalCompositeOperation = "soft-light"; const lg = ctx.createLinearGradient(0, 0, 0, H); lg.addColorStop(0, `rgba(255,150,70,${.25 * g})`); lg.addColorStop(.45, `rgba(255,150,50,${.75 * g})`); lg.addColorStop(1, `rgba(255,140,60,${.45 * g})`); ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
    const u = t - at2(iF(620)); if (n < .6) for (let i = 0; i < 3; i++) { const [bx, by] = scr(c, FX + (900 + u * 62 - i * 46) * S, FY + (560 - u * 26 + [0, 26, -14][i]) * S); if (u > -3) bird(bx, by, .8 - i * .08, t * (8 + i * .5) + i * 1.7); }
  }
  if (ln < 1 && n > .7) { const a = smooth(clamp((n - .7) / .3)) * (1 - smooth(win(DAYU(t), .1, .2))); nightStars(c, t, a, .55, scr(c, 0, FY + 250 * S)[1]); moon(c, t, a); }
  if (c.cy < 1300) { glClear(); if (c.cy > EY + 300) pic(c, IMG.join, ROOM.join.x, ROOM.join.y, 1); if (c.cy < EY + 1400 && c.cx < FX + 1300 * S) { pic(c, IMG.edge, ROOM.edge.x, ROOM.edge.y, 1); pic(c, IMG.gar, ROOM.gar.x, ROOM.gar.y, 1); } flush(); }
  motes(c, t, .75 * env(t, at2(iE(800)), at2(iE(1350)), 1, 1.2));
  petals(c, t, 20, 5, ["#f2a71e", "#f7c948", "#e9731a", "#d8405e"], .9 * env(t, at2(iF(500)), at2(iF(1750)), 1, 1), { pf: 1.1, speed: 80 });
  if (ln > 0) {
    const lit = smooth(win(DAYU(t), .74, .92)); if (NIGHTFALL(t) < 1) houseEvening(t, c); else {
    glClear(); pic(c, IMG.gate, ...GATE0, SG * 1600 / 2240); pic(c, IMG.G, GX, GY, SG); ctx.save(); ctx.globalAlpha = ln; flush(); ctx.restore();
    terrace(c, ln); } bulbs(c, t, HOMELIGHTS, GX, GY, SG, 46, .8 * lit); { const [lx, ly] = scr(c, GX + 74 * SG, GY + 594 * SG); glow(lx, ly, 260 * c.z, "rgba(255,200,120,.8)", .35 * lit); }
    fireworks(t, c);
    ; baraat(t);
    petals({ cx: c.cx * .4, cy: 0 }, t, 22, 23, ["#f2a71e", "#d8405e", "#f7c948", "#e8718a"], .9 * env(t, BAR0 - .6, BAR1 + 1.4, 1, 1), { pf: 1, speed: 120 });
    flames(c, t, [[90, 1218], [137, 1196], [176, 1168], [207, 1146], [857, 1147], [890, 1170], [920, 1196], [968, 1220], [88, 1120], [947, 1120]], GATE0[0], GATE0[1] - 34 * SG, SG, 70, .7); bulbs(c, t, [[170, 400], [200, 560], [150, 690], [260, 350], [380, 330], [500, 320], [620, 330], [740, 340], [860, 360], [900, 480], [890, 620], [930, 740], [300, 520], [800, 520]], ...GATE0, SG, 60, .7);
  }
}
// fireworks burst high in the open sky: once the words have gone and night is falling, until we reach the gate
function fireworks(t, c) { for (const [t0, x, y, r, col] of [[BAR1 + .35, 300, 280, 235, "#ffd27a"], [BAR1 + 1.1, 790, 240, 250, "#ff9a86"], [BAR1 + 1.85, 430, 300, 215, "#ffc46a"], [BAR1 + 2.6, 800, 270, 235, "#ffd9a0"]]) firework(t, t0, x, y + (YG - c.cy) * .1, r, col, 330); }
// the same marigold string as on the rooftop, between the two poles of the terrace
function terrace(c, a) { if (!sees(c, GX + 2050 * SG, GX + 2850 * SG, GY + 100, GY + 400)) return; glClear(); for (const x of [2089, 2434]) pic(c, IMG.string, GX + x * SG, GY + 160 * SG, SG / 4); ctx.save(); ctx.globalAlpha = a; flush(); ctx.restore(); }
/* From the sangeet (30th) to the ghurchadi (31st): the camera waits over the rooftop while the night and the next day pass, then goes over the roof and down to the street on Sunday evening. */
const DAY0 = (() => { let t = at2(iF(1900)); while (t < TA) { const c = cam2(t); if (c.cy + 960 / c.z < FY + 696 * S) break; t += .01; } return t; })(), DAY1 = at2(iG(2560)), DAYU = t => win(t, DAY0, DAY1), NF0 = at2(iG(1900)), NF1 = at2(iG(950)), NIGHTFALL = t => smooth(win(t, NF0, NF1));   // from the moment the musicians are out of the picture
// one tall painted sky (tools/sky.mjs) from the rooftop up, the same clouds in five lights. It stands still in the world, so the camera climbs through it and comes down through it; while the day passes it drifts a little.
function theSky(t, c) { const u = DAYU(t), sx = c.sx ?? c.cx, k = { cx: sx, cy: c.cy, z: c.z }, x = XU - SKY.left - 300 * smooth(u) + (t > TA ? Math.min(0, sx - XU) * .6 : 0), a = [[0, 1], [1, smooth(win(u, .11, .23))], [2, smooth(win(u, .22, .33))], [3, smooth(win(u, .42, .58))], [5, smooth(win(u, .66, .98))], [4, NIGHTFALL(t)]].filter(q => q[1] > 0), full = a.findLastIndex(q => q[1] >= 1);
  glClear(); for (const [i, v] of a.slice(full)) pic(k, IMG["sky" + i], x, FY - SKY.up, 1 / SKY.k, { a: v }); flush(); }
// a sun in watercolour: thin uneven washes, a darker edge where the paint dried, a little paper showing
function paintSun(body, edge, core, seed) { const R = 200, c = newCanvas(R * 2, R * 2), g = c.getContext("2d"), blob = (rad, k, w = 1) => { g.beginPath(); for (let q = 0; q <= 90; q++) { const v = q / 90 * 2 * Math.PI, p = rad * (1 + w * (.017 * Math.sin(v * 2 + k * 1.7 + seed) + .013 * Math.sin(v * 5 + k * 2.9) + .007 * Math.sin(v * 11 + k * 4.1))); g.lineTo(R + Math.cos(v) * p, R + Math.sin(v) * p); } g.closePath(); };
  g.filter = "blur(2.2px)"; for (let k = 0; k < 9; k++) { g.globalAlpha = .2; g.fillStyle = body; blob(92 - k * 2.2, k * 1.9); g.fill(); } g.globalCompositeOperation = "source-atop";
  g.filter = "blur(9px)"; for (let k = 0; k < 26; k++) { const v = noise(k, seed + 1) * 6.28, d = Math.sqrt(noise(k, seed + 2)) * 80; g.globalAlpha = .34; g.fillStyle = k % 3 ? core : edge; g.beginPath(); g.ellipse(R + Math.cos(v) * d, R + Math.sin(v) * d, 12 + 20 * noise(k, seed + 3), 8 + 12 * noise(k, seed + 4), v, 0, 7); g.fill(); }
  g.filter = "blur(2.5px)"; g.globalAlpha = .42; g.strokeStyle = edge; g.lineWidth = 6; blob(86, 1); g.stroke(); g.filter = "none";
  for (let k = 0; k < 2600; k++) { g.globalAlpha = .1 * noise(k, seed + 7); g.fillStyle = k % 2 ? "#fff" : edge; g.fillRect(R - 95 + noise(k, seed + 5) * 190, R - 95 + noise(k, seed + 6) * 190, 2.4, 1.6); }
  return c; }
const SUNS = [paintSun("#ffe59c", "#f0ab48", "#fff6d6", 3), paintSun("#ffb070", "#ec7f4a", "#ffd9a0", 8)];
function sunPass(t, c) { const w = win(DAYU(t), .125, .72); if (w <= 0 || w >= 1) return; const an = Math.PI * (1 - w), sx = W / 2 + Math.cos(an) * 660, sy = 1330 - Math.sin(an) ** .7 * 985 + Math.max(0, FY - 20 - c.cy) * .3, low = 1 - Math.sin(Math.PI * w) ** .8, on = smooth(win(w, 0, .06)) * (1 - smooth(win(w, .8, 1)));
  glow(sx, sy, 780, `rgba(255,${Math.round(lerp(236, 178, low))},${Math.round(lerp(180, 110, low))},.8)`, lerp(.3, .6, low) * on); glow(sx, sy, 230, "rgba(255,232,170,.9)", .4 * on);
  ctx.save(); ctx.globalAlpha = on; ctx.drawImage(SUNS[0], sx - 200, sy - 200); ctx.globalAlpha = on * smooth(clamp(low * 1.5)); ctx.drawImage(SUNS[1], sx - 200, sy - 200); ctx.restore(); }
// the rooftop while the night and the next day pass: the day painting takes the colours of the sky above it, so the two always agree
const RF = newCanvas(W, H), SKC = newCanvas(W, H); const ROOFWINDOWS = [[2330, 684], [2424, 699], [2506, 714]], STRING2 = [[1907, 383], [1959, 380], [2078, 376], [2120, 364], [2227, 343], [2253, 355], [2355, 366], [2491, 329], [2527, 303], [2657, 273], [2688, 290]];
function roofDay(t, c) { const u = DAYU(t), dark = 1 - .7 * smooth(win(u, 0, .08)) - .3 * smooth(win(u, .08, .15)), lit = 1 - smooth(win(u, .12, .22)), Y = y => scr(c, 0, FY + y * S)[1]; if (Y(-70) > H) return;
  const g = RF.getContext("2d"), k = SKC.getContext("2d");
  k.globalAlpha = 1; k.drawImage(cv, 0, 0); { const l = k.createLinearGradient(0, Y(380), 0, Y(580)); l.addColorStop(0, "rgba(255,250,242,0)"); l.addColorStop(1, `rgba(255,250,242,${lerp(.5, .16, lit)})`); k.fillStyle = l; k.fillRect(0, 0, W, H); }
  glClear(); pic(c, IMG.Fup, FX, FY - 210 * S, S); pic(c, IMG.F, FX, FY, S); g.globalCompositeOperation = "copy"; g.globalAlpha = 1; g.drawImage(glc, 0, 0); g.globalCompositeOperation = "source-over"; doves(g, c, t, 1); glClear();
  g.globalCompositeOperation = "multiply"; g.drawImage(SKC, 0, 0); g.globalCompositeOperation = "source-over"; if (dark > 0) { pic(c, IMG.Nup, FX, FY - 210 * S, S); g.globalAlpha = dark; g.drawImage(glc, 0, 0); glClear(); doves(g, c, t, 0); }
  g.globalAlpha = 1; g.globalCompositeOperation = "destination-in"; { const l = g.createLinearGradient(0, Y(-100 / S), 0, Y(170 / S)); for (let i = 0; i <= 8; i++) l.addColorStop(i / 8, `rgba(0,0,0,${smooth(i / 8)})`); g.fillStyle = l; g.fillRect(0, 0, W, H); } g.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1; ctx.drawImage(RF, 0, 0); bulbs(c, t, ROOFLIGHTS, FX, FY, S, 40 + 34 * lit, .1 + .9 * lit); bulbs(c, t, STRING2, FX, FY, S, 46, lit * smooth(win(u, 0, .08))); for (const [x, y] of ROOFWINDOWS) { const [a, b] = scr(c, FX + x * S, FY + y * S); glow(a, b, 64 * c.z, "rgba(255,190,90,.95)", .8 * lit * (1 - .6 * dark)); }
  const day = smooth(win(u, .23, .32)) * (1 - smooth(win(u, .46, .56))); if (day > 0) { ctx.save(); ctx.globalAlpha = day; for (let i = 0; i < 6; i++) { const bx = -100 + (u - .24) * 5000 - i * 74 + (i % 2) * 26, by = 1010 - (u - .24) * 500 + [0, 46, -32, 74, 16, -50][i]; if (bx > -60 && bx < W + 60) bird(bx, by, 1.2 - i * .06, t * (9 + i * .4) + i * 1.7); } ctx.restore(); } }
// two ghughuti sitting on the marigold rope: asleep a little apart, and close together when they wake
function doves(g, c, t, day) { const u = DAYU(t), k = .29 * S / 1.5, near = smooth(win(u, .19, .33)), hop = Math.abs(Math.sin(Math.PI * 3 * win(u, .19, .33))) * 5; DOVES ||= [paintDove(0), paintDove(1)];
  for (const [x, y, dir, ph] of [[2316 + 6 * near, 321, 1, 0], [2398 - 10 * near, 312, -1, 2.4]]) { const [X, Y] = scr(c, FX + x * S, FY + y * S - (dir < 0 ? hop : 0)); if (X < -200 || X > W + 200 || Y < -100 || Y > H + 200) continue; const q = k * c.z, wake = smooth(win(u, .13, .24)), nod = (.035 * Math.sin(t * 1.1 + ph) + .05 * Math.max(0, Math.sin(t * 2.3 + ph * 3)) ** 6) * (.25 + .75 * wake);
    g.save(); g.imageSmoothingQuality = "high"; g.translate(X, Y); g.scale(dir * q, q * (1 + .012 * Math.sin(t * 2.1 + ph))); g.rotate(-nod + .05 * (1 - wake)); const a = g.globalAlpha; g.drawImage(DOVES[1], -303, -374); g.globalAlpha = a * day; g.drawImage(DOVES[0], -303, -374); g.restore(); } }
// the moon over the rooftop
function moon(c, t, a) { if (a <= 0) return; MOON ||= paintMoon(); const u = DAYU(t), x = 800 + 60 * u / .25, y = 400 + (FY + 100 - c.cy) * .24 - 40 * u / .25; glow(x, y, 330, "rgba(190,210,250,.55)", .4 * a); glow(x, y, 130, "rgba(255,240,205,.6)", .3 * a); ctx.save(); ctx.globalAlpha = a; ctx.drawImage(MOON, x - 135, y - 135, 270, 270); ctx.restore(); }
// coming down to the house as the afternoon turns to evening: the day painting of the street in the colours of the sky; it turns into the night painting while the baraat walks
const skyLow = t => { const u = DAYU(t), m = (a, b, f) => a.map((v, i) => lerp(v, b[i], f)); return "rgb(" + m(m(m([246, 236, 212], [247, 210, 154], smooth(win(u, .42, .58))), [186, 160, 142], smooth(win(u, .66, .98))), [39, 63, 97], NIGHTFALL(t)).map(Math.round) + ")"; };
function houseEvening(t, c) { const u = DAYU(t), dim = smooth(win(u, .66, .98)), night = NIGHTFALL(t), Y = y => scr(c, 0, GY + y * SG)[1]; if (Y(0) > H) return; const g = RF.getContext("2d"), k = SKC.getContext("2d");
  k.globalAlpha = 1; k.drawImage(cv, 0, 0); { const col = skyLow(t), l = k.createLinearGradient(0, Y(640), 0, Y(900)); l.addColorStop(0, col.replace("rgb(", "rgba(").replace(")", ",0)")); l.addColorStop(1, col); k.fillStyle = l; k.fillRect(0, 0, W, H); const v = k.createLinearGradient(0, Y(60), 0, Y(420)); v.addColorStop(0, "rgba(255,248,236,0)"); v.addColorStop(1, `rgba(255,248,236,${lerp(.42, .16, dim)})`); k.fillStyle = v; k.fillRect(0, 0, W, H); }
  const strings = o => { for (const x of [2089, 2434]) pic(c, IMG.string, GX + x * SG, GY + 160 * SG, SG / 4, o); };
  glClear(); pic(c, IMG.Gday, GX, GY, SG); strings(); g.globalAlpha = 1; g.globalCompositeOperation = "copy"; g.drawImage(glc, 0, 0); g.globalCompositeOperation = "destination-over"; g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); g.globalCompositeOperation = "multiply"; g.drawImage(SKC, 0, 0);
  g.globalCompositeOperation = "source-over"; const glowing = .62 * smooth(win(u, .72, .96)); if (glowing > 0 && night < 1) { glClear(); pic(c, IMG.Glit, GX, GY, SG); strings(); g.globalAlpha = glowing; g.drawImage(glc, 0, 0); g.globalAlpha = 1; } glClear(); pic(c, IMG.Gday, GX, GY, SG); strings(); if (night > 0) { glClear(); pic(c, IMG.G, GX, GY, SG); strings(); g.globalAlpha = night; g.drawImage(glc, 0, 0); g.globalAlpha = 1; } g.globalCompositeOperation = "destination-in"; g.drawImage(glc, 0, 0); g.globalCompositeOperation = "source-over"; glClear(); ctx.globalAlpha = 1; ctx.drawImage(RF, 0, 0); }
const STARF = Array.from({ length: 460 }, (_, i) => ({ x: noise(i, 31) * 1500, y: noise(i, 32) * 2600, r: .7 + noise(i, 33) ** 3 * 2.4, p: noise(i, 34) * 9 }));
function nightStars(c, t, a, f = .55, low = 0) { if (a <= 0) return; const hush = env(t, BAR0 - .5, BAR1 + .2), cx = c.sx ?? c.cx, k = 1 + .3 * Math.max(0, c.z - 1.02); for (const s of STARF) { const y = (((s.y - c.cy * f) % 2600 + 2600) % 2600 - 340 - H / 2) * k + H / 2, x = (((s.x - cx * .08) % 1500 + 1500) % 1500 - 210 - W / 2) * k + W / 2; if (x < -10 || x > W + 10 || y < -10 || y > H + 10) continue; const tw = (.55 + .45 * Math.sin(t * (1.1 + s.p * .15) + s.p * 4)) * (low ? 1 - smooth(clamp((y - low + 420) / 380)) : 1) * (1 - .9 * hush * smooth(clamp((y - 130) / 40)) * (1 - smooth(clamp((y - 560) / 40))) * (1 - smooth(clamp((Math.abs(x - W / 2) - 390) / 70)))); ctx.globalAlpha = a * tw; ctx.fillStyle = "#fff6dc"; ctx.beginPath(); ctx.arc(x, y, s.r, 0, 7); ctx.fill(); if (s.r > 2) { ctx.globalAlpha = a * tw * .5; ctx.fillRect(x - s.r * 3.5, y - .5, s.r * 7, 1); ctx.fillRect(x - .5, y - s.r * 3.5, 1, s.r * 7); } } ctx.globalAlpha = 1; }
function place3(t, c = cam3(t)) {
  ctx.fillStyle = "#54301f"; ctx.fillRect(0, 0, W, H); { const y = scr(c, 0, 160)[1]; if (y > 0) { ctx.fillStyle = "#1d3050"; ctx.fillRect(0, 0, W, y); } }
  glClear(); pic(c, IMG.H, 0, 0, 1); { const [bx, by] = META.H_people; pic(c, IMG.H_people, bx, by, 1); } flush(); const y0 = scr(c, 0, 2684)[1]; if (y0 < H) { ctx.fillStyle = "#9a5340"; ctx.fillRect(0, y0, W, H - y0); }
  const [fx, fy] = scr(c, 775, 2010), fl = .6 + .4 * lerp(smoothNoise(t * 6, 3), .5, calm(t)); glow(fx, fy, 330 * c.z, "rgba(255,150,60,.8)", .42 * fl); glow(fx, fy, 120 * c.z, "rgba(255,210,130,.9)", .4 * fl);
  flames(c, t, [[178, 2440], [390, 2398], [378, 2470]], 0, 0, 1, 60, .7); flames(c, t, [[292, 740], [472, 830], [1052, 830], [1220, 720], [180, 570], [1330, 570], [378, 880], [1140, 880]], 0, 0, 1, 90, .5);
}
// sparks from the sacred fire; they settle before we draw back
function embers(t, c) { const a = 1 - calm(t); if (a <= 0) return; for (let i = 0; i < 90; i++) { const b = lerp(T3 - 2.5, TP, i / 90), life = 3 + noise(i, 51) * 2.6, u = (t - b) / life; if (u <= 0 || u >= 1) continue; const x = 775 + (noise(i, 52) - .5) * 160 + Math.sin(t * 2.4 + i * 1.7) * 30 * u + (noise(i, 56) - .5) * 420 * u, y = 2000 - 1250 * (.7 + noise(i, 53) * .8) * Math.pow(u, .85), [sx, sy] = scr(c, x, y), f = Math.sin(Math.PI * Math.pow(u, .7)) * (.6 + .4 * Math.sin(t * 13 + i * 5)) * a; if (sx < -30 || sx > W + 30 || sy < -30 || sy > H + 30) continue; glow(sx, sy, 13 + 7 * noise(i, 54), "rgba(255,170,70,.9)", f * .8); ctx.globalAlpha = clamp(f); ctx.fillStyle = "#ffe7b0"; ctx.beginPath(); ctx.arc(sx, sy, 1.5 + noise(i, 55) * 1.6, 0, 7); ctx.fill(); ctx.globalAlpha = 1; } }
// the wedding cloth, hung in the mandap itself (mandap pixels), so it belongs to the picture
function vivah(t, c) {
  const t0 = T3 - 1.1, u = t - t0; if (u < 0) return; const drop = 1 - Math.exp(-2.4 * u) * (Math.cos(2.6 * u) + .92 * Math.sin(2.6 * u)), sw = (Math.exp(-.5 * u) * Math.sin(2.4 * u) * .02 + .003 * Math.sin(t * 1.2)) * (1 - calm(t)), s = .84 * c.z, [x, y] = scr(c, 756, 128 - 1190 * (1 - lerp(drop, 1, calm(t)))), k = c.z / .93;
  ctx.save(); ctx.translate(x, y - 500 * k); ctx.rotate(sw); ctx.translate(0, 500 * k); ctx.scale(s, s); ctx.imageSmoothingQuality = "high"; ctx.shadowColor = "rgba(20,8,0,.5)"; ctx.shadowBlur = 40 * k; ctx.shadowOffsetY = 24 * k; ctx.drawImage(banner, -banner.width / 2, 0); ctx.shadowColor = "transparent";
  const L = (str, yy, px, f, col, d) => write(str, 0, yy, FONT[f](px), col, win(t, t0 + d, t0 + d + 1.1), 0, {}, ctx, 1);
  L("Shubh Vivah", 694, 138, "g", TITLE, .5); L("Sunday, 31 January 2027", 800, 60, "s", INK, .8); L("8:00 PM onwards", 874, 60, "s", INK, .95);
  ctx.globalAlpha = .55 * win(t, t0 + 1.1, t0 + 1.8); ctx.fillStyle = TITLE; ctx.fillRect(-90, 912, 180, 2.5); ctx.globalAlpha = 1;
  L("Starland Gold, 2nd Floor", 992, 62, "s", INK, 1.15); L("GT Karnal Road, Ashok Vihar", 1064, 52, "i", INK, 1.3); L("Delhi – 110033", 1130, 52, "i", INK, 1.45); ctx.restore();
}
/* The mandap as a finished sheet of painting: the very same drawing as the live scene, taken once at rest, on paper with a hand-painted edge. */
let sheet;
function buildSheet() {
  const { x, y, w, h } = SHEET, p = newCanvas(w, h), g = p.getContext("2d"), t = TP + .01; ctx.save();
  for (const ty of [0, h - H]) for (const tx of [0, w - W]) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; const c = { cx: x + tx + W / 2, cy: y + ty + H / 2, z: 1 }; place3(t, c); vivah(t, c); g.drawImage(cv, tx, ty); }
  ctx.restore();
  const m = newCanvas(w, h), q = m.getContext("2d"); q.fillStyle = "#f1e8d5"; q.fillRect(0, 0, w, h); q.globalCompositeOperation = "destination-out"; q.beginPath(); const L = 82, R = w - 82, T = 34, B = h - 34, e = (a, k) => (smoothNoise(a / 46, k) - .5) * 13 + (smoothNoise(a / 11, k + 5) - .5) * 4;
  for (let a = L; a < R; a += 5) q.lineTo(a, T + e(a, 1)); for (let a = T; a < B; a += 5) q.lineTo(R + e(a, 2), a); for (let a = R; a > L; a -= 5) q.lineTo(a, B + e(a, 3)); for (let a = B; a > T; a -= 5) q.lineTo(L + e(a, 4), a); q.fill(); g.drawImage(m, 0, 0); sheet = p; tex(p);
}
const QS = `#version 300 es
in vec2 p; out vec2 uv; uniform mat3 m; uniform vec2 res; void main(){ uv=p; vec3 q=m*vec3(p,1.); gl_Position=vec4(q.x/res.x*2.-q.z, q.z-q.y/res.y*2., 0., q.z); }`;
const QF = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D T; uniform vec2 sz; uniform float k,a; uniform vec3 tone;${BIC}
void main(){ o=smp(T,uv*sz,sz,k); o.rgb*=tone; o*=a; }`;
let quadProg;
// matrix that carries the unit square onto four screen points (top left, top right, bottom right, bottom left)
function onto([[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) { const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, D = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / D, h = (dx1 * dy3 - dx3 * dy1) / D; return [x1 - x0 + g * x1, y1 - y0 + g * y1, g, x3 - x0 + h * x3, y3 - y0 + h * y3, h, x0, y0, 1]; }
function quad(im, pts, k, a = 1, tone = [1, 1, 1]) { gl.useProgram(quadProg.p); const u = quadProg.u; gl.bindTexture(gl.TEXTURE_2D, tex(im)); gl.uniform2f(u.res, W, H); gl.uniformMatrix3fv(u.m, false, onto(pts)); gl.uniform2f(u.sz, im.width, im.height); gl.uniform1f(u.k, k); gl.uniform1f(u.a, a); gl.uniform3f(u.tone, ...tone); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
const QUADS = [[[403.9, 2351], [478.8, 2327], [503.3, 2430.9], [425.1, 2459.2]], [[405.2, 2353.2], [478.2, 2327.8], [502, 2430.8], [427.8, 2458.8]], [[404, 2351], [479, 2327], [503.5, 2431], [425, 2459]]];   // in the close-up, the middle view, the whole painting
const QC = [453, 2392], M0 = (() => { const a = [76.75, -26], b = [22.75, 106], D = a[0] * b[1] - a[1] * b[0], A = Math.hypot(...a), B = A * SHEET.h / SHEET.w; return [A * b[1] / D, -A * b[0] / D, -B * a[1] / D, B * a[0] / D]; })();   // stands the tilted canvas upright
function easel(t) {
  if (!sheet) buildSheet(); const z = zP(t), s = z * KS, lz = Math.log(z), by = (a, b) => smooth(clamp((lz - Math.log(a)) / (Math.log(b) - Math.log(a))));
  const k = by(.66, .085), k2 = by(.84, .42), M = [1, 0, 0, 1].map((v, i) => lerp(M0[i], v, k)), s1 = .0351 * KS, g = (s - s1) / (.902 * KS - s1), end = [QC[0] * s1 - 2, H - (2686 - QC[1]) * s1], px = lerp(end[0], W / 2, g), py = lerp(end[1], H / 2, g);
  const at = (x, y) => { x -= QC[0]; y -= QC[1]; return [px + s * (M[0] * x + M[1] * y), py + s * (M[2] * x + M[3] * y)]; }, area = (x, y, w, h) => [at(x, y), at(x + w, y), at(x + w, y + h), at(x, y + h)];
  ctx.fillStyle = "#4a2c26"; ctx.fillRect(0, 0, W, H); glClear(); const e1 = by(.047, .1), e2 = by(.12, .27);
  if (e1 < 1 || s < 6) quad(IMG.I, area(0, 0, 1512, 2688), s); if (e1 > 0) quad(IMG.easel1, area(237, 1920, 432, 768), s * 432 / 1512, e1); if (e2 > 0) quad(IMG.easel2, area(363, 2233, 180, 320), s * 180 / 1512, e2);
  const q = [0, 1, 2, 3].map(i => [0, 1].map(j => lerp(lerp(QUADS[2][i][j], QUADS[1][i][j], e1), QUADS[0][i][j], e2))), up = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [px + a * z * SHEET.w / 2, py + b * z * SHEET.h / 2]), pts = q.map((p, i) => { const v = at(...p); return [lerp(up[i][0], v[0], k2), lerp(up[i][1], v[1], k2)]; });
  const d = lerp(1, .8, k2); quad(sheet, pts, z, 1, [d, d * lerp(1, .96, k2), d * lerp(1, .9, k2)]); flush();
  const live = by(.075, .045); if (live > 0) { const c = { cx: QC[0] + (W / 2 - px) / s, cy: QC[1] + (H / 2 - py) / s, z: s };   // from here on it is an ordinary view of the hill painting
    for (let i = 0; i < 6; i++) cloud(c, -300 + i * 340 + (t - TP - 8) * (14 + i * 4), 1150 + (i % 3) * 120, 600, 155, .05 * live);
    hillStars(c, t, live);
    const f = (p, r, a) => p.forEach(([x, y], i) => { const [X, Y] = scr(c, x, y); glow(X, Y, r * c.z, "rgba(255,200,105,.9)", a * live * (.35 + .65 * smoothNoise(t * 1.6 + i * 7.3, i))); });
    f([[383, 2245]], 105, .8); f([[212, 2033], [300, 2035], [400, 1990], [475, 1960], [560, 1965], [680, 1930], [768, 1900], [850, 1890], [925, 1860]], 60, .8); for (const [x, y] of [[1200, 2378], [1235, 2362]]) { const [sx, sy] = scr(c, x, y); steam(sx, sy, .5 * c.z / .8, t + x, .9 * live); }
    DIYAS.forEach(([x, y], i) => { const [X, Y] = scr(c, x + 17, y - 18), v = live * (.6 + .4 * smoothNoise(t * 4 + i * 5.1, i + 40)); glow(X, Y, 120 * c.z, FLAME, .5 * v); glow(X, Y, 30 * c.z, "rgba(255,240,200,1)", .55 * v); });
    if (t >= 118.4) homing(t); coupleLight(c, t, live); fireflies(c, t, live); }
}
// once the closing words have settled, warm light gathers softly on the two of them and the rest of the evening dims a little (dodge keeps the ink lines and colours, only brighter)
function coupleLight(c, t, a) {
  const v = a * smooth(win(t, TP + 8.6, TP + 11.6)) * (.95 + .05 * smoothNoise(t * 1.3, 77)); if (v <= 0) return; const [x, y] = scr(c, 1082, 2400);
  const pool = (r, ry, mode, col, f) => { ctx.save(); ctx.globalCompositeOperation = mode; ctx.translate(x, y); ctx.scale(1, ry / r); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); for (let i = 0; i <= 12; i++) g.addColorStop(i / 12, `rgba(${col},${f(i / 12) * v})`); ctx.fillStyle = g; ctx.fillRect(-2400, -2400, 4800, 4800); ctx.restore(); };
  pool(900 * c.z, 760 * c.z, "source-over", "12,12,34", u => .2 * smooth(clamp((u - .22) / .78)) );
  pool(270 * c.z, 250 * c.z, "color-dodge", "84,68,46", u => 1 - smooth(clamp((u - .12) / .88)));
  pool(330 * c.z, 300 * c.z, "screen", "255,190,100", u => .1 * (1 - smooth(u)));
}
const DIYAS = [[1322, 2238], [1178, 2228], [946, 2556], [836, 2262], [640, 2396]];   // as painted by tools/hillnight.html
// stars over the hills: they come out as we draw back, thin out towards the peaks and leave the words alone
function hillStars(c, t, a) { STARF.forEach((s, i) => { const x = s.x / 1500 * 1512, y = (s.y / 2600) ** 1.25 * 860, [X, Y] = scr(c, x, y); if (Y < -10 || X < -10 || X > W + 10) return; const inWords = smooth(clamp((Y - 170) / 40)) * (1 - smooth(clamp((Y - 640) / 30))) * (1 - smooth(clamp((Math.abs(X - W / 2) - 400) / 90))), v = a * smooth(win(t, TP + 4.2 + (i % 9) * .22, TP + 6 + (i % 9) * .22)) * (1 - smooth(clamp((y - 480) / 380))) * (.6 + .4 * Math.sin(t * (1 + s.p * .15) + s.p * 4)) * (1 - .8 * inWords); if (v <= .01) return; ctx.globalAlpha = v; ctx.fillStyle = "#fff6dc"; ctx.beginPath(); ctx.arc(X, Y, s.r, 0, 7); ctx.fill(); if (s.r > 2) { ctx.globalAlpha = v * .5; ctx.fillRect(X - s.r * 3.5, Y - .5, s.r * 7, 1); ctx.fillRect(X - .5, Y - s.r * 3.5, 1, s.r * 7); } }); ctx.globalAlpha = 1; }
// jugnu over the grass and the terraces
function fireflies(c, t, a) { for (let i = 0; i < 20; i++) { const n = q => noise(i, 80 + q), x = 960 + n(0) * 530 + Math.sin(t * (.35 + .3 * n(1)) + i) * 46, y = 1660 + n(2) * 560 + Math.sin(t * (.5 + .3 * n(3)) + i * 2) * 26, b = Math.max(0, Math.sin(t * (1.1 + .7 * n(4)) + i * 2.4)) ** 2, [X, Y] = scr(c, x, y); glow(X, Y, 24 * c.z, "rgba(214,255,120,.9)", a * b * .7); glow(X, Y, 6 * c.z, "rgba(250,255,210,1)", a * b); } }
// the marigold toran that closes the film: let down from above, it swings a moment and rests
function toran(t) { const u = t - (TP + 6.6); if (u < 0) return; const w = 1120, h = w * IMG.toran.height / IMG.toran.width, e = Math.exp(-2.2 * u), y = -92 - 200 * e * (Math.cos(2.8 * u) + .79 * Math.sin(2.8 * u)); ctx.save(); ctx.translate(W / 2, y); ctx.rotate(.006 * Math.exp(-.5 * u) * Math.sin(2.2 * u)); ctx.imageSmoothingQuality = "high"; ctx.filter = "brightness(.9)"; ctx.drawImage(IMG.toran, -w / 2, 0, w, h); ctx.restore(); }
// look through an opening: the place beyond is drawn first, smaller and calmer, then the wall in front of it
function doorCams(t, P, from, door, camB) {
  const d = P.d(t), m = from.z * P.d0, z = m / Math.max(d, .02), r = P.room(d) * m, g = Math.pow(clamp(d / P.d0), 1.55), lean = P.lean ? P.lean(t) : [0, 0], off = [(door[0] - from.cx) * g + lean[0], (door[1] - from.cy) * g + lean[1]], c = { cx: door[0] - off[0], cy: door[1] - off[1], z }, b = camB(t), rz = b.z * r, w = m / (Math.max(d, 0) + P.k), cb = { cx: b.cx - off[0] * w / rz, cy: b.cy - off[1] * w / rz, z: rz }; return { c, cb, d }; }
function through(t, P, from, door, box, beyond, camB, wall) {
  const { c, cb, d } = doorCams(t, P, from, door, camB); const [x0, y0] = scr(c, box[0], box[1]), [x1, y1] = scr(c, box[2], box[3]), open = d < P.gone; ctx.save(); if (!open) { ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip(); } beyond(t, cb); if (!open) { const q = .42 * smooth(clamp((d - P.gone) / (P.d0 - P.gone))); ctx.fillStyle = `rgba(40,20,8,${q * .45})`; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); const lg = ctx.createLinearGradient(0, y0, 0, lerp(y0, y1, .4)); lg.addColorStop(0, `rgba(35,16,6,${q})`); lg.addColorStop(1, "rgba(35,16,6,0)"); ctx.fillStyle = lg; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); } ctx.restore();
  if (!open) wall(t, c); return c;
}
/* The baraat walks close to us, seen from about the knees up. The camera first keeps pace with the groom, then overtakes family, band and dancers.
   [picture, place in the line, size, how far below the frame the feet are, movement] ; the back row comes first */
const LINE = [["K6_1", -330, .75, 200, "dance"], ["K6_3", -610, .73, 200, "dance"], ["K5_4", -2000, .74, 235, "walk"], ["K5_3", -1735, .76, 225, "walk"], ["K5_2", -1480, .82, 225, "walk"], ["K5_1", -1215, .8, 225, "walk"],
  ["K4_1", -3190, .74, 205, "spin"], ["K4_3", -2390, .76, 225, "spin"], ["K4_2", -2800, .74, 195, "spin"], ["K6_2", -165, .83, 150, "saree"], ["K6_4", -470, .83, 150, "saree"], ["K6_5", -760, .8, 150, "saree"], ["K6_6", -985, .78, 95, "dance"], ["K3", 0, .7, 205, "ride"]];
const baraatX = t => { const t0 = at2(iG(2490)), x = go(P2, clamp(t - T2, 0, P2.end))[0]; return -350 + 2.4 * (GX + 2490 - x) - 195 * (t - t0) + 1500 * smooth(win(t, at2(iG(150)), at2(iG(-560)))); };   // the last dancers fall behind as we reach the gate
function baraat(t) {
  const X = baraatX(t), y0 = H + Math.max(0, YG - cam2(t).cy) * 1.5, todo = [];
  LINE.forEach(([k, x, s, drop, m], i) => { const im = CUT[k], w = im.width * s, h = im.height * s, a = TAU * t / BEAT + i * 1.9, st = .5 - .5 * Math.cos(2 * a); let dy = 0, bend = 0, L = X + x - (k === "K3" ? 0 : w / 2); if (L > W + 120 || L + w < -120) return;
    if (m === "walk") { dy = -st * 9; bend = Math.sin(a) * .012; } else if (m === "dance") { dy = -st * 20; bend = Math.sin(a) * .028; } else if (m === "saree") { dy = -st * 13; bend = Math.sin(a) * .02; } else if (m === "spin") { dy = -st * 26; bend = Math.sin(a) * .032; } else { const q = TAU * t / 1.05; dy = -(.5 - .5 * Math.cos(2 * q)) * 9; bend = Math.sin(q) * .005; }
    todo.push([im, L, y0 + drop - h + dy, w, h, { flip: -1, bend, dim: .95, batch: true }]); });
  if (!todo.length) return; glClear(); for (const f of todo) figure(...f); ctx.drawImage(glc, 0, 0);
}
const TG = at2(iG(545)); PUSH1.k = .345; PUSH1.lean = LEAN; PUSH2.k = 2.4; PUSH1.gone = .1; PUSH2.gone = .17;
const BOX1 = [BX + (2290 + 380 / 1512 * 414) * S, BY + (522 + 1235 / 1512 * 414) * S, BX + (2290 + 790 / 1512 * 414) * S, BY + (522 + 2100 / 1512 * 414) * S], BOX2 = [GATE0[0] + 300 * SG, GY + 430 * SG, GATE0[0] + 780 * SG, GY + 1118 * SG];
function gateWall(t, c) { const n = (x, y) => scr(c, x, y); glClear(); pic(c, IMG.gate, ...GATE0, SG * 1600 / 2240); pic(c, IMG.G, GX, GY, SG); flush(); }
/* ---------- the suwa ---------- the parrot of the song. It takes the invitation from the hills to the Delhi home, goes ahead of the camera from room to room, rests on a wire, a wall, a railing or a rope while there is something to read, and comes home at the end.
   STAY: where it sits, from when to when. LEG: how it gets from one place to the next; the way (x, y keys) is drawn on the screen so that it leads, but its heading comes from its real speed through the painted world. */
const camStreet = t => { const [x, y, i] = go(P1, t), c = { cx: x, cy: y, z: z1(i) }; return c.cx > 780 ? doorCams(t, PUSH1, c, DOOR, cam2).c : c; };
const camRoom = t => { if (t >= PUSH1.t1) return cam2(t); const [x, y, i] = go(P1, t); return doorCams(t, PUSH1, { cx: x, cy: y, z: z1(i) }, DOOR, cam2).cb; };
const camVenue = t => t < TG ? cam2(t) : doorCams(t, PUSH2, cam2(t), ARCH, cam3).c;
const camHill = t => { const s = zP(t) * KS, s1 = .0351 * KS, g = (s - s1) / (.902 * KS - s1), px = lerp(QC[0] * s1 - 2, W / 2, g), py = lerp(H - (2686 - QC[1]) * s1, H / 2, g); return { cx: QC[0] + (W / 2 - px) / s, cy: QC[1] + (H / 2 - py) / s, z: s }; };
// a perch: the camera that sees it, the moment and the point on the screen where I placed it, and how long the bird is there (px)
const spot = (cam, t, X, Y, size, more = {}) => { const c = cam(t); return { cam, p: [c.cx + (X - W / 2) / c.z, c.cy + (Y - H / 2) / c.z], s: size / c.z, ...more }; };
const LEDGE = { cam: camStreet, p: [836, 2262], s: 112 / .82, foot: 1 }, WIRE = spot(camStreet, 14.5, 432, 1108, 88), GATE = spot(camStreet, 20, 352, 1095, 205, { foot: 1 }), SILL = spot(camRoom, 29, 590, 1246, 165, { foot: 1 }),
  HALDI = spot(cam2, 44.2, 700, 866, 160, { foot: 1 }), RAIL = spot(cam2, 56, 640, 1137, 150), ROPE = spot(cam2, 67, 700, 728, 130), VENUE = spot(camVenue, 101, 520, 762, 96, { flip: 1 });
const SLOT = (t, table, t0) => { const q = clamp((t - t0) * 120, 0, table.length - 1.001), i = Math.floor(q); return [table[i], table[i + 1], q - i]; }, look = (table, t0) => t => { const [a, b, f] = SLOT(t, table, t0); return lerp(a, b, f); };
function leg(o) {
  const { T0, T1, A, B, flip } = o, dur = T1 - T0, ea = o.ea || Math.min(1.9, .6 * dur), eb = o.eb || Math.min(1.1, .45 * dur), r = o.soft || Math.min(.34, dur * .12), t0 = T0 - .3, n = Math.ceil((dur + .8) * 120), time = i => t0 + i / 120;
  const softly = (f, r) => { const m = Math.max(1, Math.round(r * 120)), w = Array.from({ length: 2 * m + 1 }, (_, j) => Math.exp(-(((j - m) / m * 8) ** 2) / 18)), sum = w.reduce((a, b) => a + b); return i => { let a = 0; for (let j = 0; j < w.length; j++) a += w[j] * f(i + j - m); return a / sum; }; }, bake = f => Array.from({ length: n + 1 }, (_, i) => f(i));
  const sizeAt = (P, t) => P.s * P.cam(t).z, seat = (P, s, t) => { const [x, y] = scr(P.cam(t), ...P.p); return [x + (flip ? 24 : -24) / 1240 * s, y - 409 / 1240 * s]; };   // the middle of the flying body stands this far from the feet when it sits
  const wa = t => { if (!A) return 0; const u = win(t, T0 + .02, T0 + ea); return 1 - u * u * (3 - 2 * u); }, wb = t => B ? smooth(win(t, T1 - eb, T1)) : 0;
  const K = o.keys, kx = track(K.map(k => [k[0], k[1]])), ky = track(K.map(k => [k[0], k[2]])), kq = track(K.map(k => [k[0], k[3]]));
  const size = bake(i => { const t = time(i); let q = softly(j => kq(time(j)), r * .6)(i); if (A) q = lerp(q, sizeAt(A, t), 1 - smooth(win(t, T0, T0 + ea * .7))); if (B) q = lerp(q, sizeAt(B, t), smooth(win(t, T1 - eb * 1.1, T1 - .05))); return q; });
  const way = [kx, ky].map((k, j) => bake(i => { const t = time(i); let v = softly(q => k(time(q)), r)(i); if (A) v = lerp(v, seat(A, size[i], t)[j], wa(t)); if (B) v = lerp(v, seat(B, size[i], t)[j], wb(t)); return v; }));
  const cam = o.cam || (A || B).cam, world = bake(i => { const c = cam(time(i)); return [c.cx + (way[0][i] - W / 2) / c.z, c.cy + (way[1][i] - H / 2) / c.z, c.z]; }), I = i => Math.round(clamp(i, 5, n - 5));
  const climb = bake(softly(i => { i = I(clamp(i, 40, (T1 - .1 - t0) * 120)); const a = world[i - 5], b = world[i + 5], z = world[i][2], vx = (b[0] - a[0]) * 12 * z * (flip ? -1 : 1), vy = (b[1] - a[1]) * 12 * z; return .74 * Math.tanh(Math.atan2(-vy, Math.max(110, vx)) / .95); }, r)), cl = look(climb, t0);
  const pitch = t => { let p = o.pitch ? o.pitch(t) : cl(t) - .12; if (B) p = lerp(p, .98, smooth(win(t, T1 - Math.min(.85, dur * .4), T1 - .08))); if (A) p = lerp(.98, p, smooth(win(t, T0 - .02, T0 + Math.min(.62, dur * .35)))); return p; };
  const work = track(o.work || [[T0, 1], [T1, 1]]), rate = track(o.rate || [[T0, 5.2], [T0 + .8, 4.6], [T1 - .8, 4.4], [T1, 5.2]]), beats = [0]; for (let i = 1; i <= n; i++) beats[i] = beats[i - 1] + TAU * rate(time(i)) / 120; const bt = look(beats, t0);
  return { ...o, size: look(size, t0), x: look(way[0], t0), y: look(way[1], t0), pitch, work, beat: t => bt(t) - 2.2 };
}
const SU = (() => {
  const L1 = { T0: 6.05, T1: 12.75, A: LEDGE, B: WIRE, keys: [[6.05, 612, 1600, 112], [6.45, 632, 1440, 135], [7.2, 712, 1150, 205], [8.1, 770, 885, 265], [8.9, 760, 760, 300], [9.6, 640, 800, 300], [10.4, 380, 930, 290], [11.2, 235, 1010, 215], [12, 290, 1010, 150], [12.75, 420, 1040, 88]], work: [[5.9, 1], [9.0, 1], [9.45, .8], [9.95, 0], [11.3, 0], [11.7, 1], [12.9, 1]], rate: [[6.05, 5.2], [6.8, 4.7], [8, 4.1], [9.6, 3.9], [11.5, 4.3], [12.2, 5.2], [13, 5.2]] };
  // straight down to the wall beside the gate, upright and fluttering, as birds come down to a near perch
  const L2 = { T0: 16.75, T1: 18.55, A: WIRE, B: GATE, ea: 1.1, eb: 1.1, keys: [[16.75, 440, 930, 100], [17.3, 470, 900, 130], [17.9, 450, 1050, 165], [18.55, 380, 1130, 185]], pitch: track([[16.75, .5], [17.3, .3], [18.2, .55]]), rate: [[16.75, 5.4], [18.6, 5.6]] };
  // in at the door, past the photographs and on ahead of us; when we reach the open window it is already there
  const L3 = { T0: 20.3, T1: 22.95, A: GATE, B: null, ea: 1, cam: camRoom, keys: [[20.3, 400, 960, 225], [20.8, 620, 900, 210], [21.3, 770, 880, 180], [21.8, 830, 850, 190], [22.3, 960, 810, 205], [22.95, 1300, 740, 230]], pitch: track([[20.3, .45], [20.8, .3], [21.6, .1], [22.4, .12]]) };
  // down out of the open sky as we step into the courtyard, on to the wall behind the Haldi
  const L5 = { T0: 41.05, T1: 44.3, A: null, B: HALDI, eb: 1.2, cam: cam2, keys: [[41.05, 960, -170, 235], [41.6, 850, 90, 230], [42.2, 730, 320, 220], [42.8, 640, 500, 205], [43.4, 625, 640, 185], [44.3, 680, 800, 160]], work: [[41, .2], [41.5, 0], [42.3, 0], [42.65, 1], [43.0, 1], [43.2, .3], [43.35, .3], [43.55, 1], [44.4, 1]] };
  // up and away into the sky; we climb the stairs without it
  const L6 = { T0: 48.75, T1: 50.85, A: HALDI, B: null, ea: 1.1, keys: [[48.75, 330, 760, 165], [49.2, 380, 640, 180], [49.6, 440, 470, 178], [50, 500, 270, 168], [50.4, 550, 60, 156], [50.85, 600, -190, 145]] };
  // and there it is, far out over the fields, coming in to the balcony
  const L6b = { T0: 53.15, T1: 55.6, A: null, B: RAIL, eb: .85, fade: .5, cam: cam2, keys: [[53.15, 560, 850, 9], [53.7, 525, 905, 16], [54.2, 500, 915, 29], [54.7, 495, 918, 56], [55.1, 540, 920, 98], [55.6, 660, 1020, 150]], yaw: track([[53, 1.25], [54.3, 1.2], [54.8, .95], [55.25, .3], [55.45, 0], [56, 0]]), pitch: track([[53, -.02], [54.8, .02], [55.2, .2]]), work: [[53, 1], [53.75, 1], [53.95, .15], [54.3, .15], [54.5, 1], [55.7, 1]], rate: [[53, 4.6], [54.8, 4.6], [55.6, 5.4]] };
  // off the railing and away over the fields, smaller and smaller
  const L7 = { T0: 58.1, T1: 60.4, A: RAIL, B: null, ea: .75, fade: .5, keys: [[58.1, 420, 1020, 150], [58.5, 345, 985, 140], [58.8, 265, 945, 92], [59.1, 200, 915, 58], [59.4, 148, 895, 38], [59.8, 66, 878, 23], [60.4, -80, 862, 14]], yaw: track([[58, 0], [58.25, 0], [58.6, -.85], [58.95, -1.25], [60.5, -1.2]]), pitch: track([[58.1, .4], [58.7, .12], [60, .04]]) };
  // over the rooftops it comes down out of the sky on to the marigold rope
  const L7b = { T0: 64.1, T1: 65.95, A: null, B: ROPE, eb: .95, cam: cam2, keys: [[64.1, 960, -200, 215], [64.55, 960, 80, 205], [65, 930, 300, 185], [65.4, 890, 490, 160], [65.95, 860, 650, 130]], work: [[64, 0], [64.75, 0], [65, 1], [66.1, 1]] };
  // on the wedding day it comes down with us to the house, goes along the lane over the groom and the dancers, and settles on top of the venue gate
  const L8 = { T0: 83.2, T1: 100.75, A: null, B: VENUE, flip: 1, ea: 1, eb: 1.3, cam: camVenue, soft: .34, keys: [[83.2, 1010, -170, 190], [83.8, 860, 160, 190], [84.4, 690, 380, 180], [85, 520, 400, 170], [85.6, 360, 290, 160], [86.2, 250, 270, 152], [86.9, 215, 420, 146], [87.6, 225, 590, 140], [88.4, 260, 690, 134], [90, 350, 705, 128], [91.6, 430, 685, 126], [93.2, 455, 715, 126], [94.6, 400, 690, 126], [96.2, 470, 720, 124], [97.6, 430, 690, 122], [98.7, 370, 660, 118], [99.5, 380, 570, 112], [100.1, 440, 560, 104], [100.75, 520, 660, 92]],
    work: [[83, 0], [84.1, 0], [84.4, 1], [85.3, 1], [85.6, 0], [86.7, 0], [87, 1], [88.3, 1], [88.7, .1], [89.5, .1], [89.8, 1], [91, 1], [91.4, .1], [92.1, .1], [92.4, 1], [93.7, 1], [94.1, .1], [94.8, .1], [95.1, 1], [96.4, 1], [96.8, .1], [97.5, .1], [97.8, 1], [98.9, 1], [99.2, .1], [99.6, .1], [99.85, 1], [100.9, 1]], rate: [[83, 4.3], [99.8, 4.3], [100.75, 5.3]] };
  const LEGS = [L1, L2, L3, L5, L6, L6b, L7, L7b, L8].map(leg), [a, b, c, e, f, f2, g, g2, h] = LEGS;
  // look: [when, how far, how long it holds] turns of the head; blink, flick (of the tail): when
  const STAYS = [{ at: LEDGE, to: a, t0: 0, look: [[1.7, -.16, .9], [3.9, .2, .8]], blink: [1.2, 3.3, 5], flick: [2.9] }, { at: WIRE, from: a, to: b, look: [[13.9, .2, 1.1]], blink: [13.6, 15.4], flick: [15.9] }, { at: GATE, from: b, to: c, look: [[18.95, .3, .75]], blink: [19.0, 20.0] },
    { at: SILL, t0: 26, t1: 40, look: [[28.9, .22, 1]], blink: [28.7, 30.1], flick: [29.5] }, { at: HALDI, from: e, to: f, look: [[45, .24, 1.4], [47.3, -.12, .5]], blink: [44.9, 46.8], flick: [46.9] },
    { at: RAIL, from: f2, to: g, look: [[56.4, .24, 1.1]], blink: [56.2, 57.7], flick: [57.2] }, { at: ROPE, from: g2, t1: 78, look: [[66.9, .24, 1.4], [69.3, -.12, .6]], blink: [66.8, 69.2], flick: [68.9] }, { at: VENUE, from: h, t1: 104, look: [[101.4, .2, .7]], blink: [101.3, 102.6], flick: [102.2] }];
  return { LEGS, STAYS };
})();
/* the last flight: it comes down out of the night just ahead of the names as they are written, big because it is close to us, grows small on its way down to the courtyard
   and circles the two of them in the lamplight, behind their heads and round in front, true to size beside them. It is still on the wing when the film rests.
   The way down is drawn on the screen (x, y, size); the circles over the ground of the courtyard: x to the right, z towards us, h above the ground (px of the last picture). */
const PAIR = spot(camHill, 124.5, 774, 1775, 60), HOMING = (() => {
  const t0 = 115.5, t1 = 125.6, B1 = 119.55, turn = 2.65, n = Math.round((t1 - t0) * 120), w = TAU / turn, R = track([[118, 138], [121, 140], [123.7, 158], [126, 165]]), h = track([[118.05, 200], [118.95, 120], [119.55, 52], [120.2, 92], [120.85, 104], [121.55, 124], [122.2, 118], [122.85, 118], [123.55, 100], [124.2, 122], [124.85, 112], [125.6, 110]]);
  const D = [[115.5, 200, -260, 330], [115.8, 430, -90, 318], [116.1, 660, 70, 300], [116.4, 860, 220, 268], [116.7, 985, 370, 232], [117.1, 1020, 530, 196], [117.7, 1000, 700, 160], [118.2, 960, 920, 124], [118.7, 900, 1170, 94], [119.1, 850, 1390, 74], [119.4, 805, 1560, 60], [119.7, 730, 1650, 54], [120, 640, 1670, 54]], [dx, dy, ds] = [1, 2, 3].map(q => track(D.map(d => [d[0], d[q]])));
  const yawIn = track([[115.5, 6.08], [116.35, 5.98], [116.75, 5.65], [117.25, 5.1], [117.9, 4.45], [118.5, 3.95], [119.1, 3.5], [119.5, 3.05], [120, 2.6]]), pitchIn = track([[115.5, -.2], [116.4, -.3], [117.0, -.12], [118.0, -.08], [118.5, -.2], [119.1, -.22], [119.6, -.1]]);
  const ring = t => { const f = (t - B1) * w, r = R(t); return f < 0 ? [-r * f, -r + 26 * f * .9, h(t)] : [-r * Math.sin(f), -r * Math.cos(f), h(t)]; }, soft = Array.from({ length: 41 }, (_, i) => Math.exp(-(((i - 20) / 9) ** 2) / 2)), sum = soft.reduce((a, b) => a + b);
  const smoothed = f => Array.from({ length: n + 13 }, (_, i) => { const o = [0, 0, 0]; soft.forEach((g, j) => f(t0 + (i - 6 + j - 20) / 120).forEach((v, q) => o[q] += v * g / sum)); return o; }), P = smoothed(ring), Q = smoothed(t => [dx(t), dy(t), ds(t)]), T = []; let last = Math.PI, beat = 0;
  for (let i = 0; i <= n; i++) { const t = t0 + i / 120, a = P[i], b = P[i + 12], [x, z, y] = P[i + 6], vx = (b[0] - a[0]) * 10, vz = (b[1] - a[1]) * 10, vy = (b[2] - a[2]) * 10, u = smooth(win(t, 119.2, 119.75)), c = camHill(t), k = c.z / camHill(124.5).z, [gx, gy] = scr(c, ...PAIR.p), q = Q[i + 6];
    let yaw = Math.atan2(vz, vx); while (yaw - last > Math.PI) yaw -= TAU; while (yaw - last < -Math.PI) yaw += TAU; last = yaw; beat += TAU * lerp(3.9, 4.7, smooth(win(t, 116.5, 119))) / 120;
    T.push([lerp((q[0] - gx) / k, x, u), lerp((q[1] - gy) / k, z * .5 - y * .87, u), lerp(q[2] / k, 60 * (1 + z / 1300), u), lerp(yawIn(t), yaw, u), lerp(pitchIn(t), .7 * Math.atan2(vy, Math.hypot(vx, vz)), u), 0, beat, z]); }
  const Y = T.map(v => v[3]); T.forEach((v, i) => { const a = Math.max(0, i - 14), b = Math.min(n, i + 14); v[5] = (Y[b] - Y[a]) / (b - a) * 120; });
  return { t0, t1, at: t => { const q = clamp((t - t0) * 120, 0, n - .001), i = Math.floor(q); return T[i].map((v, j) => lerp(v, T[i + 1][j], q - i)); }, work: track([[115.5, 1], [116.15, 1], [116.5, .1], [116.85, .1], [117.1, 1], [118.3, 1], [118.6, .1], [119.0, .1], [119.25, 1], [120.15, 1], [120.4, .15], [120.8, .15], [121.05, 1], [122.05, 1], [122.3, .12], [122.8, .12], [123.05, 1], [124.2, 1], [124.5, .06], [126, .06]]) };
})();
// their outline (in the painting), so that it can pass behind them
const PAIRSHAPE = [412,950,430,900,418,850,415,800,432,745,462,712,500,700,488,680,478,650,485,622,510,608,540,608,565,628,560,655,553,690,545,705,575,725,586,735,600,715,612,697,590,680,585,645,598,622,630,615,655,635,660,672,676,685,676,700,695,700,712,740,718,790,735,850,728,905,690,940,630,942,585,925,560,950,555,972,500,978,440,968].reduce((a, v, i, l) => (i % 2 || a.push([PAIR.p[0] + (540 + v * .40741 - 774) / camHill(124.5).z, PAIR.p[1] + (1400 + l[i + 1] * .40741 - 1775) / camHill(124.5).z]), a), []);
let behind;
function homing(t) {
  if (t < HOMING.t0) return; ctx.globalAlpha = 1; const c = camHill(t), k = c.z / camHill(124.5).z, [gx, gy] = scr(c, ...PAIR.p), [x, y, size, yaw, pitch, rate, b, z] = HOMING.at(t), w = HOMING.work(t), X = gx + x * k, Y = gy + y * k, s = size * k, hide = t > 119 && z < 0 && Math.abs(x) < 170;
  if (Y < -s) return; const bx = Math.floor(gx - 120), by = Math.floor(gy - 150); if (hide) { behind ||= newCanvas(240, 190); const g = behind.getContext("2d"); g.globalCompositeOperation = "copy"; g.drawImage(cv, bx, by, 240, 190, 0, 0, 240, 190); g.globalCompositeOperation = "source-over"; }
  SUWA.fly(ctx, X, Y, s, { beat: b, work: w, open: 1, yaw, bank: clamp(-rate * .17, -.5, .5), pitch: pitch + .05, tail: .05 * w * Math.sin(b - 1.3), roll: false, tone: suwaTone(t) });
  if (hide) { ctx.save(); ctx.beginPath(); PAIRSHAPE.forEach((p, i) => { const q = scr(c, ...p); i ? ctx.lineTo(...q) : ctx.moveTo(...q); }); ctx.clip(); ctx.drawImage(behind, bx, by); ctx.restore(); }
}
const nudge = (t, at, d, h = d) => smooth(win(t, at, at + d)) * (1 - smooth(win(t, at + d + h, at + 2 * d + h)));   // a small movement: there, a moment's rest, and back
// the light it stands in: day, the last sun on the rooftop, dusk in the lane, night in the hills with lamps close by
const suwaTone = t => { if (t > 110) { return `brightness(${lerp(1.06, 1, smooth(win(t, 118.5, 121.5)))}) saturate(.92)`; } if (t > 83) { const k = smooth(win(t, 83.6, 87)); return `brightness(${lerp(1, .84, k) + .2 * smooth(win(t, 93.5, 100.5))}) saturate(${lerp(1, .85, k)}) sepia(${.08 * k})`; } if (t > 69) { const n = dusk(t); return n > 0 ? `brightness(${1 - .5 * n}) saturate(${1 - .3 * n})` : null; } return null; };
const mirrored = (x, on, f) => { ctx.save(); if (on) { ctx.translate(2 * x, 0); ctx.scale(-1, 1); } f(); ctx.restore(); };
function suwa(t) {
  const tone = suwaTone(t);
  for (const S of SU.STAYS) { const T1 = S.from?.T1 ?? -99, T0 = S.to?.T0 ?? 9999; if (t < (S.t0 ?? T1 + .1) || t > (S.t1 ?? T0 + .1)) continue;
    const c = S.at.cam(t), [x, y] = scr(c, ...S.at.p), s = S.at.s * c.z; if (x < -s || x > W + s || y < -s || y > H + s) continue;
    const crouch = smooth(win(t, T0 - .42, T0 - .12)), jump = smooth(win(t, T0 - .1, T0 + .08)), u = Math.max(0, t - T1 - .1), set = Math.exp(-3.4 * u), here = smooth(win(t, T1 + .1, T1 + .2)); let turn = -.22 * smooth(win(t, T0 - .85, T0 - .55)) * (1 - jump), flick = .3 * jump + .3 * set * Math.cos(9 * u); for (const [a, k, h] of S.look || []) turn += k * nudge(t, a, .22, h); for (const a of S.flick || []) flick += .35 * nudge(t, a, .16, .02);
    if (S.at.foot) { ctx.save(); ctx.globalAlpha = .38 * (1 - jump) * here; ctx.fillStyle = "#3a1c14"; ctx.filter = `blur(${Math.max(2, s * .025)}px)`; ctx.beginPath(); ctx.ellipse(x - s * (S.at.flip ? -.03 : .03), y + 1, s * .2, s * .035, 0, 0, 7); ctx.fill(); ctx.restore(); }
    mirrored(x, S.at.flip, () => SUWA.sit(ctx, x, y, s, { breath: Math.sin(t * 3.1), swing: .05 * Math.sin(t * 1.7) + .5 * Math.exp(-1.6 * u) * Math.cos(6 * u), turn, flick, shut: (S.blink || []).some(b => t > b && t < b + .13), squat: .12 * crouch * (1 - jump), lean: .2 * crouch * (1 - jump) + .13 * set * Math.sin(8.5 * u), roll: S.roll, tone, a: here * (1 - smooth(win(t, T0 + .03, T0 + .08))) })); }
  for (const L of SU.LEGS) { const { T0, T1, A, B } = L; if (t < T0 + .01 || t > T1 + .24) continue; const x = L.x(t), y = L.y(t), w = L.work(t), b = L.beat(t), p = L.pitch(t), d = .06, turn = (p - L.pitch(t - 2 * d)) / 2 / d;
    const on = A ? smooth(win(t, T0 + .02, T0 + .22)) : 1, off = B ? 1 - smooth(win(t, T1 - .04, T1 + .2)) : 1, up = A ? 1 - smooth(win(t, T0 + .1, T0 + .45)) : 0, down = B ? smooth(win(t, T1 - .7, T1 - .25)) : 0, free = (A ? smooth(win(t, T0, T0 + .8)) : 1) * (B ? 1 - smooth(win(t, T1 - .9, T1)) : 1);
    mirrored(x, L.flip, () => SUWA.fly(ctx, x, y, L.size(t), { beat: b, work: w * lerp(1, .8, down), open: on * off, pitch: p + .035 * (1 - w) * Math.sin(t * 4.6), tail: clamp(-.16 * turn, -.5, .5) + .05 * w * Math.sin(b - 1.3) + .22 * down, swing: .34 * free + .09 * w * Math.sin(b * .5 - .8), feet: Math.max(up, down), roll: L.roll, tone, ...(L.yaw && { yaw: L.yaw(t), mix: smooth(clamp(Math.abs(L.yaw(t)) / .5)) }), a: (A ? smooth(win(t, T0 + .01, T0 + .06)) : L.fade ? smooth(win(t, T0, T0 + L.fade)) : 1) * (!B && L.fade ? 1 - smooth(win(t, T1 - L.fade, T1)) : 1) * (B ? 1 - smooth(win(t, T1 + .12, T1 + .22)) : 1) })); }
}
function draw1(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; let c;
  if (t < PUSH1.t1) {
    let [x, y, i] = go(P1, t); c = { cx: x, cy: y, z: z1(i) };
    place1(t, c); if (c.cx > 780) { ctx.save(); ctx.globalAlpha = smooth(clamp((c.cx - 780) / 420)); c = through(t, PUSH1, c, DOOR, BOX1, place2, cam2, facade); ctx.restore(); }
    suwa(t);
  } else if (t < TG) { place2(t); suwa(t); }
  else if (t < PUSH2.t1) { const f = cam2(t); if (PUSH2.d(t) >= PUSH2.gone) nightBack(t, f); through(t, PUSH2, f, ARCH, BOX2, (u, k) => { place3(u, k); }, cam3, (u, k) => gateFront(u, k)); suwa(t); if (t > PUSH2.t1 - 1.2) { embers(t, cam3(t)); vivah(t, cam3(t)); } }
  else if (t >= TP) { easel(t); toran(t); if (t < 118.4) homing(t); petals({ cx: 0, cy: 0 }, t, 12, 31, ["#f2a71e", "#f7c948", "#e98a15"], .85 * env(t, TP + 7, 999, 2, 1), { pf: 1, size: .8, speed: 55 }); }
  else { c = cam3(t); place3(t, c); embers(t, c); petals(c, t, 28, 9, ["#d8405e", "#e8718a", "#c22f4b", "#f3a53a"], env(t, PUSH2.t1 - .4, TP - 1.6, 1.2, 1.4) * .85, { pf: 1.05, speed: 80 }); vivah(t, c); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; deepDusk(t); for (const k of CARDS) card(t, k);
  { const a = 1 - smooth(win(t, 0, 1)); if (a > 0) { ctx.globalAlpha = a; ctx.fillStyle = "#140a06"; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; } }   // the film rests on its last picture: no fade at the end
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * .38, W / 2, H / 2, H * .75); vg.addColorStop(0, "rgba(40,20,10,0)"); vg.addColorStop(1, "rgba(40,20,10,.18)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}
function nightBack(t, f) { theSky(t, f); nightStars(f, t, 1); }
function gateFront(t, c) { gateWall(t, c); bulbs(c, t, HOMELIGHTS, GX, GY, SG, 46, .8); { const [lx, ly] = scr(c, GX + 74 * SG, GY + 594 * SG); glow(lx, ly, 260 * c.z, "rgba(255,200,120,.8)", .35); } fireworks(t, cam2(t)); baraat(t); flames(c, t, [[90, 1218], [137, 1196], [176, 1168], [207, 1146], [857, 1147], [890, 1170], [920, 1196], [968, 1220], [88, 1120], [947, 1120]], GATE0[0], GATE0[1] - 34 * SG, SG, 70, .7); bulbs(c, t, [[170, 400], [200, 560], [150, 690], [260, 350], [380, 330], [500, 320], [620, 330], [740, 340], [860, 360], [900, 480], [890, 620], [930, 740], [300, 520], [800, 520]], ...GATE0, SG, 60, .7); }
/* real shutter blur: average several moments inside each frame. BLUR = [samples, shutter seconds] */
let BLUR = [1, 0], acc;
function render(t) {
  const [n, sh] = BLUR; if (n < 2) return draw1(t); acc ||= newCanvas(W, H); const g = acc.getContext("2d");
  for (let i = 0; i < n; i++) { draw1(Math.max(0, t + sh * (i / (n - 1) - .5))); g.globalAlpha = 1 / (i + 1); g.drawImage(cv, 0, 0); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(acc, 0, 0);
}
window.INFO = () => ({ TOTAL, T1, room: PUSH1.t1, poojan: at2(iC(2440)), doorway: at2(iC(3500)), haldi: at2(iD(1300)), up1: at2(rise(CXD, EY + 1700)), mehendi: at2(iE(1000)), up2: at2(rise(CXE, Y2 + 900)), sangeet: at2(iF(1100)), night: at2(iF(1905)), sky: TA, lane: at2(iG(2495)), gate: T2E, mandap: PUSH2.t1, draw_back: TP, hills: TP + 8.7, text: textBoxes() });
const q0 = new URLSearchParams(location.search);
ready.then(() => { if (q0.has("t")) render(+q0.get("t")); else { const s = performance.now(), loop = n => { const t = (n - s) / 1000; render(Math.min(t, TOTAL)); if (t < TOTAL) requestAnimationFrame(loop); }; requestAnimationFrame(loop); } });
