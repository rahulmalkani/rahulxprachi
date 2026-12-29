/* Runs the page: every frame, the buttons and the music, and the start. */
/* ---------- every frame ---------- */
const PATIENCE = 4;   // seconds a guest waits for sharp pictures before the softer previews are shown instead; the sharp ones take their place as they arrive
let prev = 0, slow = 0, frames = 0, held = 0, lenient = false; const pointer = { x: 0, y: 0, X: 0, Y: 0 };
addEventListener("pointermove", e => { if (e.pointerType === "mouse") { pointer.X = e.clientX / innerWidth * 2 - 1; pointer.Y = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
function step(dt, now) {
  // wait, like a video buffering, until the whole way to the next stop is sharp: downloaded, and the pictures about to come into view already on the graphics card.
  // A picture still missing after PATIENCE is shown from its preview rather than keeping the guest waiting for ever. Without even a preview, nothing is drawn: the camera always waits.
  const span = Math.abs(M.want - M.t), got = n => sharp(n) || blobs.has(n), floor = !have(M.t, .9 + Math.abs(M.v) * .5);
  if (span < .004) { held = 0; lenient = false; } const soft = open && span >= .004 && !lenient && !(have(Math.min(M.t, M.want), span + .3, got) && have(M.want < M.t ? M.t - 1.2 : M.t, Math.min(1.2, span + .3), sharp));
  if (soft) { held += dt; if (held > PATIENCE) lenient = true; } const blocked = floor || soft; let vd = clamp((M.want - M.t) * 2.6, -M.pace, M.pace); if (blocked && open) vd = 0; root.classList.toggle("waiting", blocked && open);
  M.v += (vd - M.v) * (1 - Math.exp(-dt * (blocked ? 14 : 5))); if (Math.abs(M.want - M.t) < .004 && Math.abs(M.v) < .02) { M.t = M.want; M.v = 0; } else M.t = clamp(M.t + M.v * dt, 0, END);
  LV.dt = dt; LV.L += dt; LV.v = M.v; LV.go += (clamp(Math.abs(M.v) / .9) - LV.go) * (1 - Math.exp(-dt * 4)); LV.beat += TAU * 4.5 * dt; LV.rev += ((M.v < -.2 ? 1 : 0) - LV.rev) * (1 - Math.exp(-dt * 7)); if (LV.rev < .002) LV.rev = 0;
  LV.banner = M.t > T3 - 1.1 ? Math.max(0, LV.banner) + dt : M.t < T3 - 1.6 ? -1 : LV.banner; LV.home = M.t > 115.5 ? Math.max(0, LV.home) + dt : M.t < 113.5 ? -1 : LV.home;
  pointer.x += (pointer.X - pointer.x) * (1 - Math.exp(-dt * 3)); pointer.y += (pointer.Y - pointer.y) * (1 - Math.exp(-dt * 3)); const near = Math.min(...STOPS.map(s => Math.abs(s - M.t))), rest = QUIET ? 0 : 1 - smooth(clamp(near / 2.4)); SWAY.x = rest * (Math.sin(LV.L * .42) * 24 + pointer.x * 30); SWAY.y = rest * (Math.sin(LV.L * .31 + 1) * 7 + pointer.y * 8);
}
// what is behind the story marks at the top, second by second along the journey (measured on the pictures, at the top of a plain phone and of a phone with a notch):
// m = maroon marks read well, c = cream marks read well, s = neither does (a red Aepan border, a busy roof line): cream marks on a soft dark shade
const TOP = "mmmmmmmmmmmmmmmmmmssssmmmmmmmmmmmmmmmmmmmmmmmmmmmmmssssssssssmssmmmmmmmmscccccsmmmmmmssccccccccccccccccccccccccccccccccccc"; let told = "";
// one line for each scene. By hand it fills on the way there. While playing it fills on the way and goes on filling while the words are read, so it shows when the next scene comes
const line = STOPS.map(() => 0); let share = 0, ringed = "";
function way(dt) { let i = STOPS.findIndex(s => M.t < s - .12); if (i < 0) i = STOPS.length; const a = i ? STOPS[i - 1] : 0, f = i < STOPS.length && !(resting() && M.stop === i - 1) ? clamp((M.t - a) / (STOPS[i] - a)) : 0, ease = 1 - Math.exp(-dt * 9), bars = $("#way").children; share += ((playing ? .55 : 0) - share) * ease;
  STOPS.forEach((_, k) => { let to = k < i ? 1 : k === i ? f : 0; if (k === M.stop) to = to * (1 - share) + share * clamp(read / READ[k]); const v = Math.abs(to - line[k]) < .002 ? to : line[k] + (to - line[k]) * ease; if (v !== line[k]) bars[k].style.setProperty("--f", (line[k] = v).toFixed(4)); });
  const r = line[M.stop].toFixed(3); if (r !== ringed) playBtn.style.setProperty("--r", ringed = r);   // the ring of the seal: this scene
  const k = TOP[clamp(Math.round(M.t), 0, TOP.length - 1)]; if (k !== told) { told = k; $("#way").classList.toggle("night", k !== "m"); $("#way").classList.toggle("scrim", k === "s"); } }
function words(now) { CARDS.forEach((k, i) => { const on = open && !jumping && now - openedAt > 650 && M.t >= k.from && M.t < (i === CARDS.length - 1 ? 1e9 : k.at + 1.15) ; if (on !== k.shown) { k.shown = on; k.el.classList.toggle("on", on); k.el.setAttribute("aria-hidden", !on); } });
  const rest = open && resting(), last = M.stop === STOPS.length - 1;
  const mode = playing ? "pause" : rest && last ? "again" : "play"; if (playBtn.dataset.mode !== mode) { playBtn.dataset.mode = mode; playBtn.setAttribute("aria-label", { play: "Play", pause: "Pause", again: "Watch again" }[mode]); awake(mode === "pause"); } }
/* ---------- playing ---------- like the film: the camera never quite stands still. At each stop it slows to a drift while the words are read (the time runs from when they appear, not from when the camera arrives), then goes on. Taps and swipes still skip either way. */
const READ = CARDS.map(k => clamp(1.6 + [...k.lines.map(l => l[0]), k.said ? "x".repeat(100) : ""].join(" ").length * .045, 3.6, 7)), DRIFT = QUIET ? 0 : .25, FAR = .9;   // seconds to read each stop; how fast and how far the camera drifts there (the words stay up to 1.15 past a stop)
let playing = false, read = 0, readAt = -1;
function autoplay(dt) { if (M.stop !== readAt) { readAt = M.stop; read = 0; } if (!playing || !open || jumping || sheet()) return; const at = STOPS[M.stop]; if (M.stop === STOPS.length - 1) { if (resting()) playing = false; return; }
  if (CARDS[M.stop].shown) read += dt; if (Math.abs(M.t - at) < .35 || M.want > at) M.want = Math.max(M.want, Math.min(at + FAR, M.want + DRIFT * dt)); if (read > READ[M.stop] && M.t > at - .2 && M.t < at + FAR + .2) goStop(M.stop + 1); }
let screenLock = null; async function awake(on) { try { if (!on) { screenLock?.release(); screenLock = null; } else if (!screenLock) { screenLock = await navigator.wakeLock.request("screen"); screenLock.addEventListener("release", () => { screenLock = null; }); if (!playing) awake(false); } } catch {} }   // nobody touches the screen while it plays: keep the phone from going dark
function frame(now) { requestAnimationFrame(frame); const dt = Math.min(.05, (now - prev) / 1000 || .016), real = now - prev; prev = now; if (gl.isContextLost()) return; supply(); step(dt, now); autoplay(dt); words(now); way(dt); if (!root.classList.contains("ready") && !have(0, 1)) return; draw(M.t);
  // a phone that cannot keep up gets a slightly smaller picture rather than a jerky one
  if (open && ++frames > 90 && real < 200) { slow += ((real > 38 ? 1 : 0) - slow) * .02; if (slow > .5 && quality > .55) { quality *= .82; slow = 0; frames = 0; if (quality < .8) bicubic = 0; size(); } } }

/* ---------- buttons ---------- */
const song = $("#song"), music = $("#music"); const memo = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } }; let wantsMusic = memo.get("music") !== "off", fade = 0, loud = 0;
function play(on) { clearInterval(fade); music.setAttribute("aria-pressed", on); if (on) { song.volume = loud; song.play().catch(() => music.setAttribute("aria-pressed", false)); } fade = setInterval(() => { loud = clamp(loud + (on ? .05 : -.1)); song.volume = loud; if (loud === (on ? 1 : 0)) { clearInterval(fade); if (!on) song.pause(); } }, 60); }
music.onclick = () => { wantsMusic = music.getAttribute("aria-pressed") !== "true"; memo.set("music", wantsMusic ? "on" : "off"); play(wantsMusic); }; document.addEventListener("visibilitychange", () => { if (!open) return; if (document.hidden) return song.pause(); if (wantsMusic) song.play().catch(() => {}); if (playing) awake(true); });
$("#open").onclick = () => { open = true; openedAt = performance.now(); root.classList.add("opened"); goStop(0); playing = !QUIET;   /* it plays by itself from here, unless the phone asks for less movement */ if (wantsMusic) play(true); };
const playBtn = $("#play");
playBtn.onclick = () => { const m = playBtn.dataset.mode; playing = m !== "pause"; if (m === "again") jump(0); else if (playing && resting()) goStop(M.stop + 1); };
const where = $("#where"); where.onclick = e => { if (e.target === where || e.target.closest(".x, a")) where.close(); };   // at the end: directions to our home, or to the venue?
const list = $("#list"); $("#more").onclick = () => list.showModal(); list.onclick = e => { const b = e.target.closest("[data-go]"); if (e.target === list || e.target.closest(".x") || b) list.close(); if (b && open) { playing = false; jump(+b.dataset.go); }   /* someone who picked an event wants to stay there */ };
function links() { for (const b of document.querySelectorAll("[data-where]")) b.onclick = () => where.showModal(); for (const a of document.querySelectorAll("[data-map]")) a.href = MAPS[a.dataset.map];
  for (const a of document.querySelectorAll("[data-ics]")) { if (window.BUNDLE) a.href = URL.createObjectURL(new Blob([calendar()], { type: "text/calendar" })); else { a.href = "wedding.ics"; continue; } a.download = "Rahul-Prachi-wedding.ics"; } }

/* ---------- start ---------- */
window.READY = (async () => {
  writeCards(); links(); $("#way").innerHTML = "<i></i>".repeat(STOPS.length); if (!startGL()) { root.classList.add("plain"); return false; }
  const parrot = until2(() => have(0, 7)).then(() => Promise.all(SUART.map(async n => [n, await decode(await getBlob("su_" + n))]))).then(a => SUWA.ready(Object.fromEntries(a))); parrot.catch(() => {}); supply();
  // the opening: the Aepan is drawn over about 4.5 s (2 s for a guest who has been here before) while the sharp pictures for the first two stops arrive (about 2.5 MB).
  // On a slow connection it is drawn more slowly, but nobody waits longer than about 6 s for sharpness: then the previews are enough. The rest keeps coming behind it, ahead of the camera.
  const first = STOPS[1] + .3, parts = ORDER.filter(n => NEED[n][0] < first), weight = n => ART[n] ? ART[n][2] * ART[n][3] : 1e5, all = parts.reduce((a, n) => a + weight(n), 0), got = n => sharp(n) || blobs.has(n);
  const enough = 6000, done = () => lettered && (have(0, first, got) && have(0, STOPS[0] + .3, sharp) || performance.now() > enough && have(0, STOPS[0] + 1)), drawn = aepan($("#aepan")), takes = QUIET ? 1200 : memo.get("seen") ? 2000 : 4500; let shown = 0, then = performance.now();
  const drawing = new Promise(ok => { const tick = now => { const real = parts.reduce((a, n) => a + weight(n) * (got(n) ? 1 : TX.has(n) ? .08 : 0), 0) / all; shown = Math.max(shown, Math.min(done() ? 1 : Math.min(Math.max(real, now / enough), .92), shown + (now - then) / takes)); then = now; drawn(shown);
    if (shown >= 1) ok(); else requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  await Promise.all(["100px 'Great Vibes'", "600 40px Spectral", "italic 600 40px Spectral"].map(f => document.fonts.load(f))).catch(() => {}); await document.fonts.load("40px 'Tiro Devanagari Hindi'", "श्री").catch(() => {}); lettered = true; root.classList.add("lettered"); size();
  const named = wait(memo.get("seen") ? 2200 : 2600).then(() => { root.classList.add("named"); return wait(QUIET ? 0 : 1700); });   // however quick the connection, the line about the Aepan is shown long enough to read, and the names are written before the button comes
  let w = innerWidth, later; addEventListener("resize", () => { clearTimeout(later); const go = () => { w = innerWidth; size(); }; if (innerWidth !== w) go(); else later = setTimeout(go, 220); });
  glCv.addEventListener("webglcontextlost", e => e.preventDefault()); glCv.addEventListener("webglcontextrestored", () => { startGL(); size(); });
  requestAnimationFrame(frame); await drawing;
  root.classList.add("drawn"); memo.set("seen", 1); await Promise.all([named, wait(QUIET ? 0 : 200)]);
  settled = setInterval(settleIn, 1500); root.classList.add("ready"); $("#open").disabled = false; return true; })();

/* ---------- the Aepan ---------- white rice-paste lines on geru, the way a Kumaoni home is made ready for guests, drawn from the border inwards. Returns a function that draws it up to a fraction (0 to 1). */
function aepan(host, small) {
  const P = (r, a) => `${(r * Math.sin(a)).toFixed(2)} ${(-r * Math.cos(a)).toFixed(2)}`, ring = (n, f, o = 0) => Array.from({ length: n }, (_, i) => f(o + i * TAU / n, TAU / n)), O = r => `M0 ${-r}A${r} ${r} 0 1 1 0 ${r}A${r} ${r} 0 1 1 0 ${-r}`;
  const petal = (a, r0, r1, w) => `M${P(r0, a)}Q${P(r0 + (r1 - r0) * .55, a - w)} ${P(r1, a)}Q${P(r0 + (r1 - r0) * .55, a + w)} ${P(r0, a)}`, dot = (r, a) => `M${P(r, a)}h0`;
  const vine = Array.from({ length: 193 }, (_, i) => { const a = i * TAU / 192; return (i ? "L" : "M") + P(65 + 3.2 * Math.sin(a * 16), a); }).join("");
  const star = [0, TAU / 8].map(o => ring(4, a => `${P(19, a)}`, o)).map(v => `M${v.join("L")}Z`);
  // [share of the drawing, "line" or "dot", the pieces]: border, dotted band, waves, the bel creeper with its leaves, lotus, dots, the chowki star, the flower and its bindu
  const G = small ? [[.4, "line", [O(40)]], [.4, "line", ring(8, a => petal(a, 9, 34, .5))], [.2, "line", [O(10)]]] : [
    [.07, "line", [O(97), O(91)]], [.07, "dot", ring(72, a => dot(94, a))], [.13, "line", [O(84), ...ring(32, (a, s) => `M${P(84, a)}Q${P(74, a + s / 2)} ${P(84, a + s)}`)]],
    [.16, "line", [vine, ...ring(16, (a, s) => petal(a + s / 64 * 16, 68, 76, .07)), ...ring(16, (a, s) => petal(a + s / 2 + s / 64 * 16, 62, 54.5, .07))]], [.03, "line", [O(52)]],
    [.16, "line", ring(8, a => petal(a, 22, 49, .34))], [.05, "line", ring(8, a => `M${P(27, a)}L${P(43, a)}`)], [.1, "line", ring(8, (a, s) => petal(a + s / 2, 23, 39, .3))], [.03, "dot", ring(8, (a, s) => dot(45, a + s / 2))],
    [.12, "line", [O(21), ...star, O(9.5)]], [.08, "line", ring(8, a => petal(a, 2.6, 8.4, .6))]];
  const id = small ? "geruS" : "geru";
  host.innerHTML = `<svg class="aepan" viewBox="-100 -100 200 200"><defs><radialGradient id="${id}"><stop offset="0" stop-color="#c6643f"/><stop offset=".72" stop-color="#b04a32"/><stop offset="1" stop-color="#9a3a2a"/></radialGradient></defs><g class="disk"><circle r="100" fill="url(#${id})"/><circle r="100" fill="none" stroke="#cfa868" stroke-width="1.4" opacity=".75"/></g>`
    + G.map(([, k, g], i) => `<g${k === "dot" ? ' class="dots"' : i === G.length - 1 && !small ? ' class="fine"' : ""}>${g.map(d => `<path d="${d}"/>`).join("")}</g>`).join("") + `<circle class="c" r="${small ? 4 : 2.2}"/></svg>`;
  if (small) return () => {};
  const gs = [...host.querySelectorAll("svg > g:not(.disk)")].map((g, i) => [...g.children].map(e => { const L = G[i][1] === "line" ? e.getTotalLength() + 1 : 0; if (L) e.style.strokeDasharray = `${L} ${L}`; e.style.opacity = 0; return { e, L, u: 0 }; })), bindu = host.querySelector(".c"); bindu.style.opacity = 0; let last = -1;
  return p => { if (p === last) return; last = p; let a = 0; gs.forEach((g, i) => { const f = clamp((p - a) / G[i][0]) * g.length; a += G[i][0]; g.forEach((x, j) => { const u = clamp(f - j); if (u === x.u) return; if (!x.u !== !u) x.e.style.opacity = u ? 1 : 0; x.u = u; if (x.L) x.e.style.strokeDashoffset = x.L * (1 - u); }); }); bindu.style.opacity = clamp((p - .97) / .03); };
}
aepan($("#spin"), true);
