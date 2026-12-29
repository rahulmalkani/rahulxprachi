// Renders a page's render(t) frame by frame through Chrome DevTools. Needs Node 22+ and Google Chrome.
//   frames: node tools/render.mjs frames <outDir> <fps> <seconds> [startFrame] [endFrame]
//   stills: node tools/render.mjs stills <outDir> <t1> <t2> ...
// PAGE=other.html picks a different page next to index.html.
import { mkdtempSync, rmSync, writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const [mode, outDir, ...rest] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const CH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const page = fileURLToPath(new URL("../" + (process.env.PAGE || "index.html"), import.meta.url));
// Chrome picks its own free port and writes it in its profile, so two renders can never end up driving the same browser
const prof = mkdtempSync(join(tmpdir(), "chr-"));
const proc = spawn(CH, ["--headless=new", "--hide-scrollbars", "--force-color-profile=srgb", "--allow-file-access-from-files", "--remote-debugging-port=0",
  "--user-data-dir=" + prof, "--window-size=1080,1920", "about:blank"], { stdio: "ignore" });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let wsUrl = "";
for (let i = 0; i < 250 && !wsUrl; i++) { try { const port = readFileSync(join(prof, "DevToolsActivePort"), "utf8").split("\n")[0]; const r = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); const t = r.find(x => x.type === "page"); if (t) wsUrl = t.webSocketDebuggerUrl; } catch {} await sleep(200); }
if (!wsUrl) { console.log("EXC Chrome did not start"); proc.kill(); process.exit(1); }
const ws = new WebSocket(wsUrl); await new Promise(r => ws.onopen = r);
let done = false; ws.onclose = () => { if (!done) { console.log("EXC lost the browser"); proc.kill(); process.exit(1); } };
let id = 0; const pend = new Map(); const logs = [];
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
  else if (m.method === "Runtime.exceptionThrown") logs.push("EXC " + JSON.stringify(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text));
  else if (m.method === "Runtime.consoleAPICalled") logs.push("LOG " + m.params.args.map(a => a.value ?? a.description).join(" ")); };
const send = (method, params = {}) => new Promise(res => { const i = ++id; pend.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: "file://" + page + "?t=0" });
await sleep(1500);
const rdy = await send("Runtime.evaluate", { expression: "window.__ready.then(()=>'ok')", awaitPromise: true });
if (rdy.result?.result?.value !== "ok") console.log("not ready", JSON.stringify(rdy).slice(0, 400));
if (process.env.PRE) await send("Runtime.evaluate", { expression: process.env.PRE });   // e.g. PRE="CARDS.length=0" for frames without lettering
if (process.env.BLUR) await send("Runtime.evaluate", { expression: `BLUR = [${process.env.BLUR}]` });
if (mode === "info") { const r = await send("Runtime.evaluate", { expression: "JSON.stringify(INFO())" }); console.log(r.result.result.value ?? JSON.stringify(r.result)); }
let lastSize = 0;
const shot = async (t, file, fmt = "jpeg") => {
  const e = (await send("Runtime.evaluate", { expression: `render(${t})` })).result?.exceptionDetails; if (e) logs.push(`EXC at ${t} s: ` + (e.exception?.description ?? e.text));
  // under load Chrome now and then hands back a blank page: a sudden drop in size means take it again
  let r; for (let k = 0; k < 6; k++) { r = await send("Page.captureScreenshot", { format: fmt, quality: +(process.env.JQ || 95) }); const n = r.result?.data?.length ?? 0; if (n > 60000 && n > lastSize * .6) break; if (k === 5) break; await sleep(60 * (k + 1)); }
  lastSize = r.result.data.length;
  writeFileSync(file, Buffer.from(r.result.data, "base64"));
};
if (mode === "info") {} else if (mode === "stills") { for (const t of rest) await shot(+t, `${outDir}/still-${String(t).replace(".", "_")}.jpg`); }
else {
  const [fps, secs, startS, endS] = rest.map(Number);
  const n = Math.min(Math.round(secs * fps), endS || 1e9);
  for (let f = startS || 0; f < n; f++) { await shot(f / fps, `${outDir}/f${String(f).padStart(5, "0")}.jpg`); if (f % 60 === 0) console.log("frame", f, "/", n); }
}
if (logs.length) console.log(logs.slice(0, 20).join("\n"));
done = true; ws.close(); proc.kill(); await Promise.race([new Promise(r => proc.once("exit", r)), sleep(3000)]); try { rmSync(prof, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}   // its own temporary profile
