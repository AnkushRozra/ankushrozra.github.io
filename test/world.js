// A working day as a small world. Without WebGL the page stays a plain list of the same text.
import * as T from "three";
import { RoundedBoxGeometry } from "/world/vendor/RoundedBoxGeometry.js";

const $ = (s) => document.querySelector(s);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const canvas = $("#scene");
let gl;
try { gl = new T.WebGLRenderer({ canvas, antialias: true }); } catch { /* plain page */ }
if (gl) start(); else window.fold?.ready();

function start() {
const world = window.world = { busy: false };
document.documentElement.classList.add("live");
const rand = ((s) => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296)(7);
const lerp = T.MathUtils.lerp, clamp = T.MathUtils.clamp;

// ------------------------------------------------------------- small helpers
gl.shadowMap.enabled = true;
gl.shadowMap.type = T.PCFSoftShadowMap;
gl.toneMapping = T.NeutralToneMapping;
const scene = new T.Scene();
const mats = {};
const mat = (c, glow = 0) => (mats[c + "|" + glow] ??= new T.MeshStandardMaterial({ color: c, roughness: .85, emissive: glow ? c : 0, emissiveIntensity: glow }));
const own = (c, glow = 0) => new T.MeshStandardMaterial({ color: c, roughness: .8, emissive: c, emissiveIntensity: glow });
const put = (geo, m, x, y, z, parent = scene) => {
  const o = new T.Mesh(geo, typeof m === "string" ? mat(m) : m);
  o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o;
};
const box = (w, h, d, m, x, y, z, p, r = .07) => put(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m, x, y, z, p);
const cyl = (a, b, h, m, x, y, z, p, n = 20) => put(new T.CylinderGeometry(a, b, h, n), m, x, y, z, p);
const ball = (r, m, x, y, z, p) => put(new T.SphereGeometry(r, 20, 14), m, x, y, z, p);
const group = (x, z, ry = 0) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); return g; };
const drawn = (w, h, paint) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; paint(c.getContext("2d"), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
};
const face = (w, h, map, x, y, z, p, glow = 0) => {
  const m = new T.MeshStandardMaterial({ map, roughness: .9, emissive: glow ? 0xffffff : 0, emissiveMap: glow ? map : null, emissiveIntensity: glow });
  return put(new T.PlaneGeometry(w, h), m, x, y, z, p);
};
// Things that ease towards a goal: tween(ms, t => ...)
const tweens = new Set();
const tween = (ms, fn, delay = 0) => { if (still) { fn(1); return; } tweens.add({ t: -delay, ms, fn }); };
const ease = (t) => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
const back = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;

// ------------------------------------------------------------------- island
const slab = (w, d, r, h, m, y) => {
  const s = new T.Shape(), a = w / 2, b = d / 2;
  s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b);
  s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
  const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: .35, bevelThickness: .35, bevelSegments: 4, curveSegments: 20 });
  g.rotateX(-Math.PI / 2); return put(g, m, 0, y, 1);
};
slab(31, 31, 7, 1.1, "#8ccb7a", -1.45);
slab(30, 30, 7, 1.6, "#a7744d", -3.6).castShadow = false;
slab(27, 27, 7, 1.2, "#8a5c3c", -5.2).castShadow = false;

const walk = new T.CatmullRomCurve3([[-14, 13.4], [-11.4, 9.6], [-7.2, 6.6], [-4.7, 3], [-4.4, -1], [-3.4, -3.3], [-.6, -3.7], [3.4, -3.4], [7.4, -2.2], [10.4, .6], [10.7, 4.2], [10, 8.2], [6.6, 10.9], [2.6, 11.9]].map(([x, z]) => new T.Vector3(x, 0, z)));
{ // the path
  const n = 160, pos = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const p = walk.getPointAt(i / n), t = walk.getTangentAt(i / n), w = .85;
    pos.push(p.x - t.z * w, .025, p.z + t.x * w, p.x + t.z * w, .025, p.z - t.x * w);
    if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = mat("#f3ead6"); m.side = T.DoubleSide; put(g, m, 0, 0, 0).castShadow = false;
}

