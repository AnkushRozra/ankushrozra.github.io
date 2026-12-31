// Ask me anything: my own chatbot, NexusAI (https://rozra.in), inside the day.
// talk(): the little 3D me turns round and answers. live(): NexusAI in my projects is the real product, not a recording.
// plain(): the same chat on the page without 3D. simple(): the chat in the simple version. Only the public website key is here; NexusAI refuses it on other websites.
const HOST = "https://api.rozra.in", KEY = "wk_ca5f75c7aed484032a3b8f318df069520dd416e44c4d00ab";
const mail = document.querySelector('a[href^="mailto:"]')?.getAttribute("href") ?? "mailto:ankush1611996@gmail.com";
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const OFF = "My chatbot is offline right now. Use the Email me button and I'll answer you myself.";
const $ = (s, e = document) => e.querySelector(s);
const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const CREDIT = `<p class="ask-credit">This is an AI version of me. I built the chatbot too: <a href="projects/nexusai/">NexusAI</a></p>`;
const asks = ["Why should I hire you?", "What have you built?", "How did you build this chatbot?", "Are you certified?"];

const tidy = (t) => t.replace(/\*\*/g, "").replace(/^#+\s*/gm, "").replace(/^\s*[-*]\s+/gm, "• ").replace(/[ \t]{2,}/g, " ").replace(/\n{3,}/g, "\n\n").trim();

let link, job, fresh = false;
const visitor = () => { try { return sessionStorage.ask ??= "site_" + crypto.randomUUID(); } catch { return "site_" + Math.random().toString(36).slice(2); } };
const script = (path) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = HOST + path; s.onload = ok; s.onerror = no; document.head.append(s); });
const load = () => window.io ? Promise.resolve() : script("/socket.io.min.js");
// Connects on the first question (or when someone starts typing), not on page load.
function connect() {
  return link ??= (async () => {
    await load();
    return new Promise((ok, no) => {
      const s = window.io(HOST, { path: "/ws", transports: ["websocket", "polling"], reconnectionAttempts: 5, timeout: 8000 });
      const give = setTimeout(() => { s.close(); no(new Error(OFF)); }, 12000);
      s.on("connect", () => s.emit("auth", { apiKey: KEY, deviceId: visitor(), pageUrl: location.href, pageTitle: document.title, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, language: navigator.language, referrer: document.referrer || null }));
      let misses = 0; s.on("connect_error", () => { if (++misses === 3) { clearTimeout(give); s.close(); no(new Error(OFF)); } });
      s.on("auth.success", (d) => { misses = -1e9; clearTimeout(give); if (d.config?.voice_input === false) document.querySelectorAll(".ask-mic").forEach((m) => m.remove()); ok(s); });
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
async function ask(question, onText) {
  if (job) return "One moment, I am still answering your last question.";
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
const wantsMail = (t) => /email me/i.test(t);
const DOTS = '<span class="ask-dots"><i></i><i></i><i></i></span>';
const mailButton = () => el(`<a class="ask-mail" href="${mail}">Email me</a>`);

// Speak instead of typing: NexusAI's own microphone button, fetched on the first tap. What you say lands in the text box, to check and send.
const canSpeak = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
function microphone(f) {
  const mic = $(".ask-mic", f), line = $(".ask-line", f); if (!canSpeak) return mic.remove();
  mic.onclick = async () => {
    mic.disabled = true; $(".ask-note", f)?.remove();
    try { if (!window.NexusVoice) await script("/api/help-page/voice.js"); } catch { mic.disabled = false; return line.after(el(`<p class="ask-note" role="status">Voice is offline right now. You can still type.</p>`)); }
    window.NexusVoice.attach(mic, { input: () => f.input, url: `${HOST}/api/help-page/voice?apiKey=${KEY}` }); mic.focus({ preventScroll: true }); mic.click();
  };
  // Never listen from a chat that is no longer on the screen. The "Listening" line changes twice a second.
  const seen = () => mic.checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) ?? mic.getClientRects().length > 0;
  new MutationObserver(() => { if (mic.classList.contains("nexus-voice-on") && !seen()) mic.click(); }).observe(f, { childList: true, subtree: true });
}

// One line to type in, a microphone, a send button and a few questions to tap.
function composer(onAsk, { hint = "Ask me anything", chips = asks, label = "Your question" } = {}) {
  const f = el(`<form class="ask-form"><div class="ask-line"><input type="text" maxlength="300" autocomplete="off" enterkeyhint="send" placeholder="${hint}" aria-label="${label}"><button type="button" class="ask-mic" aria-label="Speak your question" title="Speak your question"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/></svg></button><button type="submit" aria-label="Ask"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div><div class="ask-chips"></div></form>`);
  const input = $("input", f);
  const go = async (q) => { q = q.trim(); if (!q || f.classList.contains("busy")) return; f.classList.add("busy"); input.value = ""; try { await onAsk(q); } finally { f.classList.remove("busy"); } };
  f.setChips = (list) => $(".ask-chips", f).replaceChildren(...list.map((q) => { const b = el(`<button type="button"></button>`); b.textContent = q; b.onclick = () => go(q); return b; }));
  f.setChips(chips); f.input = input; f.go = go; microphone(f);
  f.addEventListener("submit", (e) => { e.preventDefault(); go(input.value); });
  input.addEventListener("focus", () => connect().catch(() => {}), { once: true });
  input.addEventListener("keydown", (e) => { if (e.key !== "Escape") e.stopPropagation(); }); // arrow keys move the day along; not while typing
  return f;
}
// Phones: keep things above the on-screen keyboard.
const vv = window.visualViewport;
if (vv) { const up = () => document.documentElement.style.setProperty("--kb", Math.max(0, innerHeight - vv.height - vv.offsetTop) + "px"); vv.addEventListener("resize", up); vv.addEventListener("scroll", up); }

// The 3D day, once it is running. Not called when the browser has no 3D.
const withWorld = (fn) => { const go = () => setTimeout(() => fn(window.world)); window.world?.me ? go() : addEventListener("world", go, { once: true }); };
// Where a point of the scene is on the screen.
const onScreen = (w, x, y, z) => { const p = new w.T.Vector3(x, y, z).project(w.cam); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; };
const headOf = (w, up = 0) => { const p = w.me.g.position; return onScreen(w, p.x, p.y + 1.98 + up, p.z); };
// Turn to the visitor and come closer. The clock tower would stand in front of me in some rooms, so it steps aside. side: how far the person stands from the middle.
function faceVisitor(w, { size, side = 0, y }) {
  const a = Math.PI / 4 + w.spin, p = w.me.g.position;
  w.busy = true; w.idea.visible = w.tower.visible = false; w.face = a; w.focus = { look: [p.x + Math.cos(a) * side, p.y + y, p.z - Math.sin(a) * side], size, fit: .8, full: true, panel: 0 };
}
function letGo(w) { w.busy = false; w.idea.visible = w.tower.visible = true; w.face = w.focus = undefined; w.pose = ""; }
// How the little person moves while chatting. Called every frame.
function act(w, now) {
  const [l, r] = w.me.arms, t = now * .001; l.rotation.z = r.rotation.z = 0; w.me.top.rotation.set(0, 0, 0); w.mouth.scale.y = 1;
  if (still || !w.pose) return;
  if (w.pose === "wave") { r.rotation.x = -.1; r.rotation.z = 2.5 + Math.sin(t * 11) * .35; }
  if (w.pose === "think") { r.rotation.x = -2.3; r.rotation.z = -.45; w.me.top.rotation.set(0, Math.sin(t * 1.4) * .25, .1); }
  if (w.pose === "talk") { l.rotation.x = -.75 + Math.sin(t * 5) * .35; r.rotation.x = -.9 + Math.sin(t * 6.3) * .4; w.me.top.rotation.y = Math.sin(t * 2.2) * .13; w.mouth.scale.y = .5 + Math.abs(Math.sin(t * 13)) * 1.3; }
  if (w.pose === "catch") { l.rotation.x = r.rotation.x = -2.7; }
}

// The little 3D me turns round, waves and answers in a speech bubble.
function talk(w) {
  const tag = el(`<button type="button" class="talk-tag">Ask me anything</button>`), root = document.documentElement;
  const stage = el(`<div class="talk" role="dialog" aria-label="Ask Ankush" hidden>
    <div class="talk-bubble"><p class="talk-q"></p><div class="talk-scroll"><p class="ask-text"></p></div></div>
    <p class="vh" aria-live="polite"></p>
    <div class="talk-foot"></div></div>`);
  document.body.append(tag, stage);
  const bubble = $(".talk-bubble", stage), scroll = $(".talk-scroll", stage), more = () => scroll.classList.toggle("more", scroll.scrollHeight - scroll.clientHeight - scroll.scrollTop > 6), text = $(".ask-text", stage), said = $(".talk-q", stage), live = $(".vh", stage), foot = $(".talk-foot", stage);
  const day = $(".day"), back = el(`<button type="button" class="ask-back">Back to my day</button>`);
  let left = [...asks], open = false, waving;

  const intro = $(".intro .line"), invite = el(`<button type="button" class="line">Ask me anything</button>`); intro.replaceWith(invite);
  scroll.addEventListener("scroll", more, { passive: true }); new ResizeObserver(more).observe(scroll); new ResizeObserver(more).observe(text);
  const HELLO = "Hi, I'm Ankush, as an AI. I built this chatbot myself, and it knows my work. Ask me anything.";
  const form = composer(async (q) => {
    clearTimeout(waving); left = left.filter((x) => x !== q); form.setChips(left);
    said.textContent = q; bubble.classList.remove("long"); text.innerHTML = DOTS; $(".ask-mail", bubble)?.remove(); w.pose = "think";
    const a = await ask(q, (t) => { w.pose = "talk"; text.textContent = t; bubble.classList.toggle("long", t.length > 240); scroll.scrollTop = scroll.scrollHeight; });
    text.textContent = live.textContent = a; bubble.classList.toggle("long", a.length > 240); if (wantsMail(a)) bubble.append(mailButton());
    scroll.scrollTop = 0; w.pose = "";
  });
  const bar = el(`<div class="talk-bar"></div>`); bar.append(el(CREDIT), back); foot.append(form, bar);

  const start = () => {
    if (open || w.dawn) return; open = true; root.classList.add("asking"); stage.hidden = false; tag.hidden = true;
    if (w.stop < 0) w.turn(-.45);
    if (!said.textContent) text.textContent = HELLO;
    connect().catch(() => { if (open && !said.textContent) { text.textContent = OFF; $(".ask-mail", bubble) ?? bubble.append(mailButton()); } });
    w.pose = "wave"; waving = setTimeout(() => { if (w.pose === "wave") w.pose = ""; }, 2600);
    if (matchMedia("(pointer: fine)").matches) form.input.focus({ preventScroll: true });
  };
  const stop = () => { if (!open) return; open = false; root.classList.remove("asking"); stage.hidden = true; tag.hidden = false; letGo(w); invite.offsetParent ? invite.focus() : tag.focus(); };
  tag.onclick = invite.onclick = start; back.onclick = stop;
  addEventListener("keydown", (e) => { if (e.key === "Escape") stop(); });

  return (now) => {
    if (!open) {
      tag.hidden = !w.open || w.dawn || w.shown >= 0 || w.end; if (tag.hidden) return;
      const low = innerHeight <= 500 && innerWidth > innerHeight, dock = low || (w.stop > 0 && innerWidth <= 800); tag.classList.toggle("dock", dock); if (dock) { tag.style.transform = ""; return; } // phones: in a free spot, so it covers nobody in the room
      const desk = w.stop === 5; tag.classList.toggle("side", desk); // at my desk the projects hang above me, so the label stands beside me
      if (desk) { const p = w.me.g.position, [x, y] = onScreen(w, p.x + .45, p.y + 1, p.z); tag.style.transform = `translate(${x + 14}px, ${Math.min(y, day.offsetTop - 34)}px) translateY(-50%)`; return; }
      const [x, y] = headOf(w, 1.55), half = tag.offsetWidth / 2 + 8;
      tag.style.transform = `translate(${Math.min(Math.max(x, half), innerWidth - half)}px, ${y}px) translate(-50%, -100%)`; return;
    }
    faceVisitor(w, { size: 2.7, y: 1.75 }); act(w, now);
    const [x, y] = headOf(w); const half = bubble.offsetWidth / 2 + 12; bubble.style.left = Math.min(Math.max(x, half), innerWidth - half) + "px"; bubble.style.bottom = innerHeight - y + 22 + "px"; bubble.style.maxHeight = Math.max(120, y - (innerHeight <= 500 ? 34 : 100)) + "px";
  };
}

// A list of messages. Returns: say a line, and answer a question.
function chat(log) {
  const line = (who, text) => { const m = el(`<div class="chat-line ${who}"><p class="ask-text"></p></div>`); $("p", m).textContent = text; log.append(m); log.scrollTop = log.scrollHeight; return $("p", m); };
  const answer = async (q, onStart) => {
    line("you", q); const p = line("me", ""); let started = false; p.innerHTML = DOTS;
    const a = await ask(q, (t) => { if (!started) { started = true; onStart?.(); } p.textContent = t; log.scrollTop = log.scrollHeight; });
    p.textContent = a; if (wantsMail(a)) p.after(mailButton());
    log.scrollTo({ top: p.parentNode.offsetTop - log.offsetTop - 12, behavior: still ? "auto" : "smooth" }); return started;
  };
  return { line, answer };
}

// Among the recorded demos, NexusAI is the real thing, running on the big screen. When it is offline, the recording plays instead.
function live(w) {
  const i = w.projects.findIndex((p) => p.name === "NexusAI"), shot = w.shots[i], section = $('section[data-stop="5"]'), note = $("#feature > p");
  const screen = el(`<div class="live-screen" hidden><div class="live-top"><b>NexusAI</b><span>Live, answering about Ankush</span></div><div class="live-log" role="log" aria-label="Conversation" tabindex="0"></div></div>`);
  document.body.append(screen); w.live = "NexusAI";
  const { line, answer } = chat($(".live-log", screen));
  line("me", "Hi. This is not a recording. I'm the chatbot Ankush built, and I have read this whole site. Ask me anything about Ankush's work.");
  const badge = el(`<i class="live-tag">Live</i>`); $("#shelf").children[i].append(badge);
  $(".about", section).textContent = "After hours I build my own products with AI. Pick a project to watch it work. NexusAI runs live here, so you can ask it about me.";

  const steps = el(`<ol class="live-steps"><li>Takes your question</li><li>Finds the parts of my site that fit</li><li>Writes the answer</li></ol>`), state = el(`<p class="live-state" aria-live="polite">You are using it now. I built it, and it runs on this page.</p>`);
  const at = (n) => [...steps.children].forEach((li, k) => { li.classList.toggle("on", k <= n); li.classList.toggle("now", k === n); });
  let left = [...asks].sort((a) => a.includes("chatbot") ? -1 : 0), on = false;
  const form = composer(async (q) => {
    left = left.filter((x) => x !== q); form.setChips(left.slice(0, 2)); at(0); state.textContent = "Working on it."; let started = false; connect().then(() => { if (!started) at(1); }, () => {});
    const ok = await answer(q, () => { started = true; at(2); });
    at(ok ? 3 : -1); state.textContent = ok ? "Answered from this site. Try another." : "";
  }, { chips: left.slice(0, 2) });
  const panel = el(`<div class="live-panel"></div>`); panel.append(form, steps, state); note.after(panel);

  const set = (yes) => { on = yes; screen.hidden = !yes; section.classList.toggle("live-on", yes); if (!yes) w.busy = false; };
  w.onFeature = (name) => {
    if (name !== "NexusAI") return set(false);
    if (!w.live) { note.textContent = "The live chat is offline right now, so here is a recording. " + note.textContent; return; }
    set(true); note.textContent = "This one is not a recording. Ask it about me."; at(-1);
    connect().catch(() => { w.live = null; badge.remove(); if (on) { set(false); note.textContent = "The live chat is offline right now, so here is a recording."; w.playDemo(); } });
  };
  form.addEventListener("focusin", () => { w.busy = true; }); form.addEventListener("focusout", () => { w.busy = false; });
  // Lay the page's own chat exactly over the screen in the scene.
  const v = new w.T.Vector3(), corner = (x, y) => { v.set(x, y, .07).applyMatrix4(shot.matrixWorld); return onScreen(w, v.x, v.y, v.z); };
  return () => {
    if (!on) return; if (w.stop !== 5) return set(false);
    const a = corner(-.845, .5375), b = corner(.845, .5375), c = corner(-.845, -.5375);
    const W = Math.hypot(b[0] - a[0], b[1] - a[1]), H = Math.hypot(c[0] - a[0], c[1] - a[1]);
    screen.style.width = W + "px"; screen.style.height = H + "px"; screen.style.transform = `matrix(${(b[0] - a[0]) / W},${(b[1] - a[1]) / W},${(c[0] - a[0]) / H},${(c[1] - a[1]) / H},${a[0]},${a[1]})`;
    screen.style.opacity = shot.scale.x > 2.4 ? 1 : 0;
  };
}

// No 3D: the same chat as a normal part of the page.
function plain() {
  if ($(".ask-plain")) return;
  const s = el(`<section class="ask-plain"><h2>Ask me anything</h2>${CREDIT}<div class="plain-log" role="log" aria-label="Conversation"></div></section>`), { answer } = chat($(".plain-log", s));
  s.append(composer((q) => answer(q))); $(".intro").after(s);
}

// The simple version: a conversation beside a small portrait of me (the section itself is in build.mjs).
function simple(s) {
  const log = $(".chat-log", s), { line, answer } = chat(log);
  line("me", "Hi, I'm Ankush, as an AI. I know my work history, skills and projects. What would you like to know?");
  let left = [...asks];
  const form = composer(async (q) => {
    left = left.filter((x) => x !== q); form.setChips(left);
    await answer(q, () => s.classList.add("talking")); s.classList.remove("talking");
  });
  log.after(form);
  document.addEventListener("click", (e) => { if (e.target.closest('a[href="#ask"]') && matchMedia("(pointer: fine)").matches) form.input.focus({ preventScroll: true }); });
}

if ($("#ask")) simple($("#ask"));
else if (document.documentElement.classList.contains("live")) {
  withWorld((w) => { const a = talk(w), b = live(w); w.tick = (now) => { a(now); b(); }; });
  $("#scene").addEventListener("webglcontextlost", () => setTimeout(plain));
} else plain();
