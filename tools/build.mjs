// npm run build : run after any change in docs/ or tools/sw.js. Makes
//   docs/img/small/*.webp   tiny previews (a fifth of the size) shown until the real picture has arrived     (needs cwebp and dwebp, only when a picture changed)
//   docs/js/made/files.js   a fingerprint of every picture, and the ?v=... in index.html, so phones keep files but never old ones
//   docs/sw.js              what keeps the page on the guest's phone (from tools/sw.js)
//   docs/wedding.ics        the calendar file (from js/content.js)
//   the link picture's full address in index.html, from "homepage" in package.json
//   dist/invitation.html    the whole page in one file that opens with a double click (not in git)
import { readFileSync as rd, writeFileSync, readdirSync, statSync, existsSync, mkdirSync, rmSync } from "node:fs"; import { createHash } from "node:crypto"; import { execFileSync } from "node:child_process"; import { tmpdir } from "node:os"; import { join } from "node:path"; import { fileURLToPath } from "node:url";
const home = JSON.parse(rd(new URL("../package.json", import.meta.url), "utf8")).homepage || ""; process.chdir(fileURLToPath(new URL("../docs/", import.meta.url)));
const b64 = f => rd(f).toString("base64"), t = f => rd(f, "utf8"), text = /\.(js|css|html)$/, mark = f => createHash("sha1").update(text.test(f) ? t(f).replace(/\r\n/g, "\n") : rd(f)).digest("hex").slice(0, 8), save = (f, s) => { if (!existsSync(f) || t(f) !== s) writeFileSync(f, s); };

// previews and fingerprints
const pics = readdirSync("img").filter(f => f.endsWith(".webp")).map(f => f.slice(0, -5)), ART = JSON.parse(t("js/made/art.js").match(/\{.*\}/s)[0]), tmp = join(tmpdir(), `small-${process.pid}.png`), old = existsSync("js/made/files.js") ? JSON.parse(t("js/made/files.js").match(/\{.*\}/s)[0]) : {}, files = {};
mkdirSync("img/small", { recursive: true });
for (const n of pics) { files[n] = mark(`img/${n}.webp`); if (/^su_/.test(n) || statSync(`img/${n}.webp`).size < 30000) continue; const s = `img/small/${n}.webp`;
  if (!existsSync(s) || old[n] && old[n] !== files[n]) { execFileSync("dwebp", ["-quiet", `img/${n}.webp`, "-o", tmp]); execFileSync("cwebp", ["-quiet", "-q", "60", "-alpha_q", "60", "-m", "6", "-resize", String(Math.round(ART[n][2] / 5)), "0", tmp, "-o", s]); } files["small/" + n] = mark(s); }
rmSync(tmp, { force: true }); save("js/made/files.js", "// fingerprints of the pictures (made by tools/build.mjs)\nconst FILES = " + JSON.stringify(files) + ";\n");

// calendar, index.html and sw.js
save("wedding.ics", new Function(t("js/content.js") + "\nreturn calendar();")());
const shell = [], index = t("index.html").replace(/(src|href)="([\w./-]+\.(?:js|css|m4a))(?:\?v=\w+)?"/g, (_, a, f) => { const u = `${f}?v=${mark(f)}`; if (!f.endsWith(".m4a")) shell.push(u); return `${a}="${u}"`; })
  .replace(/(property="og:image" content=")[^"]*/, (_, a) => a + (home ? new URL("preview.jpg", home.replace(/\/?$/, "/")).href : "preview.jpg")); save("index.html", index);
save("sw.js", t("../tools/sw.js").replace("/*SHELL*/", () => [...shell, ...readdirSync("fonts").map(f => "fonts/" + f)].map(u => JSON.stringify(u)).join(", ")));

// everything in one file
const css = t("css/fonts.css").replace(/url\(\.\.\/(fonts\/[\w-]+\.woff2)\)/g, (_, f) => `url(data:font/woff2;base64,${b64(f)})`) + t("css/page.css"), art = Object.fromEntries(pics.map(n => [n, b64(`img/${n}.webp`)]));
const one = index.replace(/<link rel="stylesheet"[^>]*>\n/g, "").replace("</head>", () => `<style>${css}</style>\n</head>`).replace(/src="audio\/music\.m4a[^"]*"/, () => `src="data:audio/mp4;base64,${b64("audio/music.m4a")}"`).replace(/<meta property="og:image".*\n/, "")
  .replace("<script ", m => `<script>window.BUNDLE=${JSON.stringify(art)}</script>\n${m}`).replace(/<script src="([\w./]+)(?:\?v=\w+)?"><\/script>/g, (_, f) => `<script>\n${t(f)}</script>`);
mkdirSync("../dist", { recursive: true }); writeFileSync("../dist/invitation.html", one); console.log("built.", home ? "Address: " + home : 'No address yet: put it in "homepage" in package.json, or WhatsApp shows no picture with the link.');