const people = [];
const skins = ["#8d5a3b", "#c48a62", "#a56c48", "#e0ac82"], hairs = ["#1c1512", "#2c1d15", "#3a2a20"];
function person(x, z, ry, shirt, parent = scene, sit = false) {
  const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  const legs = [-.14, .14].map((dx) => { const l = new T.Group(); l.position.set(dx, .55, 0); g.add(l); put(new T.CapsuleGeometry(.11, .34, 4, 10), "#23413a", 0, -.26, 0, l); if (sit) l.rotation.x = -1.4; return l; });
  const top = new T.Group(); top.position.y = .55; g.add(top);
  put(new T.CapsuleGeometry(.27, .42, 6, 14), shirt, 0, .42, 0, top);
  const arms = [-.34, .34].map((dx) => { const a = new T.Group(); a.position.set(dx, .66, 0); top.add(a); put(new T.CapsuleGeometry(.085, .34, 4, 8), shirt, 0, -.2, 0, a); a.rotation.x = sit ? -1.1 : 0; return a; });
  const skin = skins[people.length % 4];
  ball(.27, skin, 0, 1.13, 0, top);
  const hair = put(new T.SphereGeometry(.29, 18, 12, 0, Math.PI * 2, 0, 1.55), hairs[people.length % 3], 0, 1.16, -.03, top); hair.rotation.x = -.35;
  const o = { g, top, legs, arms, seed: rand() * 9 }; people.push(o); return o;
}
// Speech bubbles that always face the viewer: ? ! ... while things are unclear, a tick once they are not.
const bubbleMap = {};
const bubbleArt = (sign) => (bubbleMap[sign] ??= drawn(160, 176, (c) => {
  c.fillStyle = sign === "ok" ? "#2f9e58" : sign === "!" ? "#e4432f" : "#ffffff"; c.beginPath(); c.roundRect(8, 8, 144, 124, 42); c.fill(); c.beginPath(); c.moveTo(56, 124); c.lineTo(80, 170); c.lineTo(104, 124); c.fill();
  c.fillStyle = c.strokeStyle = sign === "?" || sign === "…" ? "#10201a" : "#ffffff"; c.lineWidth = 17; c.lineCap = c.lineJoin = "round";
  if (sign === "ok") { c.beginPath(); c.moveTo(46, 72); c.lineTo(71, 96); c.lineTo(114, 46); c.stroke(); } else { c.font = "700 104px Geist, Segoe UI, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(sign, 80, sign === "…" ? 50 : 76); }
}));
const say3d = (p, sign) => { const s = new T.Sprite(new T.SpriteMaterial({ map: bubbleArt(sign), toneMapped: false })); s.scale.set(.72, .79, 1); s.position.y = 2.42; p.g.add(s); p.bubble = s; p.mess = true; };
const calm = (p, delay) => tween(300, (t) => { if (t === 1) { p.mess = false; p.bubble.material.map = bubbleArt("ok"); tween(400, (k) => { p.bubble.scale.set(.72 * (1 - k), .79 * (1 - k), 1); if (k === 1) p.bubble.visible = false; }, 1700); } }, delay);
// Walk a person to a spot in their room and turn them to face something.
const stroll = (p, x, z, face, delay, ms = 1100) => {
  const f = p.g.position.clone(), way = Math.atan2(x - f.x, z - f.z), sat = p.legs[0].rotation.x;
  tween(ms, (t) => { const k = ease(t), s = Math.sin(t * 16) * .55 * (t < 1); p.g.position.x = lerp(f.x, x, k); p.g.position.z = lerp(f.z, z, k); p.g.rotation.y = t < .9 ? way : face; const l = sat * Math.max(0, 1 - t * 5); p.legs[0].rotation.x = l + s; p.legs[1].rotation.x = l - s; p.arms.forEach((a) => { a.rotation.x = 0; }); }, delay);
};
const tree = (x, z, s = 1) => { const g = group(x, z); g.scale.setScalar(s); cyl(.12, .17, .9, "#7b5236", 0, .45, 0, g); ball(.75, "#3f9a5f", 0, 1.5, 0, g); ball(.55, "#57b06f", .35, 2, .15, g); ball(.42, "#2f8450", -.42, 1.75, .25, g); };
[[-13.5, 5.6, 1.1], [-13.4, 1.8, .9], [-13, -9.5, 1.3], [-10.8, -11.3, 1], [-6, -10.8, 1.2], [4, -11.8, 1.1], [13.2, -10.2, 1.3], [13.6, 1.6, .9], [13.3, 11, 1.2], [10.6, 13.8, 1], [-3.4, 13.9, 1.1], [-7.6, 12.8, .9], [-3.6, 5.6, .8], [5.6, 1, .75], [-1.6, .2, .7]].forEach((t) => tree(...t));
const lamps = [[-9.6, 6.4], [-2.6, -1.9], [5.3, -1.7], [12.2, 6.4], [6.4, 12.7], [-6.2, 3]].map(([x, z]) => {
  const g = group(x, z); cyl(.06, .09, 2.1, "#23413a", 0, 1.05, 0, g); return ball(.22, own("#ffe9a8", 0), 0, 2.25, 0, g).material;
});

// ------------------------------------------------------------------- places
const spots = [];
const place = (id, x, z) => { const g = group(x, z); g.userData.stop = id; spots[id] = g; return g; };
const walls = [];
const room = (g, floor, wall, w = 7, d = 6.4, h = 3.3) => {
  box(w, .3, d, floor, 0, .1, 0, g, .12);
  const far = new T.Group(), left = new T.Group(); g.add(far, left); walls.push({ far, left });
  box(w, h, .22, wall, 0, .15 + h / 2, -d / 2 + .11, far, .05);
  box(.22, h, d, wall, -w / 2 + .11, .15 + h / 2, 0, left, .05);
  return { far, left };
};

// 0. The way in: one marker for each step in the career
const career = [
  ["2018", "Business Analyst at WBO Solutions. I turned client needs into specifications and user flows."],
  ["2019", "Project Coordinator at Tech Prastish, delivering client projects."],
  ["2022", "Promoted to Assistant Project Manager."],
  ["2023", "Promoted to Project Manager: scoping, estimates, Agile teams and the client's main contact."],
  ["2026", "Product Manager, owning an AI-powered, no-code product."],
];
const way = place(0, -9.7, 9.4);
const markers = career.map(([year], i) => {
  const h = 1 + i * .5, g = new T.Group(); g.position.set(-3.1 + i * 1.45, 0, -.9 - i * 1.02); way.add(g);
  const m = own("#ffffff", 0); box(1.12, h, .5, m, 0, h / 2, 0, g, .1);
  const label = drawn(256, 128, (c) => { c.fillStyle = "#07382b"; c.font = "600 92px Geist, Segoe UI, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(year, 128, 66); });
  const f = face(.92, .46, label, 0, h - .36, .262, g); f.material.transparent = true; f.castShadow = false;
  const f2 = f.clone(); f2.position.z = -.262; f2.rotation.y = Math.PI; g.add(f2);
  g.rotation.y = .45; g.userData.year = i; return { g, m };
});
const showYear = (i) => {
  markers.forEach(({ m }, k) => m.color.set(k === i ? "#c6f26b" : "#ffffff"));
  document.querySelectorAll("#years button").forEach((b, k) => b.setAttribute("aria-pressed", k === i));
  $("#career").textContent = career[i][1];
};
career.forEach(([y], i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = y; b.onclick = () => showYear(i); $("#years").append(b); });

// 1. Stand-up
const stand = place(1, -9.4, -2.2);
const standWall = room(stand, "#e9c46a", "#f7f3e8");
box(.12, 2, 4.2, "#ffffff", -3.2, 2, .2, standWall.left);
const tasks = [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0]].map(([c, r], i) => box(.07, .42, .9, own(["#ff8a5c", "#5cb8e4", "#c6f26b", "#f7c948", "#5cb8e4"][i]), -3.09, 2.5 - r * .62, 1.55 - c * 1.35, standWall.left, .03));
const crew = [[-1.2, -1.7, .5], [.7, -2, -.2], [2, -.8, -1.1], [-1.9, .2, 1.3], [-.9, 1.7, 2.3]].map(([x, z, r], i) => person(x, z, r, ["#e76f51", "#2a9d8f", "#457b9d", "#f4a261", "#8ab17d"][i], stand));
crew.forEach((p) => { p.g.position.y = .25; });
crew.forEach((p, i) => say3d(p, ["?", "!", "…", "?", "?"][i]));
tasks.forEach((c, i) => { c.userData.neat = c.position.clone(); c.position.y += (rand() - .5) * .5; c.position.z += (rand() - .5) * .5; c.rotation.x = (rand() - .5) * 1.5; });
const knot = put(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 15 }, () => new T.Vector3((rand() - .5) * 2.7, (rand() - .5) * 1.1, (rand() - .5) * 2.7)), true), 220, .045, 7, true), own("#e4432f", .25), 0, 1.15, -.2, stand);

