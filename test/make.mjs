// Makes the six test pages from the real home page:  node test/make.mjs   (the real pages are only read)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
const read = (f) => readFileSync(f, "utf8").replace(/\r\n/g, "\n");
let js = read("world/world.js");
const swap = (a, b) => { if (js.split(a).length !== 2) throw new Error("world.js changed, cannot find once: " + a); js = js.replace(a, () => b); };
swap('"./vendor/RoundedBoxGeometry.js"', '"/world/vendor/RoundedBoxGeometry.js"');
swap("function start() {\n", "function start() {\nconst world = window.world = { busy: false };\n");
swap("Math.sin(want - facing), Math.cos(want - facing)", "Math.sin((world.face ?? want) - facing), Math.cos((world.face ?? want) - facing)");
swap("  // Camera\n", "  world.tick?.(now, dt);\n\n  // Camera\n");
swap("v = stop < 0 ? wide : shown >= 0 ? close : day[stop], k", "far0 = stop < 0 && !world.focus, v = world.focus ?? (stop < 0 ? wide : shown >= 0 ? close : day[stop]), k");
swap("w - (stop < 0 ? 510 : 420), fit = stop < 0 ? (narrow ? 20 : 21.3) : v.size * 1.12;", "w - (v.panel ?? (far0 ? 510 : 420)), fit = v.fit ?? (far0 ? (narrow ? 20 : 21.3) : v.size * 1.12);");
swap("const free = narrow ? spot.bottom - spot.top : h, need = Math.max((stop < 0 ?", "const free = narrow && !v.full ? spot.bottom - spot.top : h, need = Math.max((far0 ?");
swap("const y = h / 2 - (spot.top + spot.bottom) / 2;", "const y = v.full ? 0 : h / 2 - (spot.top + spot.bottom) / 2;");
swap("if (opening === 1 && stop < 0 && !still", "if (opening === 1 && stop < 0 && !world.busy && !still");
swap("if (dawn || now < rest ||", "if (world.busy || dawn || now < rest ||");
swap("if (e.altKey || e.ctrlKey || e.metaKey) return; const k", 'if (world.busy || e.altKey || e.ctrlKey || e.metaKey || e.target.matches?.("input, textarea")) return; const k');
swap('const show = (n) => document.querySelectorAll("main section").forEach((s) => s.classList.toggle("on", +s.dataset.stop === n));', 'const show = (n) => { document.querySelectorAll("main section").forEach((s) => s.classList.toggle("on", +s.dataset.stop === n)); world.onShow?.(n); };');
swap('$("#feature").hidden = shown < 0;', '$("#feature").hidden = shown < 0; queueMicrotask(() => world.onFeature?.(shown < 0 ? null : projects[shown].name));');
swap("showYear(0); goTo(-1);", `{ // a face, because now people talk to it
  [-.095, .095].forEach((x) => ball(.034, "#1c1512", x, 1.15, .25, me.top));
  world.mouth = put(new T.TorusGeometry(.075, .016, 8, 16, Math.PI), "#5a2a1c", 0, 1.07, .252, me.top); world.mouth.rotation.z = Math.PI;
}
Object.assign(world, { T, scene, cam, me, idea, home, tween, ease, back, goTo, closing, feature, projects, shots, drawn, box, put, close, day, canvas });
Object.defineProperties(world, { stop: { get: () => stop }, turn: { get: () => (r) => { spinTo = spin + Math.atan2(Math.sin(r - spin), Math.cos(r - spin)); } }, end: { get: () => end }, shown: { get: () => shown }, spin: { get: () => spin }, dawn: { get: () => dawn }, open: { get: () => opening === 1 }, moving: { get: () => Math.abs((stop < 0 ? day[0] : day[stop]).u - u) > .0008 || (inside > 0 && inside < 1) } });
showYear(0); goTo(-1); dispatchEvent(new Event("world"));`);
writeFileSync("test/world.js", js);

const v = (f) => `/${f}?v=${createHash("sha256").update(read(f)).digest("hex").slice(0, 8)}`;
const pages = [
  ["Talk to me", "The little 3D me turns round, waves and answers in a speech bubble. Works in every room."],
  ["The big screen", "At the end of the day, the big screen on my wall turns into a video call with the AI me."],
  ["Live project", "NexusAI in my projects is the real product, not a recording."],
  ["Paper note", "Write a question on paper. It flies to me, and a handwritten reply comes back."],
  ["I'll walk you there", "Ask, and I walk to the room that fits the answer."],
  ["Interview me", "For the simple version: visitors interview me, then carry it on by email."],
];
pages.forEach(([name], i) => {
  const n = i + 1, simple = n === 6;
  let html = read(simple ? "simple/index.html" : "index.html");
  html = html.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<base href="${simple ? "/simple/" : "/"}">\n<meta name="robots" content="noindex">`)
    .replace(/<link rel="canonical"[^>]*>\n/, "").replace(/<title>[^<]*/, `<title>Test ${n}: ${name}`)
    .replace(/world\/world\.js\?v=\w+/, v("test/world.js").slice(1))
    .replace("</head>", `<link rel="stylesheet" href="${v("test/ask.css")}">\n<link rel="stylesheet" href="${v(`test/${n}.css`)}">\n<script type="importmap-note" hidden></script>\n<script type="module" src="${v(`test/${n}.js`)}"></script>\n</head>`).replace('<script type="importmap-note" hidden></script>\n', "");
  mkdirSync(`test${n}`, { recursive: true }); writeFileSync(`test${n}/index.html`, html);
});
writeFileSync("test/index.html", `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Six ways to ask me</title><link rel="icon" href="/assets/icon.svg"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400..700&display=swap">
<style>body{margin:0;background:#eaf4ee;color:#10201a;font:400 1.0625rem/1.5 Geist,"Segoe UI",sans-serif}main{width:min(100% - 2rem,44rem);margin:3rem auto}h1{font-size:2.2rem;letter-spacing:-.03em;line-height:1.1;margin:0 0 .5rem}p{margin:0}ol{list-style:none;padding:0;margin:2rem 0;display:grid;gap:.75rem}a{display:flex;gap:1.1rem;align-items:center;padding:1.1rem 1.3rem;border-radius:18px;background:#fff;color:inherit;text-decoration:none}a:hover,a:focus-visible{background:#c6f26b}b{display:block;font-size:1.15rem}i{font:600 1.6rem/1 Geist,sans-serif;color:#0c5a43;width:1.4rem}</style></head>
<body><main><h1>Six ways to ask me</h1><p>Test pages. The real home page has not changed.</p><ol>${pages.map(([n, d], i) => `<li><a href="/test${i + 1}/"><i>${i + 1}</i><span><b>${n}</b>${d}</span></a></li>`).join("")}</ol></main></body></html>
`);
console.log("Made test1 to test6 and test/.");
