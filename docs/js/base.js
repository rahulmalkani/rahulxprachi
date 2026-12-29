/* small helpers used by all the other files */
const $ = s => document.querySelector(s), root = document.documentElement, Qs = new URLSearchParams(location.search), QUIET = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = ms => new Promise(r => setTimeout(r, ms)), until = async f => { for (let i = 0; i < 400 && !f(); i++) await wait(50); };
async function until2(f) { while (!f()) await wait(80); }
