/* Keeps the invitation on the guest's phone, so it opens at once the next time, even without internet.
   The page itself is always asked for afresh first, so a corrected time or address reaches everyone; only without internet is the kept one shown.
   Everything else carries a fingerprint (?v=...) that changes when the file changes, so a kept copy is never out of date. Change tools/sw.js, not docs/sw.js: that one is made by tools/build.mjs. */
const BOX = "suwa-invite", SHELL = ["css/fonts.css?v=adbb61be", "css/page.css?v=b8ba07e5", "js/base.js?v=ae784f82", "js/content.js?v=79a7cf03", "js/made/art.js?v=c9b9a5dd", "js/made/files.js?v=49a2aba5", "js/world.js?v=96e70995", "js/parrot.js?v=c33030a1", "js/paint.js?v=e880817d", "js/cards.js?v=1282b644", "js/moving.js?v=a6937047", "js/pictures.js?v=ed434b3e", "js/page.js?v=c7cb4c4b", "fonts/greatvibes.woff2", "fonts/spectral-i.woff2", "fonts/spectral.woff2", "fonts/tiro.woff2"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(BOX).then(async c => { await Promise.all(SHELL.map(async u => { if (!await c.match(u)) await c.add(u); })); const r = await fetch("./", { cache: "no-cache" }); if (r.ok) await c.put("./", await plain(r)); })); });
self.addEventListener("activate", e => e.waitUntil((async () => { const c = await caches.open(BOX), keep = new Set([...SHELL, "./"].map(u => new URL(u, registration.scope).href));
  for (const q of await c.keys()) if (!keep.has(q.url) && !/\/(img|audio)\//.test(new URL(q.url).pathname)) await c.delete(q); await clients.claim(); })()));   // pictures and music are tidied by js/pictures.js, which knows their fingerprints
const plain = async r => new Response(await r.blob(), { headers: { "content-type": r.headers.get("content-type") || "text/html" } });   // a page kept after a redirect would be refused, so keep only its content
self.addEventListener("fetch", e => { const q = e.request, u = new URL(q.url); if (q.method !== "GET" || u.origin !== location.origin) return;
  if (q.mode === "navigate") { if (u.pathname === new URL(registration.scope).pathname || u.pathname.endsWith("/index.html")) e.respondWith(home(e)); return; }
  if (/\/img\//.test(u.pathname)) return;   // js/pictures.js keeps the pictures itself
  if (u.searchParams.has("v") || u.pathname.endsWith(".woff2")) e.respondWith(kept(q)); });
async function home(e) { const c = await caches.open(BOX), old = await c.match("./"), net = fetch("./", { cache: "no-cache" }).then(async r => { if (!r.ok) throw 0; const p = await plain(r); await c.put("./", p.clone()); return p; }); e.waitUntil(net.catch(() => {}));
  if (!old) return net; return Promise.race([net.catch(() => old), new Promise(r => setTimeout(r, 3500, old))]); }
async function kept(q) { const c = await caches.open(BOX), hit = await c.match(q.url), range = /bytes=(\d+)-(\d*)/.exec(q.headers.get("range") || "");
  if (!hit) return fetch(q); if (!range) return hit;
  const b = await hit.blob(), from = +range[1], to = range[2] ? Math.min(+range[2], b.size - 1) : b.size - 1; if (from >= b.size) return new Response(null, { status: 416, headers: { "content-range": `bytes */${b.size}` } });   // music is asked for in slices
  return new Response(b.slice(from, to + 1), { status: 206, headers: { "content-type": hit.headers.get("content-type") || "audio/mp4", "content-range": `bytes ${from}-${to}/${b.size}`, "content-length": String(to - from + 1), "accept-ranges": "bytes" } }); }