// 2. Planning wall
const plan = place(2, -.4, -8.4);
const planWall = room(plan, "#7cc0d8", "#f7f3e8", 7.4);
box(5.9, 2.5, .1, "#ffffff", .2, 1.95, -2.92, planWall.far);
["Now", "Next", "Later"].forEach((w, i) => face(1.3, .42, drawn(256, 84, (c) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, 256, 84); c.fillStyle = "#10201a"; c.font = "600 58px Geist, Segoe UI, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(w, 128, 44); }), -1.65 + i * 1.9, 2.92, -2.86, planWall.far));
const cards = Array.from({ length: 9 }, (_, i) => {
  const c = box(1.35, .42, .06, ["#ff8a5c", "#f7c948", "#5cb8e4"][i % 3], 0, 0, -2.8, plan, .03);
  c.userData.tidy = [-1.65 + (i % 3) * 1.9, 2.4 - Math.floor(i / 3) * .55, 0];
  Object.assign(c.userData, { a: i / 9 * 6.28, r: 1.35 + rand() * 1.1, y: 1.5 + rand() * 1.7, v: .55 + rand() * .35 }); return c;
});
box(2.6, .14, 1.3, "#b98256", .9, .95, .6, plan); [[-.1, .2], [1.9, .2], [-.1, 1], [1.9, 1]].forEach(([x, z]) => cyl(.06, .06, .8, "#23413a", x, .55, z, plan));
const planners = [person(2.7, .5, -1.5, "#9b5de5", plan), person(-2.5, -1.2, 1.4, "#2a9d8f", plan), person(1.2, 2.2, 2.9, "#e76f51", plan)];
planners.forEach((p, i) => { p.g.position.y = .25; say3d(p, ["?", "!", "?"][i]); });

// 3. Build floor
const build = place(3, 8.8, -7.6);
room(build, "#9fd6c2", "#214d41", 7.6, 7);
const codeMap = (k) => drawn(256, 160, (c) => {
  c.fillStyle = "#0b2a22"; c.fillRect(0, 0, 256, 160);
  if (k % 2) for (let i = 0; i < 12; i++) { const h = 18 + rand() * 50, y = 90 - i * 4 + rand() * 24 - h / 2; c.fillStyle = rand() > .4 ? "#c6f26b" : "#ff8a5c"; c.fillRect(16 + i * 19, y, 10, h); c.fillRect(20 + i * 19, y - 9, 2, h + 18); }
  else for (let i = 0; i < 8; i++) { c.fillStyle = ["#c6f26b", "#7cc0d8", "#ffffff", "#ff8a5c"][Math.floor(rand() * 4)]; c.fillRect(16 + (i % 3) * 16, 14 + i * 17, 50 + rand() * 120, 7); }
});
const devs = [];
[[-2.2, -2], [.1, -2], [2.4, -2], [-2.2, .9]].forEach(([x, z], i) => {
  box(1.9, .12, .95, "#e8d3b0", x, .98, z, build); [-.8, .8].forEach((d) => box(.1, .75, .8, "#23413a", x + d, .6, z, build));
  box(1.05, .7, .08, "#10201a", x, 1.5, z - .3, build); face(.95, .6, codeMap(i), x, 1.5, z - .255, build, .7);
  const p = person(x, z + .85, Math.PI, ["#457b9d", "#e76f51", "#f4a261", "#9b5de5"][i], build, true); p.g.position.y = .25; say3d(p, ["…", "?", "!", "?"][i]); devs.push(p);
});
const pad = cyl(1.25, 1.35, .22, own("#6f8f7d", 0), 1.7, .36, 1.5, build, 36).material;
const parts = [];
for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) {
  const b = box(.42, .42, .3, y === 0 || y === 4 ? "#10201a" : ["#5cb8e4", "#ff8a5c", "#f7c948"][(x + y) % 3], 0, 0, 0, build, .05), a = rand() * 6.28, r = 1.6 + rand() * .7;
  // until people work together, everyone keeps their own little pile
  const n = parts.length, d = n % 4, up = Math.floor(n / 4), at = [[-1.15, -.75], [1.15, -.75], [3.35, -.75], [-1.05, 2.3]][d];
  b.userData.done = [1.7 + (x - 1) * .44, .7 + y * .44, 1.5];
  b.position.set(at[0] + (rand() - .5) * .2, .47 + up * .43, at[1] + (rand() - .5) * .2); b.rotation.y = rand() * 1.5; parts.push(b);
}

// 4. The release gate stands across the path
const gate = place(4, 10.7, 4.4);
[-1.5, 1.5].forEach((x) => box(.5, 3.6, .5, "#07382b", x, 1.8, 0, gate));
box(4, .95, .62, "#07382b", 0, 3.7, 0, gate, .12);
const lights = [-1, 0, 1].map((i) => ball(.27, own(i ? "#2f9e58" : "#f08a24", .9), i * 1.05, 3.7, .42, gate));
const arms = [-1, 1].map((s) => { const a = new T.Group(); a.position.set(s * 1.25, 1.1, 0); gate.add(a); for (let i = 0; i < 4; i++) box(.3, .17, .12, i % 2 ? "#ffffff" : "#e4432f", -s * (.15 + i * .3), 0, 0, a, .03); return a; });

// 5. My own desk
const home = place(5, 2, 7.7);
room(home, "#c98f63", "#1f4d63", 8, 4.6, 4.5);
box(3.4, .12, 1, "#f0dfc2", .4, .95, -1.1, home); [-1.1, 1.9].forEach((x) => box(.1, .75, .85, "#23413a", x, .6, -1.1, home));
box(.85, .05, .55, "#dfe5e2", .4, 1.04, -1, home, .02); const lid = box(.85, .55, .04, "#10201a", .4, 1.3, -1.32, home, .02); lid.rotation.x = -.2;
box(.75, .1, .7, "#e76f51", .4, .72, -.1, home); cyl(.05, .05, .45, "#23413a", .4, .45, -.1, home);
// One screen for each project, filled from the links on the page.
const projects = [...document.querySelectorAll(".links a")].map((a) => ({ name: a.dataset.name, text: a.querySelector("span").textContent, href: a.getAttribute("href") }));
const demos = JSON.parse($("#demos").textContent);
const file = (p, kind) => `assets/demo/${p.name.toLowerCase()}.${kind}`;
const pictures = [];
const shots = projects.map((p, i) => {
  // Each small screen moves between four moments of its demo.
  const map = drawn(640, 400, (c) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, 640, 400); c.fillStyle = "#10201a"; c.font = "600 50px Geist, Segoe UI, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(p.name, 320, 367); });
  const im = new Image(); let at = 0;
  const next = () => { map.image.getContext("2d").drawImage(im, at++ % 4 * 480, 0, 480, 249, 0, 0, 640, 332); map.needsUpdate = true; };
  pictures.push(new Promise((r) => { im.onload = () => { next(); r(); }; im.onerror = r; })); im.src = file(p, "webp");
  const g = new T.Group(); g.position.set((i % 4 - 1.5) * 1.88, i < 4 ? 3.72 : 2.42, -1.92); home.add(g); g.userData = { screen: i, at: g.position.clone() };
  box(1.78, 1.15, .1, "#10201a", 0, 0, 0, g); const m = new T.MeshBasicMaterial({ map, toneMapped: false }); m.color.setScalar(.16); put(new T.PlaneGeometry(1.68, 1.05), m, 0, 0, .056, g).castShadow = false; return Object.assign(g, { m, map, next });
});
let turnNo = 0;
if (!still) setInterval(() => { if (stop === 5 && !end && !document.hidden) { const i = turnNo++ % 8; if (i !== shown) shots[i * 3 % 8].next(); } }, 420);

// The big screen plays the demo; the panel follows along, step by step.
const film = document.createElement("video"); Object.assign(film, { muted: true, loop: true, playsInline: true, preload: "auto" }); film.setAttribute("playsinline", "");
const filmMap = new T.VideoTexture(film); filmMap.colorSpace = T.SRGBColorSpace; filmMap.anisotropy = 8;
const pane = put(new T.PlaneGeometry(1.69, 1.075), new T.MeshBasicMaterial({ map: filmMap, toneMapped: false }), 0, 0, .06, home); pane.castShadow = false; pane.visible = false;
film.addEventListener("playing", () => { if (shown >= 0) { shots[shown].add(pane); pane.visible = true; } });
const close = { look: [2.25, 2.95, 8.05], size: 2.75, tall: 2 }; // where the camera goes for a demo
let step = -1;
const follow = () => { // light up the step that is playing now
  if (shown < 0) return;
  const { steps } = demos[projects[shown].name]; let n = steps.length - 1; while (n > 0 && film.currentTime < steps[n][0]) n--;
  const till = steps[n + 1]?.[0] ?? (film.duration || 1e3); $(".steps").style.setProperty("--p", clamp((film.currentTime - steps[n][0]) / (till - steps[n][0]), 0, 1));
  if (n === step) return; step = n; [...$(".steps").children].forEach((li, k) => { li.classList.toggle("now", k === n); });
};
let shown = -1, lit = false, end = false, dawn = false;
const lightUp = () => { if (lit) return; lit = true; shots.forEach((g, i) => tween(450, (t) => g.m.color.setScalar(lerp(.16, 1, t)), 300 + i * 130)); };
// End of the day: the eight screens flip over to spell it out, and flip back for the projects.
const letters = ["L", "E", "T", "’S", "T", "A", "L", "K"].map((l, i) => drawn(640, 400, (c) => { c.fillStyle = i < 4 ? "#c6f26b" : "#ffffff"; c.fillRect(0, 0, 640, 400); c.fillStyle = "#07382b"; c.font = "700 330px Geist, Segoe UI, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(l, 320, 222); }));
function flip(on) {
  shots.forEach((g, i) => { let turned = false; tween(460, (t) => { if (!turned && t >= .5) { turned = true; g.m.map = on ? letters[i] : g.map; } g.scale.y = Math.max(.02, Math.abs(Math.cos(t * Math.PI))); }, (on ? 550 : 0) + i * 110); });
}
function closing() {
  if (stop !== 5 || end || dawn) return;
  if (shown >= 0) feature(shown);
  end = true; fill = 0; rest = performance.now() + 900; flip(true); show(6);
}
// A new day: everything goes back to how it was in the morning, out of sight, while the camera
// pulls away from the desk and the sun comes up. One move, no reload.
let dayNo = 0, morning;
function remember() {
  const things = [], paint = new Map(), skip = new Set([me.g, idea, pane, ...shots]);
  (function look(o) {
    if (skip.has(o)) return;
    if (o !== scene) things.push([o, o.parent, o.position.clone(), o.rotation.clone(), o.scale.clone(), o.visible]);
    const m = o.material; if (m && !paint.has(m)) paint.set(m, [m.color?.clone(), m.emissive?.clone(), m.emissiveIntensity, m.map]);
    o.children.forEach(look);
  })(scene);
  const text = [1, 2, 3, 4].map((n) => { const s = $(`section[data-stop="${n}"]`); return [s, s.innerHTML]; });
  const glow = beam.intensity, mess = people.map((p) => p.mess), labels = buttons.map((b) => b.getAttribute("aria-label"));
  return () => {
    tweens.clear(); dayNo++;
    for (const [o, parent, p, r, s, v] of things) { if (o.parent !== parent) parent.add(o); o.position.copy(p); o.rotation.copy(r); o.scale.copy(s); o.visible = v; }
    for (const [m, [c, e, n, map]] of paint) { if (c) m.color.copy(c); if (e) m.emissive.copy(e); if (n !== undefined) m.emissiveIntensity = n; if (map !== undefined) m.map = map; }
    beam.intensity = glow; people.forEach((p, i) => { p.mess = mess[i]; }); cards.forEach((c) => { c.userData.set = false; });
    ring.remove(); text.forEach(([s, h]) => { s.innerHTML = h; });
    released = false; done.fill(false); document.querySelectorAll(".solved").forEach((s) => s.classList.remove("solved")); buttons.forEach((b, i) => { b.classList.remove("done"); b.setAttribute("aria-label", labels[i]); });
  };
}
function newDay() {
  if (dawn) return;
  morning(); flip(false); end = lit = false; shots.forEach((g) => tween(400, (t) => g.m.color.setScalar(lerp(1, .16, t)), 900));
  goTo(-1);
  if (still) { u = day[0].u; hour = day[0].t; return; }
  dawn = true; spinTo = Math.round(spin / TURN) * TURN; show(-2);
}
function feature(i) { // bring one screen forward, big enough to read
  if (shown >= 0) { const g = shots[shown], f = g.position.clone(), s = g.scale.x; tween(450, (t) => { g.position.lerpVectors(f, g.userData.at, ease(t)); g.scale.setScalar(lerp(s, 1, ease(t))); }); }
  shown = i === shown ? -1 : i;
  document.querySelectorAll("#shelf button").forEach((b, k) => b.setAttribute("aria-pressed", k === shown));
  $("#feature").hidden = shown < 0; queueMicrotask(() => world.onFeature?.(shown < 0 ? null : projects[shown].name)); pane.visible = false; film.pause(); if (shown < 0) return;
  const shelf = $("#shelf"), tab = shelf.children[shown]; shelf.scrollTo({ left: tab.offsetLeft - (shelf.clientWidth - tab.offsetWidth) / 2, behavior: still ? "auto" : "smooth" });
  const g = shots[shown], f = g.position.clone(), s = g.scale.x, big = new T.Vector3(.25, 2.95, .35); tween(650, (t) => { g.position.lerpVectors(f, big, ease(t)); g.scale.setScalar(lerp(s, 3.1, ease(t))); });
  const p = projects[shown]; $("#feature p").textContent = p.text; $("#feature a").href = p.href; $("#feature a").textContent = "Open " + p.name;
  const { steps, drawn: art } = demos[p.name]; step = -1; $(".drawn").hidden = !art;
  $(".steps").replaceChildren(...steps.map(([t, title, text]) => { const li = document.createElement("li"), b = document.createElement("button"), s = document.createElement("span"); b.type = "button"; b.textContent = title; s.textContent = text; b.onclick = () => { film.currentTime = t + .05; film.play().catch(() => {}); }; li.append(b, s); return li; }));
  $("#feature").parentNode.classList.toggle("last", shown === projects.length - 1);
  film.src = file(p, "mp4"); if (!still) film.play().catch(() => {}); follow();
}
projects.forEach((p, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = p.name; b.setAttribute("aria-pressed", false); b.onclick = () => feature(i); $("#shelf").append(b); });
const night = new T.PointLight("#ffcf8a", 0, 11, 1.4); night.position.set(.6, 3.4, 1.6); home.add(night);

// Clock tower: shows the time, and its light comes on after a release
const tower = group(2.2, 3.6);
box(2, 5, 2, "#f7f3e8", 0, 2.5, 0, tower, .12); box(2.3, .3, 2.3, "#07382b", 0, 5.1, 0, tower); cyl(0, 1.5, 1.3, "#e76f51", 0, 5.9, 0, tower, 4).rotation.y = Math.PI / 4;
const beacon = ball(.34, own("#dfe8dc", 0), 0, 6.75, 0, tower);
const beam = new T.PointLight("#c6f26b", 0, 16, 1.2); beam.position.set(0, 7.2, 0); tower.add(beam);
const dial = drawn(256, 256, (c) => { c.fillStyle = "#fff"; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.lineWidth = 8; c.strokeStyle = "#07382b"; c.stroke(); c.translate(128, 128); for (let i = 0; i < 12; i++) { c.fillStyle = "#07382b"; c.fillRect(-4, -110, 8, i % 3 ? 14 : 26); c.rotate(Math.PI / 6); } });
const hands = [0, Math.PI / 2].map((ry) => {
  const g = new T.Group(); g.rotation.y = ry; tower.add(g);
  const d = put(new T.CircleGeometry(.8, 40), new T.MeshStandardMaterial({ map: dial, emissive: 0xffffff, emissiveMap: dial, emissiveIntensity: .15 }), 0, 4.05, 1.02, g); d.castShadow = false;
  return [[.42, .09], [.64, .055]].map(([l, w]) => { const h = new T.Group(); h.position.set(0, 4.05, 1.06); g.add(h); box(w, l, .03, "#07382b", 0, l / 2 - .05, 0, h, .01); return h; });
});

// ------------------------------------------------------- me, and the idea
const me = person(0, 0, 0, "#c6f26b"); people.pop();
const idea = new T.Group(); scene.add(idea);
const forms = [];
const form = (fn) => { const g = new T.Group(); fn(g); g.visible = false; idea.add(g); forms.push(g); };
form((g) => { // a crumpled sheet with a rough sketch on it
  const s = new T.PlaneGeometry(.82, 1, 5, 6), p = s.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + (rand() - .5) * .07, p.getY(i) + (rand() - .5) * .07, (rand() - .5) * .17);
  const map = drawn(256, 312, (c) => { c.fillStyle = "#fffdf5"; c.fillRect(0, 0, 256, 312); c.strokeStyle = "#1d3a8a"; c.lineWidth = 9; c.lineCap = c.lineJoin = "round"; for (const line of [[[52, 60], [206, 48], [212, 170], [46, 178], [54, 54]], [[78, 90], [180, 82]], [[76, 122], [150, 118]], [[128, 190], [124, 244]], [[104, 224], [124, 250], [148, 222]], [[60, 276], [96, 268], [130, 282], [196, 270]]]) { c.beginPath(); line.forEach(([x, y], k) => c[k ? "lineTo" : "moveTo"](x, y)); c.stroke(); } });
  put(s.toNonIndexed(), new T.MeshStandardMaterial({ map, flatShading: true, side: T.DoubleSide, roughness: 1, emissive: "#ffffff", emissiveMap: map, emissiveIntensity: .3 }), 0, 0, 0, g);
});
form((g) => { box(.62, .62, .05, "#f7c948", 0, 0, 0, g, .02); [.14, 0, -.14].forEach((y, i) => box(.42 - i * .1, .05, .02, "#10201a", -.03 * i, y, .04, g, .01)); });
form((g) => ["#ff8a5c", "#f7c948", "#5cb8e4"].forEach((c, i) => box(.72, .24, .06, c, i * .08 - .08, .29 - i * .29, i * .04, g, .03)));
form((g) => { for (let i = 0; i < 8; i++) box(.25, .25, .25, ["#5cb8e4", "#ff8a5c", "#f7c948"][i % 3], (i & 1 ? .15 : -.15), (i & 2 ? .15 : -.15), (i & 4 ? .15 : -.15), g, .04); });
form((g) => {
  box(.56, .98, .08, "#10201a", 0, 0, 0, g, .07);
  face(.48, .88, drawn(192, 352, (c) => { c.fillStyle = "#0c5a43"; c.fillRect(0, 0, 192, 352); c.fillStyle = "#c6f26b"; c.fillRect(18, 28, 100, 20); c.strokeStyle = "#c6f26b"; c.lineWidth = 9; c.lineJoin = "round"; c.beginPath(); [[18, 180], [56, 140], [92, 162], [132, 98], [174, 76]].forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y)); c.stroke(); c.fillStyle = "#ffffff"; [220, 256].forEach((y) => c.fillRect(18, y, 156, 18)); c.fillStyle = "#c6f26b"; c.fillRect(18, 300, 156, 32); }), 0, 0, .043, g, .7);
});
const bits = Array.from({ length: 70 }, (_, i) => { const b = box(.16, .16, .03, ["#c6f26b", "#ff8a5c", "#5cb8e4", "#f7c948"][i % 4], 0, -20, 0, scene, .01); b.visible = false; return b; });

// ---------------------------------------------------------------- the day
const day = [
  { t: 8.75, name: "Way in", at: [-12.9, 11.6], look: [-9.6, 1.3, 8.6], size: 6.2, turn: 2.6 },
  { t: 9.5, name: "Stand-up", at: [-4.6, -1.4], look: [-9, 1.4, -2], size: 5.8, turn: -1.6, enter: [-8.06, -.76, -2.36] },
  { t: 11, name: "Planning", at: [-.6, -3.7], look: [-.4, 1.4, -7.6], size: 5.8, turn: Math.PI, enter: [-2.3, -6.3, .9] },
  { t: 14.5, name: "Build", at: [7.6, -2.1], look: [8.8, 1.3, -6.6], size: 6.2, turn: Math.PI, enter: [9.3, -4.5, 2.4] },
  { t: 17.5, name: "Go or no-go", at: [10.5, .9], look: [10, 1.9, 3.8], size: 6, turn: 0 },
  { t: 21.5, name: "My desk", at: [2.6, 11.9], look: [2, 2.35, 6.7], size: 4.1, turn: Math.PI, enter: [-1.35, 9.1, 2.5], face: -Math.PI / 4 },
];
for (const d of day) { let best = 1e9; for (let i = 0; i <= 1000; i++) { const p = walk.getPointAt(i / 1000), l = Math.hypot(p.x - d.at[0], p.z - d.at[1]); if (l < best) { best = l; d.u = i / 1000; } } }
const clock = (h) => `${String(Math.floor(h)).padStart(2, "0")}:${String(Math.round(h % 1 * 60)).padStart(2, "0")}`;

// hour, sky, sunlight, sun strength, sky-light strength
const skies = [[8.7, "#bfe6d8", "#ffe2b0", 2.6, 1.5], [11, "#a9dcee", "#fff6e0", 3, 1.7], [14.5, "#a5daf0", "#fff3d6", 3, 1.7], [17.5, "#f4a978", "#ff9a5a", 2.5, 1.15], [19.3, "#35486b", "#8fa4d8", .8, .75], [21.5, "#0d2a33", "#8fb4e0", .55, .5]].map(([h, sky, sun, a, b]) => ({ h, sky: new T.Color(sky), sun: new T.Color(sun), a, b }));
scene.background = new T.Color();
const sun = new T.DirectionalLight(); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
Object.assign(sun.shadow.camera, { left: -23, right: 23, top: 23, bottom: -23, near: 1, far: 90 }); scene.add(sun, sun.target);
const air = new T.HemisphereLight("#ffffff", "#7fa98f", 1); scene.add(air);
function light(h, clockHour = h) {
  let i = 0; while (i < skies.length - 2 && h > skies[i + 1].h) i++;
  const a = skies[i], b = skies[i + 1], k = clamp((h - a.h) / (b.h - a.h), 0, 1);
  scene.background.lerpColors(a.sky, b.sky, k); sun.color.lerpColors(a.sun, b.sun, k); sun.intensity = lerp(a.a, b.a, k); air.intensity = lerp(a.b, b.b, k);
  const s = clamp((h - 7) / 12, 0, 1) * Math.PI; sun.position.set(-Math.cos(s) * 26 + 6, 12 + Math.sin(s) * 24, 20);
  const dusk = clamp((h - 17.2) / 2, 0, 1);
  lamps.forEach((m) => { m.emissiveIntensity = dusk * 2.2; }); night.intensity = dusk * 20;
  hands.forEach(([hr, mn]) => { hr.rotation.z = -clockHour / 12 * Math.PI * 2; mn.rotation.z = -(clockHour % 1) * Math.PI * 2; });
}

// --------------------------------------------------------- moving around
const iso = new T.Vector3(1, .82, 1).normalize();
const cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 160);
const wide = { look: [0, .2, .8], size: 17.5 };
let stop = -1, u = day[0].u, hour = day[0].t, spin = 0, spinTo = 0, released = false;
const view = { look: new T.Vector3(...wide.look), size: wide.size };
const TURN = Math.PI * 2;
let home0 = 0, over = false;
const root = document.documentElement;

