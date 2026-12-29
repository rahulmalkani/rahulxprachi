/* Runs the page: every frame, the buttons and the music, and the start. */
/* ---------- every frame ---------- */
let prev = 0, slow = 0, frames = 0, hintAt = 0; const bg = $("#bg").getContext("2d"), pointer = { x: 0, y: 0, X: 0, Y: 0 };
addEventListener("pointermove", e => { if (e.pointerType === "mouse") { pointer.X = e.clientX / innerWidth * 2 - 1; pointer.Y = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
function step(dt, now) {
  const blocked = !have(M.t, .9 + Math.abs(M.v) * .5); let vd = clamp((M.want - M.t) * 2.6, -M.pace, M.pace); if (blocked && open) vd = 0; root.classList.toggle("waiting", blocked && open);
  M.v += (vd - M.v) * (1 - Math.exp(-dt * (blocked ? 14 : 5))); if (Math.abs(M.want - M.t) < .004 && Math.abs(M.v) < .02) { M.t = M.want; M.v = 0; } else M.t = clamp(M.t + M.v * dt, 0, END);
  LV.dt = dt; LV.L += dt; LV.v = M.v; LV.go += (clamp(Math.abs(M.v) / .9) - LV.go) * (1 - Math.exp(-dt * 4)); LV.beat += TAU * 4.5 * dt; LV.rev += ((M.v < -.2 ? 1 : 0) - LV.rev) * (1 - Math.exp(-dt * 7)); if (LV.rev < .002) LV.rev = 0;
  LV.banner = M.t > T3 - 1.1 ? Math.max(0, LV.banner) + dt : M.t < T3 - 1.6 ? -1 : LV.banner; LV.home = M.t > 115.5 ? Math.max(0, LV.home) + dt : M.t < 113.5 ? -1 : LV.home;
  pointer.x += (pointer.X - pointer.x) * (1 - Math.exp(-dt * 3)); pointer.y += (pointer.Y - pointer.y) * (1 - Math.exp(-dt * 3)); const near = Math.min(...STOPS.map(s => Math.abs(s - M.t))), rest = QUIET ? 0 : 1 - smooth(clamp(near / 2.4)); SWAY.x = rest * (Math.sin(LV.L * .42) * 24 + pointer.x * 30); SWAY.y = rest * (Math.sin(LV.L * .31 + 1) * 7 + pointer.y * 8);
}
let told = "";
function way() { let i = STOPS.findIndex(s => M.t < s - .12); if (i < 0) i = STOPS.length; const a = i ? STOPS[i - 1] : 0, f = i < STOPS.length ? clamp((M.t - a) / (STOPS[i] - a)) : 0, s = i + " " + f.toFixed(2); if (s === told) return; told = s; [...$("#way").children].forEach((e, k) => e.style.setProperty("--f", k < i ? 1 : k === i ? f.toFixed(3) : 0)); $("#way").classList.toggle("night", M.t > 82); }
function words(now) { CARDS.forEach((k, i) => { const on = open && !jumping && now - openedAt > 650 && M.t >= k.from && M.t < (i === CARDS.length - 1 ? 1e9 : k.at + 1.15) ; if (on !== k.shown) { k.shown = on; k.el.classList.toggle("on", on); k.el.setAttribute("aria-hidden", !on); } });
  const rest = open && resting(), last = M.stop === STOPS.length - 1; $("#next").classList.toggle("on", rest && !last); $("#next").classList.toggle("call", rest && M.stop < 2 && now - hintAt > 2600); $("#next").tabIndex = open && !last ? 0 : -1; if (!rest) hintAt = now; }
function frame(now) { requestAnimationFrame(frame); const dt = Math.min(.05, (now - prev) / 1000 || .016), real = now - prev; prev = now; if (gl.isContextLost()) return; supply(); step(dt, now); words(now); way(); if (!root.classList.contains("ready") && !have(0, 1)) return; draw(M.t); if (frames % 3 === 0 && root.classList.contains("wide")) bg.drawImage(glCv, 0, 0, 27, 48);
  // a phone that cannot keep up gets a slightly smaller picture rather than a jerky one
  if (open && ++frames > 90 && real < 200) { slow += ((real > 38 ? 1 : 0) - slow) * .02; if (slow > .5 && quality > .55) { quality *= .82; slow = 0; frames = 0; if (quality < .8) bicubic = 0; size(); } } }

/* ---------- buttons ---------- */
const song = $("#song"), music = $("#music"); const memo = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } }; let wantsMusic = memo.get("music") !== "off", fade = 0, loud = 0;
function play(on) { clearInterval(fade); music.setAttribute("aria-pressed", on); if (on) { song.volume = loud; song.play().catch(() => music.setAttribute("aria-pressed", false)); } fade = setInterval(() => { loud = clamp(loud + (on ? .05 : -.1)); song.volume = loud; if (loud === (on ? 1 : 0)) { clearInterval(fade); if (!on) song.pause(); } }, 60); }
music.onclick = () => { wantsMusic = music.getAttribute("aria-pressed") !== "true"; memo.set("music", wantsMusic ? "on" : "off"); play(wantsMusic); }; document.addEventListener("visibilitychange", () => { if (!open) return; if (document.hidden) song.pause(); else if (wantsMusic) song.play().catch(() => {}); });
$("#open").onclick = () => { open = true; openedAt = performance.now(); root.classList.add("opened"); goStop(0); if (wantsMusic) play(true); };
$("#next").onclick = () => move(1); const list = $("#list"); $("#more").onclick = () => list.showModal(); list.onclick = e => { const b = e.target.closest("[data-go]"); if (e.target === list || e.target.closest(".x") || b) list.close(); if (b && open) jump(+b.dataset.go); };
function links() { for (const a of document.querySelectorAll("[data-map]")) a.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(MAPS[a.dataset.map]);
  for (const a of document.querySelectorAll("[data-ics]")) { if (window.BUNDLE) a.href = URL.createObjectURL(new Blob([calendar()], { type: "text/calendar" })); else a.href = "wedding.ics"; a.download = "Rahul-Prachi-wedding.ics"; } }

/* ---------- start ---------- */
window.READY = (async () => {
  writeCards(); links(); $("#way").innerHTML = "<i></i>".repeat(STOPS.length); if (!startGL()) { root.classList.add("plain"); return false; }
  const parrot = until2(() => have(0, 7)).then(() => Promise.all(SUART.map(async n => [n, await decode(await getBlob("su_" + n))]))).then(a => SUWA.ready(Object.fromEntries(a))); parrot.catch(() => {}); supply();
  await Promise.all(["100px 'Great Vibes'", "600 40px Spectral", "italic 600 40px Spectral"].map(f => document.fonts.load(f))).catch(() => {}); await document.fonts.load("40px 'Tiro Devanagari Hindi'", "श्री").catch(() => {}); lettered = true; size();
  let w = innerWidth, later; addEventListener("resize", () => { clearTimeout(later); const go = () => { w = innerWidth; size(); }; if (innerWidth !== w) go(); else later = setTimeout(go, 220); });
  glCv.addEventListener("webglcontextlost", e => e.preventDefault()); glCv.addEventListener("webglcontextrestored", () => { startGL(); size(); });
  requestAnimationFrame(frame); const first = ORDER.filter(n => NEED[n][0] < 7), btn = $("#open"); await until2(() => { btn.style.setProperty("--p", first.filter(n => TX.has(n)).length / first.length); return have(0, 7); }); const t0 = performance.now(); if (t0 < 2500 /* a quick connection: sharp from the start */) await until2(() => have(0, 7, sharp) || performance.now() - t0 > 1200); settled = setInterval(settleIn, 1500); root.classList.add("ready"); btn.disabled = false; return true; })();
