// Turns the film's finished layers (joined, cleaned, faded) into light WebP pictures for the page.
//   node tools/bake.mjs            all pictures          node tools/bake.mjs room sheet   only these
// Needs Node 22+, Google Chrome and cwebp. Writes docs/img/<name>.webp and docs/js/made/art.js (sizes). Then run: npm run build
import { mkdtempSync, rmSync, writeFileSync, readFileSync, existsSync, statSync } from "node:fs";
import { spawn, execFileSync } from "node:child_process";
import { tmpdir } from "node:os"; import { join } from "node:path"; import { fileURLToPath } from "node:url";
const here = fileURLToPath(new URL("../docs/", import.meta.url)), only = process.argv.slice(2), film = join(here, "../source/film/film.html");
const prof = mkdtempSync(join(tmpdir(), "bake-")), sleep = ms => new Promise(r => setTimeout(r, ms));
const proc = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", "--force-color-profile=srgb", "--allow-file-access-from-files", "--remote-debugging-port=0", "--user-data-dir=" + prof, "--window-size=1080,1920", "about:blank"], { stdio: "ignore" });
let url = ""; for (let i = 0; i < 200 && !url; i++) { try { const p = readFileSync(join(prof, "DevToolsActivePort"), "utf8").split("\n")[0]; url = (await (await fetch(`http://127.0.0.1:${p}/json`)).json()).find(x => x.type === "page").webSocketDebuggerUrl; } catch {} await sleep(200); }
const ws = new WebSocket(url); await new Promise(r => ws.onopen = r); let id = 0; const pend = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); if (pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
const send = (method, params = {}) => new Promise(r => { pend.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const run = async x => { const r = await send("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(x.slice(0, 80) + "\n" + (r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text)); return r.result.result.value; };
await send("Page.enable"); await send("Emulation.setDeviceMetricsOverride", { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: "file://" + film + "?t=0" }); await sleep(1500); await run("window.__ready.then(()=>1)");
// the parrot's painted parts are private to its file, so read that file again with the door open
const parrot = readFileSync(join(here, "../source/film/parrot.js"), "utf8").replace("const SUWA = (", "window.SUWAX = (").replace("_:{", "_:{rollArt,feetArt,");
await run(parrot + ";1");
await run(`(() => {
  const put = (w, h, f) => { const c = newCanvas(w, h), g = c.getContext("2d"); g.imageSmoothingQuality = "high"; f(g); return c; };
  const banner2 = () => { const m = 90, c = put(banner.width + 2 * m, banner.height + 2 * m, g => { g.translate(c0 + m, m); g.shadowColor = "rgba(20,8,0,.5)"; g.shadowBlur = 48; g.shadowOffsetY = 28; g.drawImage(banner, -c0, 0); g.shadowColor = "transparent";
      const L = (s, y, px, f, col) => write(s, 0, y, FONT[f](px), col, 1, 0, {}, g, 1);
      L("Shubh Vivah", 694, 138, "g", TITLE); L("Sunday, 31 January 2027", 800, 60, "s", INK); L("8:00 PM onwards", 874, 60, "s", INK); g.globalAlpha = .55; g.fillStyle = TITLE; g.fillRect(-90, 912, 180, 2.5); g.globalAlpha = 1;
      L("Starland Gold, 2nd Floor", 992, 62, "s", INK); L("GT Karnal Road, Ashok Vihar", 1064, 52, "i", INK); L("Delhi – 110033", 1130, 52, "i", INK); }); return c; }, c0 = banner.width / 2;
  const half = (im, a) => put(Math.ceil(im.width / 2), im.height, g => g.drawImage(im, a * Math.ceil(im.width / 2), 0, Math.ceil(im.width / 2), im.height, 0, 0, Math.ceil(im.width / 2), im.height));
  const strung = im => put(im.width, im.height, g => { g.drawImage(im, 0, 0); for (const x of [2089, 2434]) g.drawImage(IMG.string, x, 160, 347.5, 75); });
  const P = SUWAX._;
  window.BAKE = {
    hills: [() => put(1530, 3240, g => { g.drawImage(IMG.Aup, 0, 0); g.drawImage(IMG.A, 0, 520); })],
    hillsR: [() => put(1000, 3240, g => { g.drawImage(IMG.Aupr, 0, 0); g.drawImage(IMG.Ar, 0, 520); }), .5],
    street: [() => put(1386, 1408, g => { g.drawImage(IMG.Bup, 0, 0, 1386, 128, 0, 0, 1386, 128); g.drawImage(IMG.B, 0, 128); })],
    door: [() => IMG.door], plate: [() => IMG.plate],
    room: [() => put(3332, 2019, g => { const X = 346, Y = 320; g.drawImage(IMG.Cup, X, 0); g.drawImage(IMG.Cup2, X + 1640, Y - 210); g.drawImage(IMG.Cdn, X, Y + 1279); g.drawImage(IMG.C, X, Y); g.drawImage(IMG.Cupl, 0, 0); g.drawImage(IMG.Cdnl, 0, Y + 1279); g.drawImage(IMG.Cl, 0, Y); })],
    wall: [() => IMG.wall, 2 / 3], arch: [() => put(2618, 1722, g => { g.drawImage(IMG.M2up, Math.round(500 * 2618 / 2276), 0); g.drawImage(IMG.M2, 0, 250); })],
    court: [() => put(2986, 1490, g => { g.drawImage(IMG.Dup, 0, 0); g.drawImage(IMG.D, 0, 210); })], porch: [() => IMG.E],
    roof: [() => put(2986, 1490, g => { g.drawImage(IMG.Fup, 0, 0); g.drawImage(IMG.F, 0, 210); })], roofN: [() => IMG.Nup],
    join: [() => IMG.join], edgeA: [() => half(IMG.edge, 0)], edgeB: [() => half(IMG.edge, 1)], garA: [() => half(IMG.gar, 0)], garB: [() => half(IMG.gar, 1)],
    ...Object.fromEntries([0, 1, 2, 3, 4, 5].map(i => ["sky" + i, [() => IMG["sky" + i], .42]])), skyRoof: [() => IMG.skyRoof, .42],
    lane: [() => strung(IMG.G)], laneDay: [() => strung(IMG.Gday)], gate: [() => IMG.gate],
    mandap: [() => IMG.H], hillsN: [() => IMG.I], easel1: [() => IMG.easel1], easel2: [() => IMG.easel2], banner: [banner2, .8], sheet: [() => { if (!sheet) buildSheet(); return sheet; }], toran: [() => IMG.toran, .5],
    sun0: [() => SUNS[0]], sun1: [() => SUNS[1]], moon: [() => paintMoon()], dove0: [() => paintDove(0), .5], dove1: [() => paintDove(1), .5],
    ...Object.fromEntries(["D_people", "E_left", "E_mid", "F_dance", "F_music", "N_dance", "N_music", "H_people", "kite1", "kite2", "kite3", "kite4", "kite5"].map(k => [k, [() => IMG[k]]])),
    ...Object.fromEntries(["K3", "K4_1", "K4_2", "K4_3", "K5_1", "K5_2", "K5_3", "K5_4", "K6_1", "K6_2", "K6_3", "K6_4", "K6_5", "K6_6"].map(k => [k, [() => CUT[k], .86]])),
    su_body: [() => P.bodyArt(), .6], su_over: [() => P.wingArt(true), .6], su_under: [() => P.wingArt(false), .6], su_roll: [() => P.rollArt()], su_feet: [() => P.feetArt()], su_sit: [() => P.parrot({ scroll: false }), .7], su_shut: [() => P.parrot({ scroll: false, shut: true }), .7] };
  window.bakeOne = k => { const [f, s = 1] = BAKE[k], im = f(), w = Math.round(im.width * s), h = Math.round(im.height * s); let c = im; if (s !== 1 || !c.toDataURL) c = put(w, h, g => g.drawImage(im, 0, 0, w, h)); return { w0: im.width, h0: im.height, w, h, d: c.toDataURL("image/png").split(",")[1] }; };
})()`);
const list = JSON.parse(await run("JSON.stringify(Object.keys(BAKE))")), sizes = existsSync(join(here, "js/made/art.js")) ? JSON.parse(readFileSync(join(here, "js/made/art.js"), "utf8").match(/\{.*\}/s)[0]) : {}; let total = 0;
for (const k of list) { if (only.length && !only.includes(k)) continue; const r = await run(`bakeOne("${k}")`), png = join(prof, k + ".png"), out = join(here, "img", k + ".webp"); writeFileSync(png, Buffer.from(r.d, "base64"));
  execFileSync("cwebp", ["-quiet", "-q", /^sky/.test(k) ? "84" : /^(su_|plate|banner)/.test(k) ? "90" : "80", "-alpha_q", "90", "-m", "6", "-sharp_yuv", png, "-o", out]); const n = statSync(out).size; total += n; sizes[k] = [r.w0, r.h0, r.w, r.h]; console.log(k.padEnd(9), r.w + "x" + r.h, (n / 1024 | 0) + " KB"); }
writeFileSync(join(here, "js/made/art.js"), "// size in the film's own pixels, then in the file (made by tools/bake.mjs)\nconst ART = " + JSON.stringify(sizes) + ";\n"); console.log("total", (total / 1048576).toFixed(1), "MB");
ws.close(); proc.kill(); await sleep(800); try { rmSync(prof, { recursive: true, force: true }); } catch {} process.exit(0);