const buttons = day.map((d, i) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = `<b>${clock(d.t)}</b><span>${d.name}</span>`; b.setAttribute("aria-label", `${clock(d.t)}, ${d.name}`); b.onclick = () => goTo(i); $("#day").append(b); return b; });
const signs = day.map((d, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = d.name; b.tabIndex = -1; b.setAttribute("aria-hidden", "true"); b.onclick = () => goTo(i); $("#signs").append(b); return b; });
const heights = [3.8, 4.4, 4.4, 4.6, 5.2, 5.4];
const done = day.map(() => false);
// On phones the day is a slider: the current room sits in the middle, and sliding to another one goes there.
const track = $("#day");
const centre = (behavior = still ? "auto" : "smooth") => { const b = buttons[Math.max(stop, 0)]; track.scrollTo({ left: b.offsetLeft + b.offsetWidth / 2 - track.clientWidth / 2, behavior }); };
let held = false, slid = false, settle;
const settled = () => {
  clearTimeout(settle); if (!slid || held) return;
  settle = setTimeout(() => {
    slid = false; const mid = track.scrollLeft + track.clientWidth / 2, off = buttons.map((b) => Math.abs(b.offsetLeft + b.offsetWidth / 2 - mid)), i = off.indexOf(Math.min(...off));
    if (i !== Math.max(stop, 0)) goTo(i); else centre();
  }, 140);
};
track.addEventListener("touchstart", () => { held = true; }, { passive: true });
track.addEventListener("touchmove", () => { slid = true; }, { passive: true });
for (const e of ["touchend", "touchcancel"]) track.addEventListener(e, () => { held = false; settled(); });
track.addEventListener("scroll", settled, { passive: true });
new ResizeObserver(() => centre("auto")).observe(track);
const finish = (i) => { done[i] = true; $(`section[data-stop="${i}"]`).classList.add("solved"); buttons[i].classList.add("done"); buttons[i].setAttribute("aria-label", `${clock(day[i].t)}, ${day[i].name}, sorted`); };

