// The connection to my own chatbot, NexusAI (https://rozra.in), and the small parts every test page shares.
// Only the public website key is here; NexusAI refuses it on any other website.
const HOST = "https://api.rozra.in", KEY = "wk_ca5f75c7aed484032a3b8f318df069520dd416e44c4d00ab";
export const mail = document.querySelector('a[href^="mailto:"]')?.getAttribute("href") ?? "mailto:ankush1611996@gmail.com";
export const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const OFF = "My chatbot runs on my own computer, and it isn't reachable right now. Use the Email me button and I'll answer you myself.";
export const $ = (s, e = document) => e.querySelector(s);
export const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
export const CREDIT = `<p class="ask-credit">This is an AI version of me. I built the chatbot too: <a href="/projects/nexusai/">NexusAI</a></p>`;
export const asks = ["Why should I hire you?", "What have you built?", "How did you build this chatbot?", "Are you certified?"];

const tidy = (t) => t.replace(/\*\*/g, "").replace(/^#+\s*/gm, "").replace(/^\s*[-*]\s+/gm, "• ").replace(/[ \t]{2,}/g, " ").replace(/\n{3,}/g, "\n\n").trim();

let link, job, fresh = false;
const visitor = () => { try { return sessionStorage.ask ??= "site_" + crypto.randomUUID(); } catch { return "site_" + Math.random().toString(36).slice(2); } };
const load = () => window.io ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement("script"); s.src = HOST + "/socket.io.min.js"; s.onload = ok; s.onerror = no; document.head.append(s); });
// Connects on the first question (or when someone starts typing), not on page load.
export function connect() {
  return link ??= (async () => {
    await load();
    return new Promise((ok, no) => {
      const s = window.io(HOST, { path: "/ws", transports: ["websocket", "polling"], reconnectionAttempts: 5, timeout: 8000 });
      const give = setTimeout(() => { s.close(); no(new Error(OFF)); }, 12000);
      s.on("connect", () => s.emit("auth", { apiKey: KEY, deviceId: visitor(), pageUrl: location.href, pageTitle: document.title, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, language: navigator.language, referrer: document.referrer || null }));
      s.on("auth.success", () => { clearTimeout(give); ok(s); });
      s.on("auth.error", () => { clearTimeout(give); s.close(); no(new Error(OFF)); });
      s.on("chat.delta", (d) => { if (job) { job.text += d.delta; job.onText?.(tidy(job.text)); } });
      s.on("chat.done", (d) => job?.ok(tidy(d.fullText || job.text)));
      s.on("chat.response", (d) => { if (d.sender !== "user") job?.ok(tidy(d.message)); });
      s.on("chat.error", (d) => job?.no(new Error(d.message || "That didn't work. Please ask again.")));
      s.on("session.closed", () => { fresh = true; });
      s.on("disconnect", () => job?.no(new Error("The connection dropped. Please ask again.")));
    });
  })().catch(() => { link = undefined; throw new Error(OFF); });
}
// Resolves with the whole answer; onText gets it while it is being written. Never rejects: problems come back as a sentence.
export async function ask(question, onText) {
  if (job) return null;
  const mine = job = { text: "", onText };
  try {
    const s = await connect();
    return await new Promise((ok, no) => {
      const late = setTimeout(() => no(new Error("That took too long. Please ask again.")), 45000);
      mine.ok = (t) => { clearTimeout(late); ok(t); }; mine.no = (e) => { clearTimeout(late); no(e); };
      if (fresh) { s.emit("chat.new_session"); fresh = false; }
      s.emit("chat.message", { message: question, pageUrl: location.href, pageTitle: document.title });
    });
  } catch (e) { return e.message; } finally { job = null; }
}
export const wantsMail = (t) => /email me/i.test(t);
export const mailButton = () => el(`<a class="ask-mail" href="${mail}">Email me</a>`);

