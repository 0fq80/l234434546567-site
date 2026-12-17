/* =====================================================================
   OUR STORY — a tiny pixel game. Words she reads are in the TEXT block
   right below; the rest is the game engine and the scenes.
   ===================================================================== */

const SONGS = [
  "Here With Me · d4vd",
  "Careless Whisper · George Michael",
  "Shut up My Moms Calling · Hotel Ugly",
  "Killing Me Softly With His Song · Fugees, Ms. Lauryn Hill",
  "Raindance · Dave, Tems",
  "Love Is a Drug V.2 · Empire Cast",
  "12 to 12 · sombr",
  "Because Of You · Ne-Yo",
  "Best Part · Daniel Caesar, H.E.R.",
  "If I Ever Talk To God · Landon Barker",
  "Alone With You · Ashlee",
  "Him & I · G-Eazy, Halsey",
  "2 Much · Justin Bieber"
];

const BUBBLE_LINES = [
  "hahaha", "wait listen", "ok one more episode", "it's 3am??", "are you hungry?", "😂😂",
  "tell me everything", "no YOU hang up", "Hiiiiiii", "5 more minutes", "omg same", "I'm not tired",
  "karak?", "t5yaaaal", "36ni el phix", "fuck you", "you're so annoying 🙄", "stay"
];

const LEVELS = [
  { icon: "🏠", title: "Where it started", place: "Bristol, UK",
    memory: { emoji: "🏠", title: "Where it started", route: "Bristol, UK",
      text: "Two people far from home, and somehow my apartment became the best place in the world, because you were in it. We'd chill, talk for hours, and I never wanted it to end." } },
  { icon: "🎂", title: "The birthday mission", place: "Bristol → Jeddah",
    memory: { emoji: "🎈", title: "Surprise!", route: "Bristol 🚗 London ✈️ Doha ✈️ Jeddah",
      text: "You thought I was sick and ignoring you. Sorry about that. I was actually on a car and two planes, with Nasser and Reema helping me fill an Airbnb with balloons, flowers and cake. All of it for your face when you walked in. Worth every kilometer, and every angry text." } },
  { icon: "🎵", title: "Jeddah nights", place: "Jeddah",
    memory: { emoji: "🌙", title: "Jeddah nights", route: "Jeddah, in Enzo",
      text: "No plan, nowhere to be, just you next to me in Enzo with your playlist on. I think about that drive all the time." } },
  { icon: "🎓", title: "Graduation day", place: "Kuwait ↔ UK",
    memory: { emoji: "🎓", title: "Graduation day", route: "Watching live from Kuwait",
      text: "Thousands of kilometers away, cheering at a screen like you could hear me. Maybe you couldn't, but I meant every bit of it. I'm so proud of you, always." } },
  { icon: "🧂", title: "Airport day", place: "London → Gatwick",
    memory: { emoji: "✈️", title: "Airport day", route: "London 🚆 Gatwick ✈️ · at night",
      text: "A night train, your bag checked in, a mission to find you salt, and a chair on the second floor watching everyone below. Even our goodbyes were good, because they were with you." } },
  { icon: "📺", title: "Long distance edition", place: "Kuwait ↔ Jeddah",
    memory: { emoji: "📺", title: "Same shows, different cities", route: "Kuwait ↔ Jeddah",
      text: "When I couldn't be with you, I watched your favorite shows. Every episode felt like sitting next to you for a little while." } },
  { icon: "🛻", title: "8 hours to Doha", place: "Kuwait → Doha", memory: null }
];

const CREDITS = `
  <h1>OUR STORY</h1>
  <h3>STARRING</h3>
  <p>Lamar as herself</p><p>(the prettiest girl in the world)</p>
  <p>Fhaid as the guy who misses her more</p>
  <h3>SUPPORTING CAST</h3>
  <p>Nasser &amp; Reema as the getaway drivers</p>
  <p>Enzo as Enzo</p>
  <p>Sukar as the 8-hour hero</p>
  <p>A restaurant at Gatwick as the salt supplier</p>
  <h3>SOUNDTRACK</h3>
  ${SONGS.map((s) => `<p>${s}</p>`).join("")}
  <h3>LOCATIONS</h3>
  <p>Bristol · London · Gatwick</p><p>Doha · Jeddah · Kuwait</p>
  <h3>MADE BY</h3>
  <p>Fhaid, for A7la wa7da</p>`;

const FINAL_LINE_1 = "A game made for my Dearest";
const FINAL_LINE_2 = "I love you ❤️";

/* =====================================================================
   ENGINE
   ===================================================================== */
const W = 120, H = 210;
const $ = (id) => document.getElementById(id);
const cv = $("cv"), ctx = cv.getContext("2d");
cv.width = W; cv.height = H;
ctx.imageSmoothingEnabled = false;
const wrap = $("wrap"), fx = $("fx"), hudEl = $("hud"), hintEl = $("hint"), P = $("panel");
const dlg = $("dialog"), dname = $("dname"), dtext = $("dtext"), dchoices = $("dchoices"), dnext = $("dnext");

function fit() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  wrap.style.width = W * s + "px";
  wrap.style.height = H * s + "px";
  wrap.style.setProperty("--u", s + "px");
}
addEventListener("resize", fit);
fit();