const show = (n) => { document.querySelectorAll("main section").forEach((s) => s.classList.toggle("on", +s.dataset.stop === n)); world.onShow?.(n); };
function goTo(i) {
  if (dawn) return;
  if (end) { end = false; flip(false); }
  stop = clamp(i, -1, day.length - 1); fill = 0; ready = false;
  if (stop >= 0) spinTo = home0 = Math.round(spin / TURN) * TURN + (day[stop].face ?? 0); // face the front again, the short way round
  show(stop);
  buttons.forEach((b, k) => k === stop ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")); centre();
  if (shown >= 0) feature(shown);
  if (stop === 0) { finish(0); showYear(0); }
  if (stop === 5) { finish(5); lightUp(); }
  if (stop >= 0 && still) { u = day[stop].u; hour = day[stop].t; }
}
// On phones that allow it (Android), "Start the day" also hides the browser bars.
$(".intro [data-go]").addEventListener("click", () => { if (matchMedia("(pointer: coarse) and (max-width: 1000px)").matches && !document.fullscreenElement) document.documentElement.requestFullscreen?.({ navigationUI: "hide" })?.catch(() => {}); });
document.addEventListener("click", (e) => { const g = e.target.closest("[data-go]"); if (g) goTo(+g.dataset.go); const a = e.target.closest("[data-act]"); if (a) acts[a.dataset.act](a); });
// Contact menu in the header: there in every room. Closes on a click elsewhere, Escape or a choice.
const contact = $(".contact");
addEventListener("pointerdown", (e) => { if (contact.open && !contact.contains(e.target)) contact.open = false; }, true);
addEventListener("keydown", (e) => { if (e.key === "Escape" && contact.open) { e.stopImmediatePropagation(); contact.open = false; $(".contact summary").focus(); } }, true);
contact.addEventListener("click", (e) => { if (e.target.closest("a")) contact.open = false; });
$("#copy").onclick = async (e) => {
  const b = e.currentTarget, mail = b.dataset.text;
  try { await navigator.clipboard.writeText(mail); b.textContent = "Copied"; } catch { b.textContent = mail; }
  setTimeout(() => { b.textContent = "Copy email address"; }, 2500);
};
addEventListener("keydown", (e) => { if (world.busy || e.altKey || e.ctrlKey || e.metaKey || e.target.matches?.("input, textarea")) return; const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k > 0 && stop === 5) closing(); else if (k) goTo(end ? 5 : stop + k); if (e.key === "Escape") goTo(-1); });

