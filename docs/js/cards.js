/* Writes the words of content.js onto the page and fits everything to the screen. */
const STOPS = CARDS.map(c => c.at), END = STOPS[STOPS.length - 1];
const petalPath = a => { const c = Math.cos(a), s = Math.sin(a), f = (x, y) => `${(x * c - y * s).toFixed(1)} ${(x * s + y * c).toFixed(1)}`; return `M0 22C${f(-15, -16)} ${f(-12, -40)} ${f(0, -54)}C${f(12, -40)} ${f(15, -16)} 0 22Z`; };
const MOTIFS = {
  kalash: "M-24 -6C-40 8 -30 32 0 32C30 32 40 8 24 -6ZM-20 -6H20M-15 -13H15M0 -46C-11 -40 -13 -24 -8 -14H8C13 -24 11 -40 0 -46ZM-10 -16C-26 -18 -34 -26 -36 -38C-22 -38 -12 -30 -10 -16ZM10 -16C26 -18 34 -26 36 -38C22 -38 12 -30 10 -16ZM-22 12L-11 20L0 12L11 20L22 12",
  swords: "M16 0C16 9 9 16 0 16C-9 16 -16 9 -16 0C-16 -9 -9 -16 0 -16C9 -16 16 -9 16 0ZM5 0C5 3 3 5 0 5C-3 5 -5 3 -5 0C-5 -3 -3 -5 0 -5C3 -5 5 -3 5 0ZM-13 11L-36 32M-41 25L-30 37M13 11L36 32M41 25L30 37M12 -12C24 -22 32 -32 34 -46C24 -38 14 -30 4 -17M-12 -12C-24 -22 -32 -32 -34 -46C-24 -38 -14 -30 -4 -17",
  lotus: [-1.1, -.58, 0, .58, 1.1].map(petalPath).join(""),
  diya: "M-34 2C-30 26 -14 30 0 30C14 30 30 26 40 -2C28 6 -20 8 -34 2ZM-24 14C-8 20 10 20 26 12M4 0C-9 -12 -5 -26 5 -38C13 -26 16 -12 4 0Z",
  haldi: "M-36 -2H36C32 20 16 30 0 30C-16 30 -32 20 -36 -2ZM-32 8L-24 16L-16 8L-8 16L0 8L8 16L16 8L24 16L32 8M-28 -3C-18 -22 18 -22 28 -3M0 -18C-12 -26 -10 -38 0 -46C10 -38 12 -26 0 -18Z",
  mehendi: "M6 32C-24 32 -30 4 -12 -12C0 -22 14 -24 20 -40C32 -16 32 32 6 32ZM4 20C-10 18 -12 4 -3 -3C4 -8 10 -9 15 -16C18 2 16 20 4 20Z",
  dhol: "M-32 -20C-12 -30 12 -30 32 -20M-32 20C-12 30 12 30 32 20M-32 -20C-42 -12 -42 12 -32 20C-22 12 -22 -12 -32 -20ZM32 -20C22 -12 22 12 32 20C42 12 42 -12 32 -20ZM-24 -23L-12 26L0 -27L12 26L24 -23",
  safa: "M-34 22C-40 -8 -14 -24 6 -21C32 -18 38 4 32 22C12 12 -14 12 -34 22ZM-34 10C-14 -6 14 -8 34 6M-26 -6C-10 -16 10 -17 25 -10M0 -21C-6 -34 2 -42 8 -50C14 -40 12 -30 6 -21M32 18C44 22 40 34 46 42" 
};
const el = (tag, cls, html, up) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; up?.append(e); return e; }, esc = s => s.replace(/&/g, "&amp;");
function writeCards() {
  const up = $("#cards"); for (const k of CARDS) { const d = k.el = el("section", "card", null, up); d.style.setProperty("--glow", k.glow); d.style.setProperty("--ga", k.ga ?? (k.dark ? .5 : .66)); k.halo = el("div", "halo", null, d);
    if (k.m) { const [n, , dx] = k.m, col = k.dark ? G : T, w = dx ? "" : `<path class="w" d="M-68 4H-142M68 4H142"/>`; k.ms = (dx ? [-1, 1] : [0]).map(f => { const s = el("div", "", `<svg aria-hidden="true" stroke="${col}"><g transform="scale(${f === 1 ? -1 : 1} 1)"><path d="${MOTIFS[n]}"/></g>${w}</svg>`, d).firstChild; s.f = f; return s; }); }
    k.ps = k.lines.map(([s, y, px, f, col], i) => { const p = el("p", f, esc(s).replace(/\s*\{(.*?)\}\s*/, "<small>$1</small>").replace(/  /g, " &nbsp;"), d); p.style.color = col; p.style.setProperty("--d", (k.m ? .12 : 0) + i * (k.gap || .24) + "s"); return p; });
    if (k.said) { const p = el("p", "s", k.said, d); p.style.cssText = "clip-path:inset(50%);font-size:1px"; }
    if (k.acts) { k.act = el("div", "acts", null, d); k.act.style.setProperty("--d", Math.max(1.3, k.lines.length * (k.gap || .24)) + "s"); for (const [label, data] of k.acts.slice(1)) { const a = el("where" in data ? "button" : "a", "pill", label, k.act); Object.assign(a.dataset, data); a.insertAdjacentHTML("afterbegin", `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${"ics" in data ? "M4.5 6.5h15v13h-15ZM4.5 10.5h15M8.5 4v4M15.5 4v4" : "M12 21c-4-5-6.5-8-6.5-11a6.5 6.5 0 0 1 13 0c0 3-2.5 6-6.5 11ZM12 12.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4Z"}"/></svg>`); if (data.map) { a.target = "_blank"; a.rel = "noopener"; } } } }
}
const METRIC = {}; function baseline(f) { if (METRIC[f]) return METRIC[f]; const g = document.createElement("canvas").getContext("2d"); g.font = { g: "200px 'Great Vibes'", s: "600 200px Spectral", i: "italic 600 200px Spectral", d: "200px 'Tiro Devanagari Hindi'" }[f]; const m = g.measureText("A"), a = m.fontBoundingBoxAscent / 200, d = m.fontBoundingBoxDescent / 200; return METRIC[f] = (1 - a - d) / 2 + a; }
let U = 1, V = 1;
function setCards() { for (const k of CARDS) { const ys = k.lines.map(l => l[1]), mid = ys.length ? (Math.min(...ys) - 60 + Math.max(...ys)) / 2 : 0, Y = y => mid * V + (y - mid) * U; k.halo.style.top = Y(k.gy || 470) + "px";
  k.ps.forEach((p, i) => { const [, y, px, f] = k.lines[i]; p.style.fontSize = px * U + "px"; p.style.top = Y(y) - (baseline(f) + .5) * px * U + "px"; }); k.ms?.forEach(s => { s.style.top = Y(k.m[1]) + "px"; s.style.left = s.f * (k.m[2] || 0) * U + "px"; }); if (k.act) k.act.style.top = k.acts[0] ? k.acts[0] * V + "px" : Y(ys.at(-1)) + 24 + "px"; } }

/* ---------- size ---------- a tall phone sees a little less at the sides, never a stretched picture; a computer sees the invitation in the middle */
let quality = 1;
function size() { const h = innerHeight, w0 = innerWidth, w = Math.min(w0, h * 9 / 16), st = $("#stage"); st.style.width = w + "px"; st.style.height = h + "px"; root.classList.toggle("wide", w0 > w + 1); V = h / 1920; U = Math.min(V, w / 966); st.style.setProperty("--u", U + "px"); st.style.setProperty("--v", V + "px"); $("#cards").style.setProperty("--n", U);
  const dpr = Math.min(devicePixelRatio || 1, 3), r = Math.min(V * dpr, 1.15) * quality; fit(Math.max(620, 1920 * w / h), 0, r); setCards(); }