// One line to type in, a send button and a few questions to tap.
export function composer(onAsk, { hint = "Ask me anything", chips = asks, label = "Your question" } = {}) {
  const f = el(`<form class="ask-form"><div class="ask-line"><input type="text" maxlength="300" autocomplete="off" enterkeyhint="send" placeholder="${hint}" aria-label="${label}"><button type="submit" aria-label="Ask"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div><div class="ask-chips"></div></form>`);
  const input = $("input", f);
  const go = async (q) => { q = q.trim(); if (!q || f.classList.contains("busy")) return; f.classList.add("busy"); input.value = ""; try { await onAsk(q); } finally { f.classList.remove("busy"); } };
  f.setChips = (list) => $(".ask-chips", f).replaceChildren(...list.map((q) => { const b = el(`<button type="button"></button>`); b.textContent = q; b.onclick = () => go(q); return b; }));
  f.setChips(chips); f.input = input; f.go = go;
  f.addEventListener("submit", (e) => { e.preventDefault(); go(input.value); });
  input.addEventListener("focus", () => connect().catch(() => {}), { once: true });
  input.addEventListener("keydown", (e) => { if (e.key !== "Escape") e.stopPropagation(); }); // arrow keys move the day along; not while typing
  return f;
}
// Phones: keep things above the on-screen keyboard.
const vv = window.visualViewport;
if (vv) { const up = () => document.documentElement.style.setProperty("--kb", Math.max(0, innerHeight - vv.height - vv.offsetTop) + "px"); vv.addEventListener("resize", up); vv.addEventListener("scroll", up); }

// The 3D day, once it is running. Not called when the browser has no 3D.
export const withWorld = (fn) => { const go = () => setTimeout(() => fn(window.world)); window.world?.goTo ? go() : addEventListener("world", go, { once: true }); };
// Where a point of the scene is on the screen.
export const onScreen = (w, x, y, z) => { const p = new w.T.Vector3(x, y, z).project(w.cam); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; };
export const headOf = (w, up = 0) => { const p = w.me.g.position; return onScreen(w, p.x, p.y + 1.98 + up, p.z); };
// Turn to the visitor and come closer. side: how far the person stands from the middle.
export function faceVisitor(w, { size, side = 0, y }) {
  const a = Math.PI / 4 + w.spin, p = w.me.g.position;
  w.busy = true; w.idea.visible = false; w.face = a; w.focus = { look: [p.x + Math.cos(a) * side, p.y + y, p.z - Math.sin(a) * side], size, fit: .8, full: true, panel: 0 };
}
export function letGo(w) { w.busy = false; w.idea.visible = true; w.face = w.focus = undefined; w.pose = ""; }
// How the little person moves while chatting. Called every frame.
export function act(w, now) {
  const [l, r] = w.me.arms, t = now * .001; l.rotation.z = r.rotation.z = 0; w.me.top.rotation.set(0, 0, 0); w.mouth.scale.y = 1;
  if (still || !w.pose) return;
  if (w.pose === "wave") { r.rotation.x = -.1; r.rotation.z = 2.5 + Math.sin(t * 11) * .35; }
  if (w.pose === "think") { r.rotation.x = -2.3; r.rotation.z = -.45; w.me.top.rotation.set(0, Math.sin(t * 1.4) * .25, .1); }
  if (w.pose === "talk") { l.rotation.x = -.75 + Math.sin(t * 5) * .35; r.rotation.x = -.9 + Math.sin(t * 6.3) * .4; w.me.top.rotation.y = Math.sin(t * 2.2) * .13; w.mouth.scale.y = .5 + Math.abs(Math.sin(t * 13)) * 1.3; }
  if (w.pose === "catch") { l.rotation.x = r.rotation.x = -2.7; }
}

// The same little person as a flat portrait, for screens and the simple version. s: width and height.
export function portrait(c, x, y, s, { mouth = 0, blink = false, look = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(s / 200, s / 200); c.beginPath(); c.rect(0, 0, 200, 200); c.clip();
  const dot = (px, py, rx, ry, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(px, py, rx, ry, 0, 0, 7); c.fill(); };
  c.fillStyle = "#c6f26b"; c.beginPath(); c.roundRect(38, 136, 124, 100, 52); c.fill();
  dot(100, 86, 52, 54, "#8d5a3b");
  c.fillStyle = "#1c1512"; c.beginPath(); c.moveTo(45, 84); c.bezierCurveTo(38, 14, 162, 14, 155, 84); c.bezierCurveTo(146, 58, 120, 54, 96, 56); c.bezierCurveTo(74, 58, 54, 62, 45, 84); c.fill();
  dot(80 + look, 90, 6, blink ? 1 : 7, "#1c1512"); dot(120 + look, 90, 6, blink ? 1 : 7, "#1c1512");
  if (mouth > .15) dot(100 + look, 113, 11, 3 + mouth * 8, "#5a2a1c"); else { c.strokeStyle = "#5a2a1c"; c.lineWidth = 4.5; c.lineCap = "round"; c.beginPath(); c.arc(100 + look, 102, 14, .35, Math.PI - .35); c.stroke(); }
  c.restore();
}