// Scrolling fills a border around the button that comes next, then presses it. So nobody
// scrolls past a room before its problem is solved.
const ring = document.createElementNS("http://www.w3.org/2000/svg", "svg");
ring.setAttribute("class", "ring"); ring.setAttribute("aria-hidden", "true"); ring.innerHTML = '<rect pathLength="100"/><rect pathLength="100"/>';
let fill = 0, drawnFill = 0, rest = 0, ready = false; // ready: I have reached this place
const nextButton = () => {
  if (end || dawn) return; // the end: nothing more to press by scrolling
  if (stop < 0) return $(".intro .go");
  if (stop === 5) return $("#shelf").children[shown + 1] ?? $("[data-act=end]");
  if (stop === 4 && released !== true) return $(released === "ready" ? "[data-act=go]" : "[data-act=nogo]");
  return $("section.on .row button:not([hidden])");
};
function scrolled(px) {
  const b = nextButton(), now = performance.now();
  if (world.busy || dawn || now < rest || (stop >= 0 && !ready) || (b?.disabled && px > 0)) return;
  if (!b && px > 0) return; // the last project: the end of the day
  fill += clamp(px, -140, 140) / (stop === 0 ? 1100 : 650);
  if (stop === 0 && fill > 0) showYear(Math.min(4, Math.floor(fill * 5)));
  if (fill >= 1) { fill = 0; rest = now + 700; b.click(); }
  else if (fill < -.4) { fill = 0; rest = now + 700; if (end) goTo(5); else if (stop === 5 && shown > 0) feature(shown - 1); else goTo(stop - 1); }
}
const ownScroll = (e) => { const s = e.target.closest?.("section"); return s && s.scrollHeight > s.clientHeight + 2; }; // a panel that scrolls by itself
addEventListener("wheel", (e) => { if (!ownScroll(e) && !e.ctrlKey) scrolled(e.deltaY * (e.deltaMode ? 30 : 1)); }, { passive: true });
let touch;
addEventListener("touchstart", (e) => { touch = e.touches.length === 1 && !ownScroll(e) && !e.target.closest("#shelf, #day") ? e.touches[0].clientY : undefined; }, { passive: true });
addEventListener("touchmove", (e) => { if (touch === undefined) return; const y = e.touches[0].clientY; scrolled((touch - y) * 2.2); touch = y; }, { passive: true });

// Drag to turn the world a little; click a place to go there.
const ray = new T.Raycaster(), tip = new T.Vector2();
const hit = (e) => { const r = canvas.getBoundingClientRect(); tip.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(tip, cam); let o = ray.intersectObjects(spots, true)[0]?.object, year, screen; while (o && o.userData.stop === undefined) { year ??= o.userData.year; screen ??= o.userData.screen; o = o.parent; } return o && { stop: o.userData.stop, year, screen }; };
let drag;
canvas.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, s: spinTo, moved: 0 }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener("pointermove", (e) => { if (drag) { const d = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.abs(d), Math.abs(e.clientY - drag.y)); spinTo = drag.s - d * .004; if (stop >= 0) spinTo = clamp(spinTo, home0 - .7, home0 + .7); } else canvas.classList.toggle("point", over = Boolean(hit(e))); });
canvas.addEventListener("pointerleave", () => { over = false; });
canvas.addEventListener("pointercancel", () => { drag = null; });
canvas.addEventListener("pointerup", (e) => { const h = drag && drag.moved < 6 && hit(e); drag = null; if (!h) return; if (h.stop !== stop) goTo(h.stop); else if (end) goTo(5); else if (h.screen !== undefined) feature(h.screen); if (h.year !== undefined) showYear(h.year); });

