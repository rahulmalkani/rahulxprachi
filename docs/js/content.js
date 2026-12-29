/* Every word on the invitation, every place and every time. Change them here, then run "npm run build".
   Two more spots: the Events sheet and the opening screen are in index.html, and the words on the Shubh Vivah cloth are painted into a picture (tools/bake.mjs). */

/* ---------- places ---------- what the Directions buttons open (links from Google Maps: Share, then Copy link), and the addresses the calendar shows */
const MAPS = { home: "https://maps.app.goo.gl/XvDc9S45jnVpcijE7", venue: "https://maps.app.goo.gl/aJnS3r6wNUXteL7b8" };
const HOME_ADDRESS = "40 A/3, Block 40, Ashok Nagar, Delhi 110018";const VENUE_ADDRESS = "Starland Gold, 2nd Floor, GT Karnal Road, Ashok Vihar, Delhi 110033";

/* ---------- calendar ---------- [start, name, 1 = at the venue, 0 = at home] */
const EVENTS = [["20270129T090000", "Ganesh Pujan", 0], ["20270129T110000", "Haldi", 0], ["20270129T160000", "Mehendi", 0], ["20270130T130000", "Sangeet Samaroh", 0], ["20270131T180000", "Sehra Bandi & Ghudchadi", 0], ["20270131T193000", "Baraat Aagman", 1], ["20270131T200000", "Shubh Vivah", 1]];
function calendar() { const place = i => i ? VENUE_ADDRESS : HOME_ADDRESS; return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Rahul and Prachi//Wedding//EN", "METHOD:PUBLISH", "BEGIN:VTIMEZONE", "TZID:Asia/Kolkata", "BEGIN:STANDARD", "DTSTART:19700101T000000", "TZOFFSETFROM:+0530", "TZOFFSETTO:+0530", "END:STANDARD", "END:VTIMEZONE", ...EVENTS.flatMap(([d, n, p]) => ["BEGIN:VEVENT", `UID:${d}@rahul-prachi`, "DTSTAMP:20261229T000000Z", `DTSTART;TZID=Asia/Kolkata:${d}`, "DURATION:PT1H", `SUMMARY:${n} · Rahul & Prachi`, `LOCATION:${place(p).replace(/,/g, "\\,")}`, "END:VEVENT"]), "END:VCALENDAR"].join("\r\n") + "\r\n" }

/* ---------- the scenes ---------- the film's own cards: [text, y, size, font, colour]. at = where the camera stops, from = when they start to be written */
const T = "#7b1631", I = "#391a33", G = "#ecca85", C = "#fdf3df", RES = "At our residence", WAY = [0, ["Directions", { map: "home" }]], WAY2 = [0, ["Directions", { map: "venue" }]];   // 0 = right under the words, always with the same gap
const CLOTH = 796;   // where the Shubh Vivah cloth ends: its button hangs under it
const CARDS = [
  { at: 4.6, from: .4, glow: "248,244,232", lines: [["॥ श्री गणेशाय नमः ॥", 262, 58, "d", T], ["With the divine blessings of", 368, 47, "i", I], ["Late Smt. Parvati Devi", 448, 50, "s", T], ["& Late Shri Narottam Chandra Melkani", 518, 50, "s", T]] },
  { at: 15, from: 12, glow: "248,250,248", m: ["diya", 240], lines: [["Mrs. Tara &", 340, 62, "s", T], ["Mr. Puran Chandra Melkani", 418, 62, "s", T], ["invite you to the wedding of their son", 494, 47, "i", I]] },
  { at: 24.3, from: 21.9, glow: "255,244,222", m: ["lotus", 240], lines: [["Rahul {with} Prachi", 418, 152, "g", T], ["(D/o Mrs. Manju & Mr. Rajbeer Singh)", 520, 47, "i", I]] },
  { at: 34, from: 32, glow: "255,244,222", m: ["kalash", 206], lines: [["Ganesh Pujan", 390, 152, "g", T], ["Friday, 29 January  ·  9:00 AM", 504, 54, "s", I], [RES, 602, 47, "i", T], ["40 A/3, Block 40, Ashok Nagar", 662, 44, "i", "#5c3b51"], ["Delhi – 110018", 718, 44, "i", "#5c3b51"]], acts: WAY },
  { at: 46.1, from: 43.4, glow: "255,250,238", m: ["haldi", 212], lines: [["Haldi", 388, 140, "g", T], ["Friday, 29 January  ·  11:00 AM onwards", 498, 49, "s", I], [RES, 566, 47, "i", I]], acts: WAY },
  { at: 57, from: 54.4, glow: "255,232,196", m: ["mehendi", 384, 318], lines: [["Mehendi", 424, 140, "g", T], ["Friday, 29 January  ·  4:00 PM onwards", 504, 49, "s", I], [RES, 566, 47, "i", I]], acts: WAY },
  { at: 68.3, from: 65.9, glow: "255,250,238", m: ["dhol", 212], lines: [["Sangeet Samaroh", 388, 140, "g", T], ["Saturday, 30 January  ·  1:00 PM onwards", 498, 49, "s", I], [RES, 566, 47, "i", I]], acts: WAY },
  { at: 79.9, from: 78.3, glow: "255,250,238", gy: 740, lines: [["And finally,", 690, 124, "g", T], ["the wedding day…", 826, 124, "g", T]] },
  { at: 90.2, from: 87.7, glow: "16,28,62", dark: 1, ga: .3, m: ["safa", 200], lines: [["Sehra Bandi {&} Ghudchadi", 344, 102, "g", G], ["Sunday, 31 January  ·  6:00 PM", 442, 49, "s", C], ["From our residence", 510, 47, "i", C]], acts: WAY },
  { at: 96.4, from: 93.8, glow: "10,16,40", dark: 1, m: ["swords", 200], lines: [["Baraat Aagman", 372, 140, "g", G], ["Sunday, 31 January  ·  7:30 PM", 480, 49, "s", C], ["At Starland Gold, Ashok Vihar", 547, 47, "i", C]], acts: WAY2 },
  { at: 107.6, from: 105, glow: "0,0,0", ga: 0, lines: [], said: "Shubh Vivah. Sunday, 31 January 2027, 8:00 PM onwards. Starland Gold, 2nd Floor, GT Karnal Road, Ashok Vihar, Delhi – 110033", acts: [CLOTH, ["Directions", { map: "venue" }]] },
  { at: 121, from: 116, glow: "10,16,40", dark: 1, ga: .26, gap: .5, lines: [["Rahul {&} Prachi", 306, 160, "g", G], ["29 – 31 January 2027  ·  Delhi", 398, 51, "s", C], ["Come celebrate with us and bless them", 482, 45, "i", "#dcd2c3"], ["as they begin their life together", 537, 45, "i", "#dcd2c3"], ["With love, the Melkani family", 622, 45, "s", G]], acts: [0, ["Add all to calendar", { ics: "" }], ["Directions", { where: "" }]] }];