let T = 0, last = performance.now(), gen = 0;
let S = {}, actors = [], parts = [], hooks = [];
let fade = 1, tint = null, tapFn = null, keyFn = null, dlgAdv = null;
let pointerX = W / 2;

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function R(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); }
function spr(rows, pal, x, y, s = 1) {
  x = Math.round(x); y = Math.round(y);
  for (let r = 0; r < rows.length; r++)
    for (let c = 0; c < rows[r].length; c++) {
      const ch = rows[r][c];
      if (ch !== "." && pal[ch]) { ctx.fillStyle = pal[ch]; ctx.fillRect(x + c * s, y + r * s, s, s); }
    }
}
function sprC(rows, pal, cx, cy, s = 1) { spr(rows, pal, cx - (rows[0].length * s) / 2, cy - (rows.length * s) / 2, s); }
function hex(h) { return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); }
function mix(a, b, t) {
  const pa = hex(a), pb = hex(b);
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * clamp(t, 0, 1))).join(",")})`;
}
function glow(x, y, r, col, a) {
  ctx.globalAlpha = a; ctx.fillStyle = col;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
}

/* ---- promises that simply never resolve if the scene is abandoned ---- */
function until(setup) {
  const g = gen;
  return new Promise((res) => setup((v) => { if (g === gen) res(v); }));
}
const wait = (s) => until((done) => { let t = 0; hooks.push((dt) => { t += dt; if (t >= s) { done(); return false; } }); });
function fadeTo(v, dur = 0.5) {
  return until((done) => hooks.push((dt) => {
    fade += Math.sign(v - fade) * dt / dur;
    if ((v === 0 && fade <= 0) || (v === 1 && fade >= 1)) { fade = v; done(); return false; }
  }));
}
function walkTo(a, x, y, spd = 32) {
  return until((done) => {
    a.walking = true;
    hooks.push((dt) => {
      const dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy);
      if (d < 0.6) { a.x = x; a.y = y; a.walking = false; done(); return false; }
      const st = Math.min(d, spd * dt);
      a.x += (dx / d) * st; a.y += (dy / d) * st;
    });
  });
}
function tween(obj, key, to, dur) {
  return until((done) => {
    const from = obj[key]; let t = 0;
    hooks.push((dt) => {
      t += dt; const k = Math.min(1, t / dur);
      obj[key] = from + (to - from) * (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
      if (k >= 1) { done(); return false; }
    });
  });
}
const tap = () => until((done) => { tapFn = (x, y) => { tapFn = null; done({ x, y }); }; });
function tapZone(zones) {
  return until((done) => {
    tapFn = (x, y) => {
      const z = zones.find((z) => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h);
      if (z) { tapFn = null; done(z.id); }
    };
  });
}

function say(name, text) {
  return until((done) => {
    dlg.classList.remove("hidden");
    dname.textContent = name || "";
    dchoices.innerHTML = "";
    dnext.classList.remove("hidden");
    let shown = 0;
    const g = gen;
    dtext.textContent = "";
    const h = (dt) => {
      if (g !== gen) return false;
      shown = Math.min(text.length, shown + dt * 45);
      dtext.textContent = Array.from(text).slice(0, Math.floor(shown)).join("");
      if (shown >= text.length) return false;
    };
    hooks.push(h);
    dlgAdv = () => {
      if (shown < text.length) { shown = text.length; dtext.textContent = text; return; }
      dlgAdv = null; dlg.classList.add("hidden"); done();
    };
  });
}
function choose(name, question, opts) {
  return until((done) => {
    dlg.classList.remove("hidden");
    dname.textContent = name || "";
    dtext.textContent = question;
    dnext.classList.add("hidden");
    dchoices.innerHTML = "";
    dlgAdv = null;
    opts.forEach((o, i) => {
      const b = document.createElement("button");
      b.className = "choice";
      b.textContent = o.t;
      if (o.run) {
        const dodge = (e) => {
          e.preventDefault(); e.stopPropagation();
          b.style.transform = `translate(${rand(-30, 30)}%, ${rand(-160, 60)}%)`;
        };
        b.addEventListener("pointerdown", dodge);
        b.addEventListener("pointerenter", dodge);
        b.addEventListener("click", dodge);
      } else {
        b.onclick = (e) => { e.stopPropagation(); dlg.classList.add("hidden"); done(i); };
      }
      dchoices.appendChild(b);
    });
  });
}

function hud(t) { hudEl.classList.toggle("hidden", !t); if (t) hudEl.textContent = t; }
function hint(t) { hintEl.classList.toggle("hidden", !t); if (t) hintEl.textContent = t; }
function floatText(t, x, y) {
  const e = document.createElement("div");
  e.className = "float"; e.textContent = t;
  e.style.left = (x / W) * 100 + "%"; e.style.top = (y / H) * 100 + "%";
  fx.appendChild(e);
  setTimeout(() => e.remove(), 1150);
}
function label(t, x, y) {
  const e = document.createElement("div");
  e.className = "label"; e.textContent = t;
  e.style.left = (x / W) * 100 + "%"; e.style.top = (y / H) * 100 + "%";
  fx.appendChild(e);
  return e;
}
function confetti(n = 60, y0 = -5) {
  const cols = ["#e8455f", "#ffcf6e", "#7fc8f8", "#9be7b0", "#ff8fab", "#ffffff"];
  for (let i = 0; i < n; i++)
    parts.push({ x: rand(0, W), y: y0 - rand(0, 40), vx: rand(-8, 8), vy: rand(10, 35), c: pick(cols) });
}

function reset() {
  gen++;
  S = {}; actors = []; parts = []; hooks = [];
  tint = null; tapFn = null; keyFn = null; dlgAdv = null;
  fx.innerHTML = ""; $("credits").innerHTML = "";
  dlg.classList.add("hidden"); hud(null); hint(null);
  P.classList.add("hidden"); $("quit").classList.add("hidden");
}

/* ---- input ---- */
function toLogical(e) {
  const r = cv.getBoundingClientRect();
  return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
}
cv.addEventListener("pointerdown", (e) => {
  const [x, y] = toLogical(e);
  pointerX = x;
  if (dlgAdv) { dlgAdv(); return; }
  if (tapFn) tapFn(x, y);
});
cv.addEventListener("pointermove", (e) => { pointerX = toLogical(e)[0]; });
dlg.addEventListener("click", () => { if (dlgAdv) dlgAdv(); });
addEventListener("keydown", (e) => {
  if (keyFn) keyFn(e.key);
  if ((e.key === " " || e.key === "Enter") && dlgAdv) { e.preventDefault(); dlgAdv(); }
});

/* ---- main loop ---- */
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now; T += dt;
  const cur = hooks; hooks = [];
  hooks = cur.filter((h) => h(dt) !== false).concat(hooks);
  for (const p of parts) { p.vy += 30 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  parts = parts.filter((p) => p.y < H + 5);
  render();
  requestAnimationFrame(frame);
}
function render() {
  R(0, 0, W, H, "#140d1f");
  if (S.bg) S.bg();
  actors.filter((a) => !a.hidden).sort((a, b) => a.y - b.y).forEach(drawPerson);
  if (S.fg) S.fg();
  for (const p of parts) R(p.x, p.y, 2, 2, p.c);
  if (tint) R(0, 0, W, H, tint);
  if (S.top) S.top();
  if (fade > 0) { ctx.globalAlpha = Math.min(1, fade); R(0, 0, W, H, "#000"); ctx.globalAlpha = 1; }
}
requestAnimationFrame(frame);

/* =====================================================================
   SPRITES
   ===================================================================== */
const LOOKS = {
  fhaid:  { hair: "short", c: "#3d6fb6", p: "#27324a" },
  lamarY: { hair: "long",  c: "#f2c94c", p: "#d9ab2f" },
  lamarW: { hair: "long",  c: "#f6f3ec", p: "#d8d0c0" },
  nasser: { hair: "short", c: "#5f8a4e", p: "#3b3b3b" },
  reema:  { hair: "long",  c: "#b0607a", p: "#7a3f56", h: "#3a2418" }
};
const MALE = [
  "..hhhh..", ".hhhhhh.", ".hssssh.", ".sesses.", ".ssssss.", "..ssss..", ".cccccc.",
  "cccccccc", "sccccccs", "sccccccs", ".pppppp.", ".pp..pp.", ".pp..pp.", ".bb..bb."
];
const FEMALE = [
  "..hhhh..", ".hhhhhh.", "hhsssshh", "hsessesh", "hssssssh", "hhsssshh", "hcccccch",
  "cccccccc", "sccccccs", "sccccccs", ".cccccc.", ".pp..pp.", ".pp..pp.", ".bb..bb."
];
function person(look, x, y) { const a = { look: LOOKS[look], x, y }; actors.push(a); return a; }

function drawPerson(a) {
  const L = a.look;
  let rows = (L.hair === "long" ? FEMALE : MALE).map((r) => r.split(""));
  if (a.cheer) {
    rows[8] = ".cccccc.".split(""); rows[9] = ".cccccc.".split("");
    for (const r of [4, 5, 6]) { rows[r][0] = "s"; rows[r][7] = "s"; }
  }
  const step = a.walking && Math.floor(T * 7) % 2;
  if (a.sitting) rows = rows.slice(0, 11).concat([".pp..pp.".split(""), ".bb..bb.".split("")]);
  else if (step) { rows[12] = ".bb..pp.".split(""); rows[13] = "....bb..".split(""); }
  const pal = {
    h: L.h || "#1b1414", s: "#d9a27a", e: "#2a1a12",
    c: a.gown ? "#26233a" : L.c, p: a.gown && !a.showDress ? "#26233a" : L.p, b: "#3a2a20"
  };
  const x0 = Math.round(a.x) - 4;
  const y0 = Math.round(a.y) - rows.length - (step ? 1 : 0) - Math.round(a.jump || 0);
  spr(rows.map((r) => r.join("")), pal, x0, y0);
  if (a.gown && !a.noCap) { R(x0 - 1, y0 - 1, 10, 1, "#111"); R(x0 + 2, y0 - 2, 4, 1, "#111"); R(x0 + 8, y0 - 1, 1, 3, "#f2c94c"); }
  if (a.carry) drawThing(a.carry, a.x + 5, y0 + 9);
  if (a.icon) drawIcon(a.icon, a.x, y0 - 2);
}

const ICONS = {
  heart: { rows: [".rr.rr.", "rrrrrrr", "rrrrrrr", ".rrrrr.", "..rrr..", "...r..."], pal: { r: "#e8455f" } },
  anger: { rows: ["r.r.r", "rr.rr", ".....", "rr.rr", "r.r.r"], pal: { r: "#e0303a" } },
  excl:  { rows: ["rr", "rr", "rr", "rr", "..", "rr"], pal: { r: "#e0303a" } },
  sick:  { rows: [".ggg.", "g.g.g", "ggggg", "g...g", ".ggg."], pal: { g: "#5aa04a" } },
  note:  { rows: ["..kk", "..k.", "..k.", "kkk.", "kkk."], pal: { k: "#6b2f8a" } },
  phone: { rows: ["kkkk", "kbbk", "kbbk", "kbbk", "kkkk"], pal: { k: "#222", b: "#7fc8f8" } },
  salt:  { rows: [".ggg.", ".g.g.", "gwwwg", "gwwwg", "ggggg"], pal: { g: "#8a8a8a", w: "#ffffff" } },
  dots:  { rows: ["k.k.k"], pal: { k: "#3b2412" } }
};
function drawIcon(name, cx, by) {
  const ic = ICONS[name]; if (!ic) return;
  const b = Math.round(Math.sin(T * 4) * 0.8);
  const w = 11, h = 9, x = Math.round(cx) - 5, y = by - h - 1 + b;
  R(x, y, w, h, "#5a3a22"); R(x + 1, y + 1, w - 2, h - 2, "#fff6e0"); R(Math.round(cx) - 1, y + h, 2, 1, "#5a3a22");
  sprC(ic.rows, ic.pal, cx + 0.5, y + h / 2);
}

const THINGS = {
  balloon: { rows: [".bbb.", "bbwbb", "bbbbb", "bbbbb", ".bbb.", "..b..", "..s..", "...s.", "..s.."], pal: { b: "#e8455f", w: "#ffb3c0", s: "#ddd" } },
  balloonB:{ rows: [".bbb.", "bbwbb", "bbbbb", "bbbbb", ".bbb.", "..b..", "..s..", "...s.", "..s.."], pal: { b: "#7fc8f8", w: "#d4eefc", s: "#ddd" } },
  cake:    { rows: ["..y.y..", "..w.w..", ".ppppp.", ".wwwww.", "ppppppp", "bbbbbbb"], pal: { y: "#ffcf6e", w: "#fff6e0", p: "#ff8fab", b: "#b07a4a" } },
  gift:    { rows: [".y.y.", "rryrr", "rryrr", "yyyyy", "rryrr", "rryrr"], pal: { r: "#5a8bd6", y: "#ffcf6e" } },
  flowers: { rows: [".pp.kk.", "pyp.kyk", ".pp.kk.", "..g.g..", "...g...", "..ggg..", "..ggg.."], pal: { p: "#ff8fab", k: "#b07ad6", y: "#ffcf6e", g: "#5aa04a" } },
  phone:   { rows: ["kkkk", "kbbk", "kbbk", "kbbk", "kkkk"], pal: { k: "#222", b: "#7fc8f8" } },
  note:    { rows: ["..kkk", "..k.k", "..k.k", "kkk.k", "kkkkk", "kk..."], pal: { k: "#ff8fab" } },
  cone:    { rows: ["..o..", ".owo.", ".ooo.", "owwwo", "ooooo"], pal: { o: "#ff7a2f", w: "#fff" } },
  camel:   { rows: ["........cc", "...cc..ccc", "..cccccc..", ".ccccccc..", ".cc...cc..", ".c.c..c.c."], pal: { c: "#b98a4e" } },
  fuel:    { rows: [".kk..", "rrrrr", "rwwrr", "rwwrr", "rrrrr"], pal: { k: "#333", r: "#d8343c", w: "#fff" } },
  salt:    { rows: [".ggg.", ".g.g.", "gwwwg", "gwwwg", "ggggg"], pal: { g: "#8a8a8a", w: "#ffffff" } },
  bag:     { rows: ["..kk..", ".k..k.", "pppppp", "pyyyyp", "pppppp", "pyyyyp", "pppppp"], pal: { k: "#333", p: "#e88aa0", y: "#ffd1dc" } },
  banner:  { rows: ["rrrryyyybbbbppppgggg", ".rr..yy..bb..pp..gg.", "..r...y...b...p...g."], pal: { r: "#e8455f", y: "#ffcf6e", b: "#7fc8f8", p: "#ff8fab", g: "#9be7b0" } }
};
function drawThing(k, cx, cy, s = 1) {
  if (k === "car") return drawCar(cx, cy, "#c84a3a");
  if (k === "car2") return drawCar(cx, cy, "#4a8fc8");
  const t = THINGS[k];
  if (k === "note") glow(cx, cy, 5 * s, "#ff8fab", 0.3);
  if (k === "phone" && Math.floor(T * 8) % 2) { R(cx - 4 * s, cy - 3 * s, s, 2 * s, "#fff"); R(cx + 3 * s, cy - 3 * s, s, 2 * s, "#fff"); }
  sprC(t.rows, t.pal, cx, cy, s);
}

/* top-down vehicles, centred on (x, y), pointing up */
function drawCar(x, y, col) {
  R(x - 5, y - 8, 10, 16, "#222"); R(x - 4, y - 7, 8, 14, col);
  R(x - 3, y - 4, 6, 3, "#2b3340"); R(x - 3, y + 3, 6, 2, "#2b3340");
  R(x - 4, y - 8, 2, 1, "#ffe9a8"); R(x + 2, y - 8, 2, 1, "#ffe9a8");
}
function heads(x, y, two) {
  R(x - 4, y, 3, 3, "#1b1414");
  if (two) { R(x + 1, y, 3, 3, "#1b1414"); R(x + 1, y + 3, 1, 1, "#1b1414"); R(x + 3, y + 3, 1, 1, "#1b1414"); }
}
function drawEnzo(x, y) { // grey Jetour T2: boxy SUV
  R(x - 8, y - 13, 16, 27, "#2b2e33");
  R(x - 7, y - 12, 14, 25, "#8d9399");
  R(x - 6, y - 12, 12, 4, "#7a8086");
  R(x - 6, y - 7, 12, 4, "#2b3340");
  heads(x, y - 7, true);
  R(x - 6, y - 3, 12, 11, "#a7adb3"); R(x - 5, y - 2, 1, 9, "#3a3e44"); R(x + 4, y - 2, 1, 9, "#3a3e44");
  R(x - 6, y + 8, 12, 3, "#2b3340");
  R(x - 9, y - 10, 1, 5, "#111"); R(x + 8, y - 10, 1, 5, "#111"); R(x - 9, y + 5, 1, 5, "#111"); R(x + 8, y + 5, 1, 5, "#111");
  R(x - 7, y - 13, 3, 1, "#fff3c0"); R(x + 4, y - 13, 3, 1, "#fff3c0");
  R(x - 7, y + 13, 3, 1, "#e0303a"); R(x + 4, y + 13, 3, 1, "#e0303a");
}
function drawSukar(x, y, two) { // white single-cab pickup
  R(x - 8, y - 15, 16, 31, "#2b2e33");
  R(x - 7, y - 14, 14, 9, "#f2f2ee");          // hood
  R(x - 6, y - 13, 12, 1, "#d8d8d2");
  R(x - 6, y - 5, 12, 3, "#2b3340");          // windshield
  heads(x, y - 5, two);
  R(x - 7, y - 2, 14, 5, "#ffffff");          // cab roof
  R(x - 6, y + 3, 12, 1, "#2b3340");          // rear window
  R(x - 7, y + 4, 14, 11, "#e6e6e0");         // bed
  R(x - 5, y + 5, 10, 9, "#9a9a94");
  R(x - 9, y - 12, 1, 5, "#111"); R(x + 8, y - 12, 1, 5, "#111"); R(x - 9, y + 7, 1, 5, "#111"); R(x + 8, y + 7, 1, 5, "#111");
  R(x - 7, y - 15, 3, 1, "#fff3c0"); R(x + 4, y - 15, 3, 1, "#fff3c0");
  R(x - 7, y + 15, 3, 1, "#e0303a"); R(x + 4, y + 15, 3, 1, "#e0303a");
}

/* =====================================================================
   BACKGROUND PIECES
   ===================================================================== */
function planks(y0, y1, c1, c2) {
  R(0, y0, W, y1 - y0, c1);
  for (let y = y0, i = 0; y < y1; y += 6, i++) {
    R(0, y, W, 1, c2);
    for (let x = (i % 2) * 14; x < W; x += 28) R(x, y, 1, 6, c2);
  }
}
function tiles(y0, y1, c1, c2) {
  for (let y = y0, i = 0; y < y1; y += 10, i++)
    for (let x = 0, j = 0; x < W; x += 10, j++) R(x, y, 10, 10, (i + j) % 2 ? c1 : c2);
}
function windowFrame(x, y, w, h) {
  R(x - 2, y - 2, w + 4, 2, "#6b3f22"); R(x - 2, y + h, w + 4, 2, "#6b3f22");
  R(x - 2, y, 2, h, "#6b3f22"); R(x + w, y, 2, h, "#6b3f22");
  R(x + w / 2 - 1, y, 2, h, "#6b3f22"); R(x, y + h / 2 - 1, w, 2, "#6b3f22");
  R(x - 3, y + h + 2, w + 6, 2, "#8a5a32");
}
function couch(x, y, w, c1, c2) {
  R(x, y, w, 12, c1); R(x, y, w, 2, c2);
  R(x, y + 12, w, 9, c2);
  R(x - 4, y + 4, 5, 17, c1); R(x + w - 1, y + 4, 5, 17, c1);
  R(x + w / 2, y + 12, 1, 9, c1);
}
function plant(x, y) {
  R(x - 3, y - 6, 6, 6, "#b0603a"); R(x - 3, y - 6, 6, 1, "#c97a4a");
  R(x - 4, y - 12, 3, 6, "#4f8a3e"); R(x + 1, y - 13, 3, 7, "#5aa04a"); R(x - 1, y - 15, 2, 9, "#4f8a3e");
}

/* =====================================================================
   SCENES
   ===================================================================== */

/* ---------- 1. Bristol ---------- */
function bgBristol(p) {
  R(0, 0, W, 66, "#4a3b5c");
  for (let x = 4; x < W; x += 10) R(x, 0, 1, 56, "#56456b");
  R(0, 56, W, 10, "#6b4a33"); R(0, 56, W, 1, "#8a6244");
  const sky = mix("#141a33", "#f0a06a", p);
  R(12, 12, 32, 30, sky);
  if (p > 0.55) glow(28, 44 - (p - 0.55) * 30, 5, "#ffe08a", 0.9);
  if (p < 0.75) for (let i = 0; i < 12; i++) {
    const rx = 12 + ((i * 11 + T * 6) % 32), ry = 12 + ((i * 17 + T * 70) % 28);
    R(rx, ry, 1, 2, "#7f93c8");
  }
  windowFrame(12, 12, 32, 30);
  R(58, 14, 18, 22, "#8a5a32"); R(60, 16, 14, 18, "#c96b5a"); R(62, 24, 10, 8, "#f0c070");
  R(101, 28, 1, 38, "#3b2a20"); R(96, 22, 11, 7, "#f2d28a"); R(97, 29, 9, 1, "#c9a060");
  glow(101, 30, 16, "#ffd98a", 0.12 * (1 - p) + 0.03);
  planks(66, H, "#8f5f3a", "#77492b");
  R(20, 108, 80, 42, "#7e3346"); R(23, 111, 74, 36, "#9c4058");
  for (let x = 27; x < 94; x += 8) R(x, 128, 4, 2, "#d9a75f");
  couch(24, 72, 72, "#3f6f8f", "#356080");
  R(46, 118, 28, 8, "#6b3f22"); R(46, 118, 28, 2, "#8a5a32"); R(48, 126, 2, 6, "#5a3018"); R(70, 126, 2, 6, "#5a3018");
  R(52, 115, 3, 3, "#f3e5d0"); R(65, 115, 3, 3, "#f3e5d0");
  if (Math.floor(T * 2) % 2) { R(53, 112, 1, 2, "#ddd"); R(66, 111, 1, 2, "#ddd"); }
  R(106, 24, 12, 42, "#5a3018"); R(107, 25, 10, 40, "#7a4a2a"); R(108, 44, 2, 2, "#ffcf6e");
  plant(10, 70);
}

function bubbleGame(fh, la, st) {
  return until((done) => {
    const GOAL = 12; let n = 0, t = 0.3;
    hud(`💬 Hours talked: 0/${GOAL}`);
    hint("Tap the bubbles before they float away");
    const live = [];
    hooks.push((dt) => {
      t -= dt;
      if (t <= 0 && n < GOAL) {
        t = rand(0.65, 1.05);
        const who = Math.random() < 0.5 ? fh : la;
        const e = document.createElement("div");
        e.className = "bub " + (who === fh ? "f" : "l");
        e.textContent = pick(BUBBLE_LINES);
        const o = { e, x: clamp(who.x + rand(-14, 14), 24, 96), y: who.y - 18, v: rand(14, 19) };
        e.onpointerdown = (ev) => {
          ev.stopPropagation();
          if (o.dead) return;
          o.dead = true; e.remove(); n++;
          st.p = n / GOAL;
          hud(`💬 Hours talked: ${n}/${GOAL}`);
          if (n >= GOAL) { hint(null); hud(null); live.forEach((l) => l.e.remove()); done(); }
        };
        fx.appendChild(e); live.push(o);
      }
      for (const o of live) {
        if (o.dead) continue;
        o.y -= o.v * dt;
        o.e.style.left = (o.x / W) * 100 + "%"; o.e.style.top = (o.y / H) * 100 + "%";
        if (o.y < 4) { o.dead = true; o.e.remove(); }
      }
      if (n >= GOAL) return false;
    });
  });
}

async function level1() {
  const st = { p: 0 };
  S.bg = () => bgBristol(st.p);
  const fh = person("fhaid", 46, 93); fh.sitting = true;
  const la = person("lamarY", 111, 72);
  await fadeTo(0);
  await say("", "Bristol. Two people far from home...");
  hint("Tap anywhere to walk to the couch");
  await tap(); hint(null);
  await walkTo(la, 74, 104); await walkTo(la, 72, 93);
  la.sitting = true;
  await say("Fhaid", "Hiiiiiii");
  await say("Lamar", "Hiiiiiii");
  await bubbleGame(fh, la, st);
  fh.icon = la.icon = "heart";
  await say("", "Where did the time go?");
}

/* ---------- 2. Birthday mission ---------- */
function bgJeddahRoom() {
  R(0, 0, W, 66, "#f1dcc4");
  for (let y = 6; y < 56; y += 10) R(0, y, W, 1, "#ead0b4");
  R(0, 56, W, 10, "#d9b48c");
  R(14, 12, 34, 30, "#8fd0f0"); R(14, 34, 34, 8, "#f3e2b0");
  R(36, 20, 2, 16, "#7a5230"); R(30, 18, 14, 3, "#4f8a3e"); R(33, 16, 8, 2, "#5aa04a");
  windowFrame(14, 12, 34, 30);
  planks(66, H, "#d8b48a", "#c49a6e");
  R(64, 62, 48, 6, "#8a5a32");
  R(66, 68, 44, 34, "#f7c6d4"); R(66, 68, 44, 10, "#fff2f5"); R(70, 70, 14, 6, "#ffffff"); R(90, 70, 14, 6, "#ffffff");
  R(66, 100, 44, 3, "#d98aa0");
  R(18, 120, 40, 26, "#e6a74e"); R(21, 123, 34, 20, "#f2c26e");
  plant(108, 150);
}

function bgWorldMap(st) {
  R(0, 0, W, H, "#3d78a8");
  for (let i = 0; i < 18; i++) R((i * 29 + T * 3) % W, (i * 41) % 170, 4, 1, "#5a95c4");
  R(8, 22, 16, 26, "#6aa85a"); R(10, 18, 8, 6, "#6aa85a"); R(12, 46, 14, 6, "#6aa85a");
  R(30, 26, 40, 30, "#7fb468"); R(40, 56, 30, 10, "#7fb468");
  R(46, 74, 72, 22, "#e3c58c"); R(56, 94, 62, 34, "#e3c58c"); R(64, 128, 40, 10, "#e3c58c");
  R(98, 104, 6, 8, "#e3c58c");
  const pts = st.pts;
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    for (let k = 0; k <= 1; k += 0.06) R(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, 1, 1, "#fff6e0");
  }
  for (const [x, y] of pts) { R(x - 2, y - 2, 5, 5, "#8a1f2f"); R(x - 1, y - 1, 3, 3, "#e8455f"); }
}
function drawTraveller(st) {
  const x = st.vx, y = st.vy;
  if (st.vehicle === "car") { R(x - 4, y - 2, 8, 4, "#3d6fb6"); R(x - 2, y - 3, 4, 1, "#2b3340"); R(x - 3, y + 2, 2, 1, "#111"); R(x + 1, y + 2, 2, 1, "#111"); }
  else sprC(["...w...", "..www..", "wwwwwww", "...w...", "..www.."], { w: "#ffffff" }, x, y);
}

function bgCurb() {
  R(0, 0, W, 40, "#f0a35e"); R(0, 30, W, 10, "#f3c27a");
  R(0, 40, W, 50, "#cfc3b0");
  for (let x = 6; x < W; x += 22) { R(x, 50, 16, 26, "#7fb0d0"); R(x, 50, 16, 2, "#a9cde4"); }
  R(0, 90, W, 30, "#b8ab96"); R(0, 118, W, 3, "#e3d6c0");
  R(0, 121, W, H - 121, "#4a4650");
  for (let x = 4; x < W; x += 16) R(x, 160, 8, 2, "#e8e0c8");
  drawCarSide(78, 116, "#f2f2ee");
}
function drawCarSide(x, y, col) {
  R(x - 16, y - 8, 32, 7, col); R(x - 9, y - 14, 18, 6, col); R(x - 7, y - 13, 6, 4, "#2b3340"); R(x + 1, y - 13, 6, 4, "#2b3340");
  R(x - 12, y - 2, 6, 3, "#222"); R(x + 6, y - 2, 6, 3, "#222"); R(x - 16, y - 7, 2, 2, "#ffe9a8");
}

function bgShop() {
  R(0, 0, W, H, "#e9e2d0");
  for (let s = 0; s < 3; s++) {
    const y = 16 + s * 30;
    R(4, y + 18, W - 8, 3, "#8a5a32");
    for (let x = 8; x < W - 8; x += 9) {
      const c = ["#e8455f", "#7fc8f8", "#ffcf6e", "#ff8fab", "#9be7b0"][(x + s * 3) % 5];
      R(x, y + 10, 6, 8, c); R(x + 1, y + 11, 2, 2, "#fff");
    }
  }
  tiles(108, H, "#d7cfba", "#cbc2aa");
}

function catchGame(fh) {
  return until((done) => {
    const GOAL = 15; let n = 0, spawn = 0.5;
    const items = [];
    const good = ["balloon", "balloonB", "cake", "gift", "flowers", "flowers", "balloon"];
    hud(`🛒 Supplies: 0/${GOAL}`);
    hint("Drag left and right to catch everything. Ignore her calls!");
    pointerX = fh.x;
    S.fg = () => {
      R(fh.x - 10, fh.y - 9, 10, 7, "#9a9a9a"); R(fh.x - 9, fh.y - 8, 8, 5, "#c8c8c8"); R(fh.x - 9, fh.y - 2, 2, 2, "#333"); R(fh.x - 3, fh.y - 2, 2, 2, "#333");
      for (const it of items) drawThing(it.k, it.x, it.y, 2);
    };
    hooks.push((dt) => {
      const tx = clamp(pointerX, 14, W - 8);
      const dx = tx - fh.x;
      fh.walking = Math.abs(dx) > 1;
      fh.x += clamp(dx, -90 * dt, 90 * dt);
      spawn -= dt;
      if (spawn <= 0) {
        spawn = rand(0.55, 0.85);
        const bad = Math.random() < 0.22;
        items.push({ k: bad ? "phone" : pick(good), bad, x: rand(10, W - 10), y: -6, v: rand(38, 58) });
      }
      for (const it of items) {
        it.y += it.v * dt;
        if (!it.dead && Math.abs(it.y - (fh.y - 8)) < 9 && Math.abs(it.x - (fh.x - 5)) < 13) {
          it.dead = true;
          if (it.bad) { n = Math.max(0, n - 1); floatText("IGNORE IT. Act sick 🤒", 60, 70); }
          else { n++; }
          hud(`🛒 Supplies: ${n}/${GOAL}`);
        }
      }
      for (let i = items.length - 1; i >= 0; i--) if (items[i].dead || items[i].y > H + 8) items.splice(i, 1);
      if (n >= GOAL) { fh.walking = false; hint(null); hud(null); S.fg = null; done(); return false; }
    });
  });
}

function bgAirbnb(st) {
  R(0, 0, W, 62, "#efe3d0");
  for (let x = 0; x < W; x += 12) R(x, 0, 6, 62, "#e9dcc6");
  R(0, 58, W, 4, "#c9a27a");
  R(6, 26, 16, 34, "#7a4a2a"); R(7, 27, 14, 33, "#9a6a3f"); R(18, 44, 2, 2, "#ffcf6e");
  R(44, 14, 34, 22, "#bfe0f2"); windowFrame(44, 14, 34, 22);
  planks(62, H, "#c9a27a", "#b48c64");
  couch(36, 64, 50, "#8fae9a", "#7a9a86");
  R(26, 112, 70, 30, "#e9c2a0"); R(29, 115, 64, 24, "#f2d2b4");
  R(44, 118, 34, 10, "#7a4a2a"); R(44, 118, 34, 2, "#9a6a3f");
  const d = st.decor;
  if (d > 0) spr(THINGS.banner.rows, THINGS.banner.pal, 50, 8);
  if (d > 1) { drawThing("balloon", 30, 30); drawThing("balloonB", 35, 34); drawThing("balloon", 26, 36); }
  if (d > 2) { drawThing("balloonB", 96, 30); drawThing("balloon", 101, 34); drawThing("balloonB", 92, 36); }
  if (d > 3) drawThing("flowers", 52, 114);
  if (d > 4) drawThing("cake", 68, 115);
  if (st.spark && Math.floor(T * 4) % 2) { const [sx, sy] = st.spark; R(sx - 1, sy - 4, 2, 8, "#fff7c0"); R(sx - 4, sy - 1, 8, 2, "#fff7c0"); }
}

async function level2() {
  // Jeddah, Lamar's room
  S.bg = bgJeddahRoom;
  const la = person("lamarW", 46, 112);
  await fadeTo(0);
  await say("", "Jeddah. A few days before Lamar's birthday.");
  la.icon = "phone";
  await say("Lamar", "*texts Fhaid*");
  la.icon = "dots"; await wait(0.9);
  await say("", "...no reply.");
  la.icon = "phone";
  await say("Lamar", "*calls Fhaid*");
  for (let i = 0; i < 4; i++) { la.x += i % 2 ? 1 : -1; await wait(0.15); }
  await say("", "...no answer.");
  la.icon = null;
  await say("Fhaid (text)", "sorry, not feeling well 🤒");
  la.icon = "anger";
  await say("Lamar", "He's sick AND he's ignoring me??");
  await fadeTo(1);

  // The journey
  actors = []; la.icon = null;
  const st = { pts: [[18, 30], [30, 36], [101, 106], [68, 124]], vx: 18, vy: 30, vehicle: "car" };
  S.bg = () => bgWorldMap(st);
  S.fg = () => drawTraveller(st);
  ["Bristol", "London", "Doha", "Jeddah"].forEach((n, i) => label(n, st.pts[i][0], st.pts[i][1] + 4));
  await fadeTo(0);
  await say("", "Meanwhile, Fhaid was not sick at all. She thinks he's in bed in Bristol.");
  const legs = [["Drive to London 🚗", "car"], ["Fly to Doha ✈️", "plane"], ["Fly to Jeddah ✈️", "plane"]];
  for (let i = 0; i < legs.length; i++) {
    await choose("", `Step ${i + 1} of 3`, [{ t: legs[i][0] }]);
    st.vehicle = legs[i][1];
    await Promise.all([tween(st, "vx", st.pts[i + 1][0], 1.6), tween(st, "vy", st.pts[i + 1][1], 1.6)]);
  }
  await say("", "Landed in Jeddah.");
  await fadeTo(1); fx.innerHTML = ""; S.fg = null;

  // Pickup
  S.bg = bgCurb;
  const na = person("nasser", 54, 116), re = person("reema", 102, 116);
  const fh = person("fhaid", -6, 108);
  await fadeTo(0);
  await walkTo(fh, 36, 112);
  await say("Nasser", "Welcome to Jeddah. Yalla, we have a birthday to set up.");
  await say("Reema", "She still thinks you're sick in bed 😂");
  await say("Fhaid", "Perfect. Let's go shopping.");
  await fadeTo(1);

  // Shopping
  actors = [];
  S.bg = bgShop;
  const fh2 = person("fhaid", 60, 196);
  await fadeTo(0);
  await catchGame(fh2);
  await say("Fhaid", "Balloons, flowers, cake. Everything. Now the Airbnb.");
  await fadeTo(1);

  // Airbnb setup + surprise
  actors = [];
  const ab = { decor: 0, spark: null };
  S.bg = () => bgAirbnb(ab);
  const fh3 = person("fhaid", 60, 160);
  await fadeTo(0);
  const spots = [[60, 10], [30, 32], [96, 32], [52, 112], [68, 112]];
  for (let i = 0; i < spots.length; i++) {
    ab.spark = spots[i];
    hint(`Tap to decorate (${i}/5)`);
    await tap();
    ab.decor = i + 1;
  }
  ab.spark = null; hint(null);
  await say("Fhaid", "Perfect. Lights off. She's on her way.");
  tint = "rgba(8,6,20,0.78)";
  await walkTo(fh3, 62, 80);
  fh3.hidden = true;
  hint("Tap the door");
  await tap(); hint(null);
  const la2 = person("lamarW", 14, 60);
  await walkTo(la2, 30, 100);
  await walkTo(la2, 58, 150);
  tint = null;
  fh3.hidden = false; fh3.x = 76; fh3.y = 150; fh3.cheer = true; fh3.jump = 3;
  la2.icon = "excl";
  confetti(90);
  await say("Fhaid", "SURPRISE!! 🎉");
  fh3.cheer = false; fh3.jump = 0;
  await say("Lamar", "...you were NOT sick.");
  await say("Fhaid", "Happy birthday ❤️");
  la2.icon = "heart"; fh3.icon = "heart";
  await wait(1.2);
}

/* ---------- driving (levels 3 and 7) ---------- */
function drive(cfg) {
  return until((done) => {
    const st = { lane: 1, x: cfg.lanes[1], off: 0, items: [], spawn: 1, prog: 0, score: 0, cool: 0, shake: 0 };
    cfg.st = st;
    S.bg = () => cfg.bg(st);
    S.fg = () => {
      for (const it of st.items) drawThing(it.k, it.x, it.y, 2);
      cfg.car(st.x + (st.shake > 0 ? Math.round(Math.sin(T * 60)) : 0), cfg.carY, st);
    };
    S.top = cfg.top ? () => cfg.top(st) : null;
    tapFn = (x) => { st.lane = clamp(st.lane + (x < W / 2 ? -1 : 1), 0, 2); };
    keyFn = (k) => {
      if (k === "ArrowLeft") st.lane = Math.max(0, st.lane - 1);
      if (k === "ArrowRight") st.lane = Math.min(2, st.lane + 1);
    };
    hooks.push((dt) => {
      st.off += cfg.speed * dt; st.cool -= dt; st.shake -= dt;
      st.x += (cfg.lanes[st.lane] - st.x) * Math.min(1, dt * 10);
      if (cfg.dur) st.prog = Math.min(cfg.dur, st.prog + dt);
      st.spawn -= dt;
      if (st.spawn <= 0) {
        st.spawn = rand(cfg.gap[0], cfg.gap[1]);
        const k = cfg.pick(st);
        if (k) st.items.push({ k, x: cfg.lanes[Math.floor(Math.random() * 3)], y: -12, v: k.startsWith("car") ? 0.55 : 1 });
      }
      for (const it of st.items) {
        it.y += cfg.speed * it.v * dt;
        if (!it.dead && Math.abs(it.x - st.x) < 9 && Math.abs(it.y - cfg.carY) < 14) {
          const good = cfg.good.includes(it.k);
          if (good) { it.dead = true; cfg.onGood(st, it); }
          else if (st.cool <= 0) { it.dead = true; st.cool = 0.8; st.shake = 0.35; cfg.onBad(st, it); }
        }
      }
      st.items = st.items.filter((it) => !it.dead && it.y < H + 20);
      if (cfg.tick) cfg.tick(st);
      if (cfg.isDone(st)) { tapFn = null; keyFn = null; done(st); return false; }
    });
  });
}

function bgCorniche(st) {
  const o = st.off;
  R(0, 0, 24, H, "#123153");
  for (let i = 0; i < 16; i++) R((i * 7) % 20 + 2, (i * 31 + o * 0.6) % H, 3, 1, "#3d6a96");
  R(24, 0, 6, H, "#bfae92");
  R(30, 0, 72, H, "#34333e");
  for (let y = (o % 20) - 20; y < H; y += 20) { R(53, y, 2, 10, "#e8e0c8"); R(77, y, 2, 10, "#e8e0c8"); }
  R(30, 0, 1, H, "#e8e0c8"); R(101, 0, 1, H, "#e8e0c8");
  R(102, 0, 18, H, "#a89a80");
  for (let y = (o % 60) - 60; y < H + 20; y += 60) {
    R(111, y, 2, 14, "#7a5230"); R(106, y - 2, 12, 3, "#3f7a34"); R(108, y - 4, 8, 2, "#4f8a3e");
    R(104, y + 30, 1, 14, "#555"); R(104, y + 30, 4, 1, "#555"); glow(107, y + 32, 9, "#ffd98a", 0.18);
  }
  ctx.globalAlpha = 0.25; R(0, 0, W, H, "#0a0c28"); ctx.globalAlpha = 1;
}

async function level3() {
  S.bg = () => bgCorniche({ off: 0 });
  S.fg = () => drawEnzo(66, 160);
  await fadeTo(0);
  await say("", "Later that night...");
  await say("Fhaid", "Enzo is ready.");
  hint("Tap left or right to switch lanes. Catch her songs, dodge the traffic.");
  hud("🎵 0/13");
  const cfg = {
    lanes: [42, 66, 90], carY: 168, speed: 70, gap: [0.7, 1.1],
    car: (x, y) => drawEnzo(x, y),
    bg: bgCorniche,
    good: ["note"],
    pick: (st) => {
      const onScreen = st.items.filter((i) => i.k === "note").length;
      if (st.score + onScreen < 13 && Math.random() < 0.5) return "note";
      return pick(["cone", "car", "car2"]);
    },
    onGood: (st) => {
      st.score++;
      hint(null);
      hud(`🎵 ${st.score}/13 · ${SONGS[st.score - 1]}`);
      floatText("🎵", st.x, 140);
    },
    onBad: (st) => floatText("Careful!!", st.x, 140),
    isDone: (st) => st.score >= 13
  };
  const st = await drive(cfg);
  // pull over by the sea
  hooks.push((dt) => { cfg.speed = Math.max(0, cfg.speed - 30 * dt); st.off += cfg.speed * dt; st.x += (36 - st.x) * Math.min(1, dt * 2); if (cfg.speed <= 0) return false; });
  S.bg = () => bgCorniche(st);
  S.fg = () => drawEnzo(st.x, 168);
  await wait(2.6);
  hud(null);
  await say("", "Enzo pulls over by the sea.");
  await wait(0.6);
}

/* ---------- 4. Graduation ---------- */
function bgGrad(st) {
  R(0, 0, W, 104, "#5a2236");
  R(0, 0, 10, 80, "#8a1f2f"); R(110, 0, 10, 80, "#8a1f2f");
  R(22, 8, 76, 10, "#d8b45a"); R(24, 10, 72, 6, "#e9cc7a");
  R(96, 54, 12, 24, "#7a4a2a");
  R(0, 78, W, 8, "#9a6a3f"); R(0, 78, W, 2, "#b88a5a");
  R(0, 86, W, 18, "#2a1a24");
  for (let x = 3; x < W; x += 7) { R(x, 89 + (x % 2), 4, 4, "#1b1414"); R(x - 1, 94 + (x % 2), 6, 6, ["#5a6a8a", "#8a5a6a", "#6a8a6a"][x % 3]); }
  R(0, 104, W, 3, "#000");
  R(0, 107, W, 55, "#d9c7a7");
  for (let x = 0; x < W; x += 14) R(x, 107, 1, 55, "#cdb998");
  planks(162, H, "#a77a52", "#8f6440");
  couch(14, 150, 46, "#7a5a8a", "#6a4a7a");
  R(70, 162, 28, 6, "#6b3f22"); R(72, 168, 2, 8, "#5a3018"); R(94, 168, 2, 8, "#5a3018");
  R(74, 150, 20, 12, "#333"); R(75, 151, 18, 10, "#5a2236"); R(75, 158, 18, 3, "#9a6a3f");
  R(76, 152, 5, 2, "#e0303a");
  R(76 + Math.round(st.p * 14), 154, 2, 3, "#f2c94c");
  R(72, 162, 24, 1, "#555");
}

async function level4() {
  const st = { p: 0 };
  S.bg = () => bgGrad(st);
  const la = person("lamarY", 12, 78); la.gown = true; la.showDress = true;
  const dean = person("nasser", 104, 78); dean.gown = true; dean.noCap = true;
  const fh = person("fhaid", 30, 171); fh.sitting = true;
  label("UK 🇬🇧", 14, 22); label("Kuwait 🇰🇼", 22, 110);
  await fadeTo(0);
  await say("", "Lamar went back to the UK to graduate.");
  await say("", "Fhaid was home in Kuwait, watching the livestream.");
  hint("Tap as fast as you can to cheer!");
  const shouts = ["GO LAMAR!!", "📣📣📣", "THAT'S MY GIRL", "YAAAY", "👏👏👏", "proud of you!!", "WOOOO", "🥳"];
  await until((done) => {
    const TAPS = 40; let n = 0;
    hud("📣 Cheers: 0/" + TAPS);
    tapFn = () => {
      n++;
      fh.cheer = true; fh.jump = 2;
      setTimeout(() => { fh.cheer = false; fh.jump = 0; }, 160);
      floatText(pick(shouts), rand(24, 96), rand(120, 140));
      st.p = n / TAPS;
      hud(`📣 Cheers: ${n}/${TAPS}`);
      if (n >= TAPS) { tapFn = null; done(); }
    };
    hooks.push((dt) => {
      const tx = 12 + st.p * 84;
      la.walking = Math.abs(tx - la.x) > 0.5;
      la.x += clamp(tx - la.x, -40 * dt, 40 * dt);
      if (!tapFn && !la.walking) return false;
    });
  });
  hint(null); hud(null);
  la.gown = true; la.noCap = true; la.walking = false;
  parts.push({ x: la.x, y: 58, vx: 0, vy: -40, c: "#111" }, { x: la.x + 1, y: 58, vx: 0, vy: -40, c: "#111" });
  confetti(70); confetti(50, 108);
  la.icon = "heart";
  fh.cheer = true; fh.jump = 2;
  await say("Fhaid", "THAT'S MY GIRL!!");
  fh.cheer = false; fh.jump = 0;
  await wait(0.8);
}

/* ---------- 5. Airport ---------- */
function bgTrain() {
  R(0, 0, W, H, "#4a5568");
  R(0, 20, W, 48, "#0e1426");
  for (let i = 0; i < 26; i++) {
    const x = W - ((i * 23 + T * 55) % (W + 20));
    R(x, 30 + ((i * 13) % 32), 1 + (i % 2), 1, i % 4 ? "#ffd98a" : "#ffffff");
  }
  for (let x = 0; x < W; x += 40) R(x, 20, 3, 48, "#3b4455");
  R(0, 18, W, 3, "#9aa4b4"); R(0, 67, W, 3, "#9aa4b4");
  R(24, 66, 72, 20, "#3a5a8a"); R(24, 66, 72, 3, "#4a6a9a");
  R(24, 86, 72, 8, "#2f4a72");
  R(0, 100, W, H - 100, "#2a2f3a");
  for (let x = 0; x < W; x += 8) R(x, 100, 4, 1, "#3a3f4a");
}
function bgCheckin(st) {
  R(0, 0, W, 62, "#dfe6ea");
  for (let x = 0; x < W; x += 24) R(x, 0, 1, 62, "#cfd8de");
  R(62, 14, 40, 12, "#2b5d8a");
  for (let i = 0; i < 6; i++) R(66 + i * 6, 18, 4, 4, "#fff");
  tiles(62, H, "#c7ced3", "#d5dbdf");
  R(102, 60, 18, 8, "#333");
  for (let x = 102 + ((T * 20) % 4); x < W; x += 4) R(x, 63, 1, 2, "#555");
  R(60, 62, 44, 18, "#4a6e8c"); R(60, 62, 44, 3, "#6a8eac");
  if (st.bag) drawThing("bag", st.bag[0], st.bag[1]);
}
const SHOPS = [
  { id: "cafe", x: 2, c: "#8a5a32", icon: "☕", name: "Café", reply: "Sorry, we only have sugar." },
  { id: "shop", x: 31, c: "#3d6fb6", icon: "🛍️", name: "Shop", reply: "No salt here, mate." },
  { id: "book", x: 60, c: "#4f8a3e", icon: "📚", name: "Bookshop", reply: "...this is a bookshop." },
  { id: "rest", x: 89, c: "#c84a3a", icon: "🍽️", name: "Restaurant", reply: "Salt? Of course, here you go." }
];
function bgFoodCourt() {
  R(0, 0, W, 66, "#dfe6ea");
  for (const s of SHOPS) {
    R(s.x, 14, 29, 48, "#b8c0c6"); R(s.x + 2, 30, 25, 32, "#f4efe4");
    for (let i = 0; i < 6; i++) R(s.x + i * 5, 14, 5, 10, i % 2 ? s.c : "#fff6e0");
    R(s.x, 24, 29, 2, "#555");
    R(s.x + 4, 48, 21, 6, "#8a5a32");
  }
  tiles(66, H, "#c7ced3", "#d5dbdf");
  R(6, 108, 30, 3, "#8a5a32"); R(6, 111, 30, 1, "#6a4a32"); R(8, 111, 2, 13, "#6a4a32"); R(32, 111, 2, 13, "#6a4a32");
  R(6, 124, 30, 3, "#8a5a32"); R(8, 127, 2, 6, "#4a3222"); R(32, 127, 2, 6, "#4a3222");
}
function bgUpstairs(st) {
  R(0, 0, W, H, "#cfd6dc");
  R(6, 6, W - 12, 44, "#0e1426");
  for (let x = 6; x < W - 6; x += 18) R(x, 6, 2, 44, "#9aa4b4");
  if (Math.floor(T * 1.5) % 2) R(30 + ((T * 8) % 60), 22, 2, 1, "#e0303a");
  R(0, 74, W, 6, "#8a8f96"); R(0, 74, W, 1, "#b0b6bc");
  R(0, 62, W, 1, "#9aa4b4");
  for (let x = 2; x < W; x += 6) R(x, 62, 1, 12, "#9aa4b4");
  R(56, 60, 18, 8, "#3a5a8a"); R(56, 66, 18, 4, "#2f4a72"); R(57, 70, 1, 4, "#333"); R(72, 70, 1, 4, "#333");
  R(0, 80, W, 70, "#b8c0c6");
  R(10, 88, 30, 12, "#1b1b22"); for (let i = 0; i < 4; i++) R(12, 90 + i * 2.5, 20, 1, "#ffcf6e");
  tiles(110, 150, "#c7ced3", "#d5dbdf");
  for (const t of st.people) {
    R(t.x, t.y - 6, 3, 2, "#1b1414"); R(t.x, t.y - 4, 3, 3, t.c);
    R(t.x + (Math.floor(T * 6 + t.x) % 2), t.y - 1, 1, 1, "#333"); R(t.x + 2 - (Math.floor(T * 6 + t.x) % 2), t.y - 1, 1, 1, "#333");
    if (t.bag) R(t.x + (t.v > 0 ? -3 : 4), t.y - 3, 2, 3, t.bag);
  }
  R(0, 150, W, H - 150, "#a9b1b8");
}

async function level5() {
  // Train
  S.bg = bgTrain;
  const la = person("lamarY", 52, 94); la.sitting = true;
  const fh = person("fhaid", 68, 94); fh.sitting = true;
  S.fg = () => drawThing("bag", 88, 96);
  await fadeTo(0);
  await say("", "London. The night train to Gatwick.");
  await say("", "*Next stop: Gatwick Airport.*");
  await fadeTo(1);

  // Check-in
  actors = []; S.fg = null;
  const ci = { bag: null };
  S.bg = () => bgCheckin(ci);
  const la2 = person("lamarY", -6, 120), fh2 = person("fhaid", -16, 124);
  await fadeTo(0);
  hint("Tap the check-in desk");
  await tapZone([{ id: "desk", x: 56, y: 50, w: 64, h: 40 }]); hint(null);
  await Promise.all([walkTo(la2, 64, 96), walkTo(fh2, 50, 100)]);
  ci.bag = [72, 92];
  await wait(0.3);
  await tween(ci.bag, 1, 70, 0.6);
  await tween(ci.bag, 0, 112, 0.5);
  await tween(ci.bag, 0, 130, 1.2);
  ci.bag = null;
  la2.icon = "sick";
  await say("Lamar", "I don't feel good...");
  await say("Fhaid", "Sit down. I'll find you some salt.");
  await fadeTo(1);

  // Salt quest
  actors = [];
  S.bg = bgFoodCourt;
  SHOPS.forEach((s) => label(s.icon + " " + s.name, s.x + 14.5, 34));
  const la3 = person("lamarY", 20, 126); la3.sitting = true; la3.icon = "sick";
  const fh3 = person("fhaid", 44, 132);
  await fadeTo(0);
  hint("Tap a shop to ask for salt");
  while (true) {
    const id = await tapZone(SHOPS.map((s) => ({ id: s.id, x: s.x, y: 10, w: 29, h: 60 })));
    hint(null);
    const s = SHOPS.find((q) => q.id === id);
    await walkTo(fh3, s.x + 14, 72);
    await say(s.name, s.reply);
    if (id === "rest") break;
    hint("Keep looking...");
  }
  fh3.carry = "salt";
  hint("Bring it back to Lamar");
  await tap(); hint(null);
  await walkTo(fh3, 44, 132);
  fh3.carry = null;
  la3.icon = "salt"; await wait(1.1);
  la3.icon = "heart";
  await say("", "Salt delivered. She feels a little better.");
  await fadeTo(1);

  // Second floor
  actors = []; fx.innerHTML = "";
  const up = { people: [] };
  const cols = ["#e8455f", "#3d6fb6", "#4f8a3e", "#f2c94c", "#8a5a32", "#6b2f8a", "#222", "#ff8fab"];
  for (let i = 0; i < 16; i++) up.people.push({ x: rand(0, W), y: rand(118, 148), v: pick([-1, 1]) * rand(6, 14), c: pick(cols), bag: Math.random() < 0.5 ? pick(cols) : null });
  hooks.push((dt) => { for (const t of up.people) { t.x += t.v * dt; if (t.x > W + 4) t.x = -4; if (t.x < -4) t.x = W + 4; } });
  S.bg = () => bgUpstairs(up);
  const la4 = person("lamarY", -6, 74), fh4 = person("fhaid", -16, 74);
  await fadeTo(0);
  hint("Tap the chair upstairs");
  await tapZone([{ id: "chair", x: 40, y: 50, w: 50, h: 34 }]); hint(null);
  await Promise.all([walkTo(la4, 60, 74), walkTo(fh4, 70, 74)]);
  la4.sitting = fh4.sitting = true;
  await wait(1.5);
  await say("", "The second floor. Watching everyone below, just the two of us.");
  la4.icon = fh4.icon = "heart";
  await wait(2);
}

/* ---------- 6. Long distance ---------- */
function bgTwoRooms() {
  const room = (y0, wall, floor, isK) => {
    R(0, y0, W, 50, wall);
    planks(y0 + 50, y0 + 74, floor, "#00000022");
    R(0, y0 + 74, W, 2, "#000");
    R(70, y0 + 20, 34, 22, "#222");
    const tc = ["#7fc8f8", "#ff8fab", "#ffcf6e", "#9be7b0"][Math.floor(T * 1.2) % 4];
    R(72, y0 + 22, 30, 18, tc);
    R(76, y0 + 30, 8, 8, "#fff6e0"); R(88, y0 + 28, 8, 10, "#3b2412");
    R(82, y0 + 42, 10, 3, "#333");
    if (isK) couch(12, y0 + 44, 40, "#3f6f8f", "#356080");
    else { R(10, y0 + 46, 46, 20, "#f7c6d4"); R(10, y0 + 46, 46, 6, "#fff2f5"); }
  };
  room(0, "#d9c7a7", "#a77a52", true);
  room(76, "#f1dcc4", "#d8b48a", false);
  R(0, 152, W, H - 152, "#2a1a24");
}

async function level6() {
  S.bg = bgTwoRooms;
  const fh = person("fhaid", 32, 69); fh.sitting = true;
  const la = person("lamarY", 34, 144); la.sitting = true; la.icon = "phone";
  label("Kuwait 🇰🇼", 22, 2); label("Jeddah 🇸🇦", 22, 78);
  await fadeTo(0);
  await say("", "Far apart again. Same shows, different cities.");
  await say("", "Time for a very fair quiz.");
  la.icon = null;
  const Q = [
    { q: "What does Fhaid love most on our calls?",
      a: [{ t: "Hearing all my \"TED talks\" 🎤", reply: "Correct. Front row seat, every time." }, { t: "Hanging up", run: true }] },
    { q: "Who misses the other more?",
      a: [{ t: "Fhaid", reply: "Correct. Obviously." }, { t: "Lamar", run: true }] },
    { q: "Who is the prettiest girl in the world?",
      a: [{ t: "Lamar", reply: "Correct. There's a whole research paper proving it." }, { t: "Someone else", run: true }] },
    { q: "How much does Fhaid love Lamar?",
      a: [{ t: "A little", run: true }, { t: "A lot", run: true }, { t: "More than every kilometer in this game", reply: "Correct. And it keeps going up." }] }
  ];
  for (let i = 0; i < Q.length; i++) {
    hud(`Question ${i + 1}/${Q.length}`);
    const k = await choose("Quiz", Q[i].q, Q[i].a);
    await say("Quiz", Q[i].a[k].reply);
  }
  hud(null);
  fh.icon = la.icon = "heart";
  await say("Quiz", "100%. Suspicious, but allowed.");
}

/* ---------- 7. Kuwait → Doha, then the credits ---------- */
function bgDesert(st) {
  const o = st.off;
  R(0, 0, W, H, "#e3c58c");
  for (let i = 0; i < 22; i++) {
    const y = ((i * 37 + o) % (H + 20)) - 10;
    const x = i % 2 ? 2 + ((i * 13) % 18) : 96 + ((i * 7) % 18);
    R(x, y, 7, 2, "#cfae72"); R(x + 2, y - 1, 3, 1, "#f0d8a6");
  }
  R(28, 0, 64, H, "#4a4650");
  R(29, 0, 1, H, "#f2c94c"); R(90, 0, 1, H, "#f2c94c");
  for (let y = (o % 20) - 20; y < H; y += 20) { R(49, y, 2, 10, "#e8e0c8"); R(70, y, 2, 10, "#e8e0c8"); }
  const sy = ((o * 1) % 420) - 40;
  R(100, sy, 14, 8, "#2f7a4a"); R(106, sy + 8, 1, 8, "#777"); R(102, sy + 3, 10, 1, "#fff");
}
function desertSky(st) {
  const p = st.prog / 40;
  if (p > 0.35) { ctx.globalAlpha = Math.min(0.28, (p - 0.35) * 1.2); R(0, 0, W, H, "#ff7a2f"); ctx.globalAlpha = 1; }
  if (p > 0.6) {
    ctx.globalAlpha = Math.min(0.6, (p - 0.6) * 2); R(0, 0, W, H, "#0a0c28"); ctx.globalAlpha = 1;
    ctx.globalAlpha = Math.min(0.35, (p - 0.6)); ctx.fillStyle = "#fff3c0";
    ctx.beginPath(); ctx.moveTo(st.x - 6, 154); ctx.lineTo(st.x + 6, 154); ctx.lineTo(st.x + 14, 110); ctx.lineTo(st.x - 14, 110); ctx.fill();
    ctx.globalAlpha = 1;
  }
}
function bgCity(st) {
  const o = st.off;
  R(0, 0, W, H, "#16142a");
  for (const side of [0, 94]) {
    for (let y = ((o * 0.9) % 44) - 44, i = 0; y < H + 44; y += 44, i++) {
      R(side + 2, y, 22, 40, ["#2b2846", "#332f52", "#262342"][i % 3]);
      for (let wy = 3; wy < 38; wy += 5) for (let wx = 3; wx < 20; wx += 5)
        if ((wx * 7 + wy * 3 + i) % 4) R(side + 2 + wx, y + wy, 2, 2, (wx + wy + i) % 3 ? "#ffd98a" : "#7fc8f8");
    }
  }
  R(26, 0, 68, H, "#2c2a35");
  for (let y = (o % 20) - 20; y < H; y += 20) { R(48, y, 2, 10, "#8f8a7a"); R(70, y, 2, 10, "#8f8a7a"); }
  for (let y = (o % 50) - 50; y < H; y += 50) { glow(27, y, 6, "#ffe9a8", 0.1); glow(93, y + 25, 6, "#ffe9a8", 0.1); R(26, y, 2, 2, "#ffe9a8"); R(92, y + 25, 2, 2, "#ffe9a8"); }
}

async function level7() {
  S.bg = () => bgDesert({ off: 0 });
  S.fg = () => drawSukar(60, 160, false);
  await fadeTo(0);
  await say("", "Kuwait. Lamar is in Doha. 8 hours of road between them.");
  await say("Fhaid", "Sukar is ready.");
  hint("Tap left or right to switch lanes. Watch out for camels!");
  const lines = ["Still worth it", "Thinking about you", "Almost there?", "Sukar says hi"];
  const cfg = {
    lanes: [39, 60, 81], carY: 170, speed: 80, gap: [0.55, 0.9], dur: 40,
    car: (x, y) => drawSukar(x, y, false),
    bg: bgDesert, top: desertSky,
    good: ["fuel", "note"],
    pick: () => (Math.random() < 0.5 ? pick(["fuel", "note"]) : pick(["camel", "cone", "camel"])),
    onGood: (st) => { if (Math.random() < 0.4) floatText(pick(lines), st.x, 140); },
    onBad: (st, it) => { st.prog = Math.max(0, st.prog - 1.5); floatText(it.k === "camel" ? "Camel!! 🐪" : "Careful!!", st.x, 140); },
    tick: (st) => {
      if (st.prog > 1.5) hint(null);
      const hr = Math.min(8, Math.floor((st.prog / 40) * 8) + 1);
      hud(`🛣️ Hour ${hr} of 8 · ${Math.round((st.prog / 40) * 100)}%`);
    },
    isDone: (st) => st.prog >= 40
  };
  const st = await drive(cfg);
  hud(null);
  await fadeTo(1);

  // Doha: she gets in
  S.top = null;
  const city = { off: 0 };
  S.bg = () => bgCity(city);
  let two = false;
  S.fg = () => drawSukar(60, 120, two);
  const la = person("lamarY", 86, 124);
  await fadeTo(0);
  await say("", "Doha. Night.");
  await say("Fhaid", "8 hours. Worth it.");
  la.icon = "heart";
  await wait(0.8);
  la.icon = null;
  await walkTo(la, 66, 124);
  la.hidden = true; two = true;
  await wait(0.6);

  // Credits drive
  const cr = $("credits");
  cr.innerHTML = `<div class="roll">${CREDITS}</div>`;
  cr.style.setProperty("--h", wrap.clientHeight + "px");
  let carY = 120, si = 0, sT = 0;
  hud("🎵 " + SONGS[0]);
  S.fg = () => drawSukar(60, carY, true);
  hooks.push((dt) => {
    city.off += 55 * dt; carY += (170 - carY) * dt * 0.8;
    sT += dt; if (sT > 3.5) { sT = 0; si = (si + 1) % SONGS.length; hud("🎵 " + SONGS[si]); }
  });
  await until((done) => {
    const roll = cr.querySelector(".roll");
    roll.addEventListener("animationend", done);
    hint("Tap to skip");
    setTimeout(() => hint(null), 2500);
    tapFn = () => { tapFn = null; done(); };
  });
}

/* =====================================================================
   MENUS
   ===================================================================== */
const DONE_KEY = "ourstory-v2";
let doneSet = JSON.parse(localStorage.getItem(DONE_KEY) || "[]");
const RUNS = [level1, level2, level3, level4, level5, level6, level7];

function panel(html) { P.innerHTML = `<div class="card box">${html}</div>`; P.classList.remove("hidden"); }

function idleBg() {
  S.bg = () => bgBristol(0);
  const f = person("fhaid", 46, 93); f.sitting = true; f.icon = "heart";
  const l = person("lamarY", 72, 93); l.sitting = true;
  fade = 0.45;
}

function showTitle() {
  reset(); idleBg();
  panel(`
    <p class="tag">Made for A7la wa7da</p>
    <h1>Our Story</h1>
    <p>A little game in 7 levels.</p>
    <button class="btn" onclick="showMap()">Start ❤️</button>
    <a class="btn alt" href="index.html">Back to menu</a>`);
}

function showMap() {
  reset(); idleBg();
  const next = LEVELS.findIndex((_, i) => !doneSet.includes(i));
  const rows = LEVELS.map((lv, i) => {
    const open = i === 0 || doneSet.includes(i - 1) || doneSet.includes(i);
    return `<button class="lvl ${open ? "" : "locked"} ${i === next ? "next" : ""}" ${open ? `onclick="play(${i})"` : ""}>
      <span class="ic">${open ? lv.icon : "🔒"}</span>
      <span>${lv.title}<small>Level ${i + 1} · ${lv.place}</small></span>
      <span class="ok">${doneSet.includes(i) ? "✅" : ""}</span></button>`;
  }).join("");
  panel(`<h2>Level select</h2>${rows}<a class="btn alt" href="index.html">Back to menu</a>`);
}

async function play(i) {
  reset();
  fade = 1;
  $("quit").classList.remove("hidden");
  const g = gen;
  await RUNS[i]();
  if (g !== gen) return;
  if (!doneSet.includes(i)) { doneSet.push(i); localStorage.setItem(DONE_KEY, JSON.stringify(doneSet)); }
  if (i === LEVELS.length - 1) return showFinal();
  showMemory(i);
}

function showMemory(i) {
  const m = LEVELS[i].memory;
  $("quit").classList.add("hidden");
  hud(null); hint(null);
  confetti(40);
  panel(`
    <p class="tag">Memory unlocked</p>
    <div class="big">${m.emoji}</div>
    <h2>${m.title}</h2>
    <p class="tag">${m.route}</p>
    <p class="story">${m.text}</p>
    <button class="btn" onclick="play(${i + 1})">Next level →</button>
    <button class="btn alt" onclick="showMap()">Level select</button>`);
}

function showFinal() {
  reset();
  const city = { off: 0 };
  S.bg = () => bgCity(city);
  S.fg = () => drawSukar(60, 170, true);
  hooks.push((dt) => { city.off += 40 * dt; });
  fade = 0.35;
  confetti(80);
  panel(`
    <div class="big">❤️</div>
    <h2>${FINAL_LINE_1}</h2>
    <h1>${FINAL_LINE_2}</h1>
    <button class="btn" onclick="showMap()">Level select</button>
    <a class="btn alt" href="index.html">Back to menu</a>`);
}

$("quit").onclick = showMap;
showTitle();