// ---------------------------------------------------- the small tasks
const say = (id, text) => { $(id).textContent = text; };
const slide = (o, to, ms, delay, fn = ease) => { let from, rot; tween(ms, (t) => { from ??= o.position.clone(); rot ??= o.rotation.clone(); const k = fn(t); o.position.set(lerp(from.x, to[0], k), lerp(from.y, to[1], k), lerp(from.z, to[2], k)); o.rotation.set(lerp(rot.x, 0, k), lerp(rot.y, 0, k), lerp(rot.z, 0, k)); }, delay); };
const IN = 1300; // time to walk into the room before things change
// Once a place is sorted, its button leads to the next one.
const onward = (b, i) => { finish(i); b.disabled = true; delete b.dataset.act; setTimeout(() => { b.disabled = false; b.textContent = "Next: " + day[i + 1].name; b.dataset.go = i + 1; }, still ? 0 : IN + 1500); };
const acts = {
  end: closing, again: newDay,
  unblock(b) {
    onward(b, 1); say("#standup", "One team, one plan. Everyone knows what to do next.");
    tween(700, (t) => { knot.scale.setScalar(Math.max(.001, 1 - ease(t))); if (t === 1) knot.visible = false; }, IN);
    // One circle, with me in it: a team, not a line-up.
    crew.forEach((p, i) => { const a = [225, 285, 345, 165, 105][i] * Math.PI / 180, x = 1.75 * Math.cos(a), z = 1.75 * Math.sin(a); stroll(p, .1 + x, .2 + z, Math.atan2(-x, -z), IN + i * 80); calm(p, IN + 500 + i * 120); });
    tasks.forEach((c, i) => slide(c, c.userData.neat.toArray(), 700, IN + i * 90, back));
  },
  sort(b) {
    onward(b, 2); say("#planning", "Now, next and later. Everyone can see what comes first.");
    cards.forEach((c, i) => { tween(1, () => { c.userData.set = true; }, IN + i * 110); slide(c, [c.userData.tidy[0], c.userData.tidy[1], -2.8], 850, IN + 5 + i * 110); tween(1, () => planWall.far.add(c), IN + 1100 + i * 110); });
    planners.forEach((p, i) => { stroll(p, [2.6, -1.1, 1.1][i], [-.7, -1.5, 1.7][i], [-2.6, 2.8, 3.1][i], IN + 200); calm(p, IN + 900 + i * 150); });
  },
  build(b) {
    onward(b, 3); say("#building", "Now they build one product together. Next it has to prove it is ready.");
    const spot = [[-.1, 1.5], [.9, -.35], [2.7, -.35], [.7, 3.05]];
    devs.forEach((p, i) => { const [x, z] = spot[i]; stroll(p, x, z, Math.atan2(1.7 - x, 1.5 - z), IN + i * 100); calm(p, IN + 1000 + i * 100); });
    parts.forEach((p, i) => { let f, r; const g = new T.Vector3(...p.userData.done); tween(750, (t) => { f ??= p.position.clone(); r ??= p.rotation.y; const k = ease(t); p.position.lerpVectors(f, g, k); p.position.y += Math.sin(k * Math.PI) * 1.6; p.rotation.y = lerp(r, 0, k); }, IN + 700 + i * 80); });
    tween(600, (t) => { pad.color.lerpColors(new T.Color("#6f8f7d"), new T.Color("#c6f26b"), t); }, IN + 2000);
  },
  nogo(b) {
    b.disabled = true; $("[data-act=go]").disabled = true; say("#release", "Good call. It goes back to the team.");
    const today = dayNo;
    setTimeout(() => {
      if (today !== dayNo) return;
      lights[1].material.color.set("#2f9e58"); lights[1].material.emissive.set("#2f9e58"); released = "ready";
      const li = $("#regression"); li.classList.add("ok"); li.textContent = "Regression: all passing";
      $("[data-act=go]").disabled = false; say("#release", "Fixed and tested again. Now what?");
    }, still ? 0 : 1500);
  },
  go(b) {
    if (released !== "ready") {
      say("#release", "Not yet. One test is failing, and that is a no-go for me.");
      tween(900, (t) => { lights[1].material.emissiveIntensity = .9 + Math.abs(Math.sin(t * Math.PI * 3)) * 3 * (1 - t); }); return;
    }
    released = true; b.hidden = true; onward($("[data-act=nogo]"), 4); say("#release", "Released. The light on the clock tower is on.");
    arms.forEach((a, i) => tween(900, (t) => { a.rotation.z = ease(t) * (i ? -1.35 : 1.35); }));
    beacon.material.color.set("#c6f26b"); beacon.material.emissive.set("#c6f26b"); tween(900, (t) => { beacon.material.emissiveIntensity = t * 2; beam.intensity = t * 12; }, 500);
    if (!still) bits.forEach((c) => { const v = [(rand() - .5) * 7, 5 + rand() * 5, (rand() - .5) * 7], r = rand() * 6; c.visible = true; tween(2400, (t) => { const s = t * 2.4; c.position.set(10.7 + v[0] * s * .6, 3.8 + v[1] * s - 5.2 * s * s, 4.4 + v[2] * s * .6); c.rotation.set(r + s * 5, r + s * 4, s * 3); if (t === 1) c.visible = false; }); });
  },
};

