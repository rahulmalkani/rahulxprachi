/* The world of the film: where every painting stands, how the camera travels through it, where the parrot flies.
   Taken from source/film/film.js. t = the film's own seconds; here the guest's swipes and taps move t, and L (LV.L, js/page.js) is the real clock for everything alive. */
let W = 1080; const H = 1920;   // the view is always 1920 high; its width follows the screen
const SWAY = { x: 0, y: 0 };   // small live movement of the camera while it rests
const S = 1.5, W0 = 2986;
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
const META = {"frames":[[139,390,93,138],[315,366,74,50],[318,487,69,64],[474,398,95,133],[663,371,60,83],[655,532,77,52],[798,364,68,42],[812,475,52,82],[952,402,91,123],[1132,407,72,103],[1,406,44,104]],"D_people":[977,555,1088,660],"E_left":[297,692,906,588],"E_mid":[1418,706,915,460],"F_dance":[563,564,1149,710],"F_music":[1674,705,986,541],"kite1":[900,161,130,154],"kite2":[1053,266,54,64],"kite3":[1955,99,162,174],"kite4":[2206,132,89,72],"kite5":[1833,226,77,62],"H_people":[0,1378,1512,1047],"N_dance":[563,564,1149,710],"N_music":[1674,705,986,541]};
const DX = 3846 * S, EX = (3846 + 1946) * S, EY = -1500 * S, FX = EX + 2150 * S, FY = EY - 1500 * S;   // where the courtyard, verandah and rooftop stand
const ROOM = { D: { floor: [925, 1280], fade: [760, 900, 1980, 2100], x0: 1493, depth: .055 }, E: { floor: [880, 1280], fade: [-2, -1, 2230, 2430], x0: 1000, depth: .062 }, F: { floor: [860, 1280], fade: [700, 900, 2480, 2600], x0: 1330, depth: .062 } };
const LAYERS = { D: [["D_people", 1150]], E: [["E_left", 1130], ["E_mid", 1110]], F: [["F_music", 1130], ["F_dance", 1190]], N: [["N_music", 1130], ["N_dance", 1190]] };
const PLATE = [2236, 1005, 98, 60], PQ = 9;
const scr = (c, x, y) => [(x - c.cx) * c.z + W / 2, (y - c.cy) * c.z + H / 2];
const slide = (c, R, ox) => { const r = 620, d = ox + R.x0 * S - c.cx; return R.depth * r * Math.tanh(d / r) / S; };   // picture pixels at the very front of the floor
const at = (R, y) => clamp((y - R.floor[0]) / (R.floor[1] - R.floor[0]));
const KITES = [["kite1", 951, 212, 900, 640, .9, 0, -235, 30], ["kite2", 1081, 290, 760, 640, 1.2, 2, -470, 10], ["kite3", 2028, 160, 1700, 620, .8, 4], ["kite4", 2240, 160, 2360, 640, 1.1, 1], ["kite5", 1860, 250, 1980, 640, 1.3, 3]];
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

const BAR0 = at2(iG(1900)) + .95, BAR1 = at2(iG(430));
const HOMELIGHTS = [[2110, 190], [2180, 205], [2250, 200], [2330, 165], [2400, 200], [2460, 215], [2530, 212], [2600, 200], [2680, 185], [2740, 172], [2000, 330], [2010, 460], [2030, 590], [2150, 500], [2260, 520], [2420, 500], [2560, 520], [2700, 500], [2160, 760], [2300, 780], [2500, 775], [2690, 770]];
const ROOFLIGHTS = [[78, 368], [128, 352], [830, 350], [1010, 395], [1130, 405], [1260, 412], [1390, 412], [1600, 412], [1750, 405], [1900, 395], [2050, 372], [2660, 262], [2780, 316], [2895, 310]];
const dusk = t => smooth(win(t, at2(iF(1500)), at2(iN(Y2 - 260)))), TA = at2(iTop);
const DAY0 = (() => { let t = at2(iF(1900)); while (t < TA) { const c = cam2(t); if (c.cy + 960 / c.z < FY + 696 * S) break; t += .01; } return t; })(), DAY1 = at2(iG(2560)), DAYU = t => win(t, DAY0, DAY1), NF0 = at2(iG(1900)), NF1 = at2(iG(950)), NIGHTFALL = t => smooth(win(t, NF0, NF1));   // from the moment the musicians are out of the picture
const ROOFWINDOWS = [[2330, 684], [2424, 699], [2506, 714]], STRING2 = [[1907, 383], [1959, 380], [2078, 376], [2120, 364], [2227, 343], [2253, 355], [2355, 366], [2491, 329], [2527, 303], [2657, 273], [2688, 290]];
const skyLow = t => { const u = DAYU(t), m = (a, b, f) => a.map((v, i) => lerp(v, b[i], f)); return "rgb(" + m(m(m([246, 236, 212], [247, 210, 154], smooth(win(u, .42, .58))), [186, 160, 142], smooth(win(u, .66, .98))), [39, 63, 97], NIGHTFALL(t)).map(Math.round) + ")"; };
const STARF = Array.from({ length: 460 }, (_, i) => ({ x: noise(i, 31) * 1500, y: noise(i, 32) * 2600, r: .7 + noise(i, 33) ** 3 * 2.4, p: noise(i, 34) * 9 }));
function onto([[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) { const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, D = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / D, h = (dx1 * dy3 - dx3 * dy1) / D; return [x1 - x0 + g * x1, y1 - y0 + g * y1, g, x3 - x0 + h * x3, y3 - y0 + h * y3, h, x0, y0, 1]; }
const QUADS = [[[403.9, 2351], [478.8, 2327], [503.3, 2430.9], [425.1, 2459.2]], [[405.2, 2353.2], [478.2, 2327.8], [502, 2430.8], [427.8, 2458.8]], [[404, 2351], [479, 2327], [503.5, 2431], [425, 2459]]];   // in the close-up, the middle view, the whole painting
const QC = [453, 2392], M0 = (() => { const a = [76.75, -26], b = [22.75, 106], D = a[0] * b[1] - a[1] * b[0], A = Math.hypot(...a), B = A * SHEET.h / SHEET.w; return [A * b[1] / D, -A * b[0] / D, -B * a[1] / D, B * a[0] / D]; })();   // stands the tilted canvas upright
const DIYAS = [[1322, 2238], [1178, 2228], [946, 2556], [836, 2262], [640, 2396]];   // as painted by tools/hillnight.html
function doorCams(t, P, from, door, camB) {
  const d = P.d(t), m = from.z * P.d0, z = m / Math.max(d, .02), r = P.room(d) * m, g = Math.pow(clamp(d / P.d0), 1.55), lean = P.lean ? P.lean(t) : [0, 0], off = [(door[0] - from.cx) * g + lean[0], (door[1] - from.cy) * g + lean[1]], c = { cx: door[0] - off[0], cy: door[1] - off[1], z }, b = camB(t), rz = b.z * r, w = m / (Math.max(d, 0) + P.k), cb = { cx: b.cx - off[0] * w / rz, cy: b.cy - off[1] * w / rz, z: rz }; return { c, cb, d }; }
const LINE = [["K6_1", -330, .75, 200, "dance"], ["K6_3", -610, .73, 200, "dance"], ["K5_4", -2000, .74, 235, "walk"], ["K5_3", -1735, .76, 225, "walk"], ["K5_2", -1480, .82, 225, "walk"], ["K5_1", -1215, .8, 225, "walk"],
  ["K4_1", -3190, .74, 205, "spin"], ["K4_3", -2390, .76, 225, "spin"], ["K4_2", -2800, .74, 195, "spin"], ["K6_2", -165, .83, 150, "saree"], ["K6_4", -470, .83, 150, "saree"], ["K6_5", -760, .8, 150, "saree"], ["K6_6", -985, .78, 95, "dance"], ["K3", 0, .7, 205, "ride"]];
const baraatX = t => { const t0 = at2(iG(2490)), x = go(P2, clamp(t - T2, 0, P2.end))[0]; return -350 + 2.4 * (GX + 2490 - x) - 195 * (t - t0) + 1500 * smooth(win(t, at2(iG(150)), at2(iG(-560)))); };   // the last dancers fall behind as we reach the gate
const TG = at2(iG(545)); PUSH1.k = .345; PUSH1.lean = LEAN; PUSH2.k = 2.4; PUSH1.gone = .1; PUSH2.gone = .17;
const BOX1 = [BX + (2290 + 380 / 1512 * 414) * S, BY + (522 + 1235 / 1512 * 414) * S, BX + (2290 + 790 / 1512 * 414) * S, BY + (522 + 2100 / 1512 * 414) * S], BOX2 = [GATE0[0] + 300 * SG, GY + 430 * SG, GATE0[0] + 780 * SG, GY + 1118 * SG];
const camStreet = t => { const [x, y, i] = go(P1, t), c = { cx: x, cy: y, z: z1(i) }; return c.cx > 780 ? doorCams(t, PUSH1, c, DOOR, cam2).c : c; };
const camRoom = t => { if (t >= PUSH1.t1) return cam2(t); const [x, y, i] = go(P1, t); return doorCams(t, PUSH1, { cx: x, cy: y, z: z1(i) }, DOOR, cam2).cb; };
const camVenue = t => t < TG ? cam2(t) : doorCams(t, PUSH2, cam2(t), ARCH, cam3).c;
const camHill = t => { const s = zP(t) * KS, s1 = .0351 * KS, g = (s - s1) / (.902 * KS - s1), px = lerp(W / 2 - 540 + QC[0] * s1 - 2, W / 2, g), py = lerp(H - (2686 - QC[1]) * s1, H / 2, g); return { cx: QC[0] + (W / 2 - px) / s, cy: QC[1] + (H / 2 - py) / s, z: s }; };
// a perch: the camera that sees it, the moment and the point on the screen where I placed it, and how long the bird is there (px)
const spot = (cam, t, X, Y, size, more = {}) => { const c = cam(t); return { cam, p: [c.cx + (X - W / 2) / c.z, c.cy + (Y - H / 2) / c.z], s: size / c.z, ...more }; };
const LEDGE = { cam: camStreet, p: [836, 2262], s: 112 / .82, foot: 1 }, WIRE = spot(camStreet, 14.5, 432, 1108, 88), GATE = spot(camStreet, 20, 352, 1095, 205, { foot: 1 }), SILL = spot(camRoom, 29, 590, 1246, 165, { foot: 1 }),
  HALDI = spot(cam2, 44.2, 700, 866, 160, { foot: 1 }), RAIL = spot(cam2, 56, 640, 1137, 150), ROPE = spot(cam2, 67, 479, 718, 130), VENUE = spot(camVenue, 101, 520, 762, 96, { flip: 1 });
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
  return { ...o, size: look(size, t0), x: look(way[0], t0), y: look(way[1], t0), pitch, work, grip: t => Math.max(wa(t), wb(t)) };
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
  const L7b = { T0: 64.1, T1: 65.95, A: null, B: ROPE, eb: .95, cam: cam2, keys: [[64.1, 960, -200, 215], [64.55, 930, 80, 205], [65, 840, 300, 185], [65.4, 740, 490, 160], [65.95, 640, 640, 130]], work: [[64, 0], [64.75, 0], [65, 1], [66.1, 1]] };
  // on the wedding day it comes down with us to the house, goes along the lane over the groom and the dancers, and settles on top of the venue gate
  const L8 = { T0: 83.2, T1: 100.75, A: null, B: VENUE, flip: 1, ea: 1, eb: 1.3, cam: camVenue, soft: .34, keys: [[83.2, 1010, -170, 190], [83.8, 860, 160, 190], [84.4, 690, 380, 180], [85, 520, 400, 170], [85.6, 360, 290, 160], [86.2, 250, 270, 152], [86.9, 215, 420, 146], [87.6, 225, 590, 140], [88.4, 260, 760, 134], [90, 350, 815, 128], [91.6, 430, 800, 126], [93.2, 455, 830, 126], [94.6, 400, 815, 126], [96.2, 470, 840, 124], [97.6, 430, 805, 122], [98.7, 370, 710, 118], [99.5, 380, 570, 112], [100.1, 440, 560, 104], [100.75, 520, 660, 92]],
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
const nudge = (t, at, d, h = d) => smooth(win(t, at, at + d)) * (1 - smooth(win(t, at + d + h, at + 2 * d + h)));   // a small movement: there, a moment's rest, and back