// ------------------------------------------------------------- each frame
// The space the panel leaves free: the camera fits the scene into it, so text never covers the island.
const spot = { top: 0, bottom: innerHeight, side: 0, y: null };
const measure = () => { const r = $("main").getBoundingClientRect(); spot.top = $("header").offsetHeight; spot.bottom = Math.max(r.top, spot.top + 120); spot.side = r.right + 12; };
new ResizeObserver(measure).observe($("main")); addEventListener("resize", measure);
const size = () => { const w = innerWidth, h = innerHeight; gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(w, h, false); };
addEventListener("resize", size); size();
const p3 = new T.Vector3();
const sink = (side) => lerp(.13, 1, T.MathUtils.smoothstep(side, -6, 9)); // 1 behind the room, low in front of it
let last = performance.now(), facing = day[0].turn, form0 = -1, inside = 0, room0 = day[1], placed = false;
let opening = null, hold = 0, spin0 = 0, firstDraw, frames = 0; // opening: null while loading, then 0 to 1
const drawnOnce = new Promise((r) => { firstDraw = r; });
const MINI = 5; // pixels per unit in the loading miniature
function frame(now) {
  const dt = Math.min((now - last) / 1000, .05); last = now;
  for (const w of tweens) { w.t += dt * 1000; if (w.t < 0) continue; const k = Math.min(w.t / w.ms, 1); w.fn(k); if (k === 1) tweens.delete(w); }

  // Walk along the path; the time of day follows the walk.
  const goal = stop < 0 ? day[0] : day[stop], arrived = stop >= 0 && Math.abs(goal.u - u) < .0008, wants = arrived && goal.enter && done[stop];
  if (arrived && Math.abs(hour - goal.t) < .1) ready = true;
  if (wants) room0 = goal;
  const old = inside; inside = still ? +Boolean(wants) : clamp(inside + (wants ? dt / 1.2 : -dt / (dawn ? .3 : .7)), 0, 1);
  const stepping = inside !== old, far = inside > 0 ? 0 : goal.u - u, pace = (dawn ? .62 : Math.max(.085, Math.abs(far) * .55)) * dt;
  const moving = Math.abs(far) > .0008;
  if (inside === 0) u = Math.abs(far) <= pace ? goal.u : u + Math.sign(far) * pace; // step out of the room first, then walk
  if (dawn && u === goal.u) { dawn = false; show(-1); } // good morning
  let i = 0; while (i < day.length - 2 && u > day[i + 1].u) i++;
  const part = clamp((u - day[i].u) / (day[i + 1].u - day[i].u), 0, 1); hour = lerp(day[i].t, day[i + 1].t, part); light(hour, dawn ? 21.5 + (1 - u) * 11.25 : hour);

  walk.getPointAt(u, p3); const [ex, ez, ef] = room0.enter, wx = ex - p3.x, wz = ez - p3.z; p3.x += wx * inside; p3.z += wz * inside; p3.y = .05 + .2 * Math.min(1, inside * 3);
  me.g.position.copy(p3);
  const dir = walk.getTangentAt(u), want = stepping ? Math.atan2(wx, wz) + (wants ? 0 : Math.PI) : inside > 0 ? ef : moving ? Math.atan2(dir.x * Math.sign(far), dir.z * Math.sign(far)) : goal.turn;
  facing += Math.atan2(Math.sin((world.face ?? want) - facing), Math.cos((world.face ?? want) - facing)) * Math.min(1, dt * 9); me.g.rotation.y = facing;
  const step = (moving || stepping) && !still ? Math.sin(now * .013) * .65 : 0;
  me.legs[0].rotation.x = step; me.legs[1].rotation.x = -step; me.arms[0].rotation.x = -step * .8; me.arms[1].rotation.x = step * .8; me.top.position.y = .55 + Math.abs(step) * .06;

  // The idea grows up: paper, note, stories, pieces, product, then a new scrap of paper at night.
  const near = Math.round(i + part), f = near === 5 || dawn ? 0 : near;
  if (f !== form0) { form0 = f; forms.forEach((g, k) => { g.visible = k === f; }); tween(420, (t) => idea.scale.setScalar(Math.max(.01, back(t)) * 1.25)); }
  idea.position.set(p3.x, 2.7 + p3.y + (still ? 0 : Math.sin(now * .0025) * .09), p3.z); idea.rotation.y = f === 3 ? now * .0006 * !still : .78 + spin + (still ? 0 : Math.sin(now * .001) * .25);
  if (!still) { for (const p of people) {
    const w = now * .001 + p.seed; p.top.rotation.y = p.mess ? Math.sin(w * 2.1) * .75 : Math.sin(w * .9) * .16;
    if (p.mess) { p.bubble.position.y = 2.42 + Math.abs(Math.sin(w * 2.6)) * .16; if (p.legs[0].rotation.x > -1) { p.arms[0].rotation.x = -1.3 + Math.sin(w * 6) * .6; p.arms[1].rotation.x = -.7 + Math.sin(w * 4.3) * .6; } }
    else if (p.legs[0].rotation.x > -1) p.arms.forEach((a) => { a.rotation.x *= .9; });
  } }
  knot.rotation.y = still ? 0 : now * .0005;
  for (const c of cards) if (!c.userData.set) { const q = c.userData, a = q.a + (still ? 0 : now * .001 * q.v); c.position.set(.2 + Math.cos(a) * q.r * 1.15, q.y + Math.sin(a * 2.3) * .22, .1 + Math.sin(a) * q.r); c.rotation.set(Math.sin(a * 1.7) * .5, -a + 1.2, Math.sin(a * 1.3) * .6); }

  // On the overview the island turns by itself, about once every 80 seconds. It waits while
  // someone drags it or points at a place, so that place can be clicked.
  if (opening === 1 && stop < 0 && !world.busy && !still && !dawn && !drag && !over && !$("#signs button:hover")) spinTo += dt * TURN / 80;

  if (shown >= 0) follow();

  world.tick?.(now, dt);

  // Camera
  const w = innerWidth, h = innerHeight, low = h <= 500 && w > h, narrow = w <= 800 && !low, far0 = stop < 0 && !world.focus, v = world.focus ?? (stop < 0 ? wide : shown >= 0 ? close : day[stop]), k = still ? 1 : 1 - Math.exp(-dt * 2.6);
  view.look.lerp(p3.set(...v.look), k);
  const room = narrow ? w : low ? w - spot.side : w - (v.panel ?? (far0 ? 510 : 420)), fit = v.fit ?? (far0 ? (narrow ? 20 : 21.3) : v.size * 1.12); // half the width that must stay visible
  const free = narrow && !v.full ? spot.bottom - spot.top : h, need = Math.max((far0 ? (narrow ? 11.5 : 15) : v.tall ?? v.size) * h / free, fit * h / room);
  view.size = placed ? view.size + (need - view.size) * k : need; placed = true; spin += (spinTo - spin) * (still ? 1 : 1 - Math.exp(-dt * (dawn ? 3 : 8)));
  let o = 1;
  if (opening !== 1) {
    if (opening !== null && (hold -= dt) <= 0) opening = Math.min(1, opening + dt / 1.7);
    o = ease(opening ?? 0); view.size = Math.exp(lerp(Math.log(h / 2 / MINI), Math.log(need), o));
    if (stop < 0) spin = spinTo = lerp(spin0, spin0 > Math.PI ? TURN : 0, o);
  }
  const s = view.size, a = w / h; Object.assign(cam, { left: -s * a, right: s * a, top: s, bottom: -s });
  cam.position.copy(iso).applyAxisAngle(T.Object3D.DEFAULT_UP, spin).multiplyScalar(70).add(view.look); cam.lookAt(view.look);
  if (narrow) { const y = v.full ? 0 : h / 2 - (spot.top + spot.bottom) / 2; spot.y = spot.y === null ? y : lerp(spot.y, y, k); cam.setViewOffset(w, h, 0, spot.y * o, w, h); } else cam.setViewOffset(w, h, -(w - room) / 2 * o, 18 * o, w, h);
  sun.position.applyAxisAngle(T.Object3D.DEFAULT_UP, spin); // the light stays with the viewer
  const cx = cam.position.x - view.look.x, cz = cam.position.z - view.look.z;
  for (const g of walls) { g.far.scale.y = sink(cz); g.left.scale.y = sink(cx); }
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();

  signs.forEach((b, n) => {
    b.hidden = stop >= 0 || dawn; if (b.hidden) return;
    p3.copy(spots[n].position); p3.y = heights[n]; p3.project(cam);
    b.style.transform = `translate(${(p3.x + 1) / 2 * w}px, ${(1 - p3.y) / 2 * h}px) translate(-50%, -100%)`;
  });
  const nb = nextButton(); if (nb && ring.parentNode !== nb) { nb.append(ring); drawnFill = 0; }
  drawnFill += (clamp(fill, 0, 1) - drawnFill) * (still ? 1 : Math.min(1, dt * 14));
  ring.style.opacity = nb && !nb.disabled ? 1 : 0; ring.lastChild.style.strokeDashoffset = 100 - drawnFill * 100;
  root.style.setProperty("--sky", "#" + scene.background.getHexString());
  gl.render(scene, cam); if (++frames === 3) firstDraw();
}
// If the graphics card gives up, fall back to the plain page instead of a blank one.
canvas.addEventListener("webglcontextlost", () => { gl.setAnimationLoop(null); root.classList.remove("live"); });
{ // a face, because now people talk to it
  [-.095, .095].forEach((x) => ball(.034, "#1c1512", x, 1.15, .25, me.top));
  world.mouth = put(new T.TorusGeometry(.075, .016, 8, 16, Math.PI), "#5a2a1c", 0, 1.07, .252, me.top); world.mouth.rotation.z = Math.PI;
}
Object.assign(world, { T, scene, cam, me, idea, home, tween, ease, back, goTo, closing, feature, projects, shots, drawn, box, put, close, day, canvas });
Object.defineProperties(world, { stop: { get: () => stop }, turn: { get: () => (r) => { spinTo = spin + Math.atan2(Math.sin(r - spin), Math.cos(r - spin)); } }, end: { get: () => end }, shown: { get: () => shown }, spin: { get: () => spin }, dawn: { get: () => dawn }, open: { get: () => opening === 1 }, moving: { get: () => Math.abs((stop < 0 ? day[0] : day[stop]).u - u) > .0008 || (inside > 0 && inside < 1) } });
showYear(0); goTo(-1); dispatchEvent(new Event("world"));
// Opening: the loading miniature turns until everything is here, then the camera zooms in from
// exactly that size and angle.
morning = remember();
const fonts = document.fonts.load("600 40px Geist");
fonts.finally(() => gl.setAnimationLoop(frame));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const loaded = new Promise((r) => (document.readyState === "complete" ? r() : addEventListener("load", r, { once: true })));
Promise.race([Promise.all([fonts, loaded, drawnOnce, ...pictures, wait(still ? 0 : 1100)]), wait(10000)]).catch(() => {}).then(() => {
  if (still || !window.fold) { opening = 1; window.fold?.ready(); return; }
  spin = spinTo = spin0 = fold.angle(); opening = 0; hold = .3; fold.ready();
  setTimeout(() => root.classList.remove("opening"), 1500);
});
}
