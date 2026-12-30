// Test 3: among the recorded demos, NexusAI is the real thing, running on the big screen.
import { $, el, ask, connect, composer, asks, withWorld, onScreen, wantsMail, mailButton } from "./ask.js";

withWorld((w) => {
  const i = w.projects.findIndex((p) => p.name === "NexusAI"), shot = w.shots[i];
  const screen = el(`<div class="t3" hidden><div class="t3-top"><b>NexusAI</b><span>Live, answering about Ankush</span></div><div class="t3-log" role="log" aria-label="Conversation"></div></div>`);
  document.body.append(screen);
  const log = $(".t3-log", screen), section = $('section[data-stop="5"]');
  const line = (who, text) => { const m = el(`<div class="t3-m ${who}"><p class="ask-text"></p></div>`); $("p", m).textContent = text; log.append(m); log.scrollTop = log.scrollHeight; return $("p", m); };
  line("me", "Hi. This is not a recording. I'm the chatbot Ankush built, and I have read this whole site. Ask me anything about Ankush's work.");

  const tab = $("#shelf").children[i]; tab.append(el(`<i class="t3-live">Live</i>`));
  $(".about", section).textContent = "After hours I build my own products with AI. Pick a project to watch it work. NexusAI runs live here, so you can ask it about me.";

  const steps = el(`<ol class="t3-steps"><li>Takes your question</li><li>Finds the parts of my site that fit</li><li>Writes the answer</li></ol>`), took = el(`<p class="t3-took" aria-live="polite">You are using it now. I built it, and it runs on this page.</p>`);
  const at = (n) => [...steps.children].forEach((li, k) => { li.classList.toggle("on", k <= n); li.classList.toggle("now", k === n); });
  let left = [...asks].sort((a) => a.includes("chatbot") ? -1 : 0);
  const form = composer(async (q) => {
    left = left.filter((x) => x !== q); form.setChips(left.slice(0, 2)); line("you", q); const p = line("me", ""); let first = false;
    p.innerHTML = '<span class="ask-dots"><i></i><i></i><i></i></span>'; at(0); took.textContent = "Working on it."; connect().then(() => { if (!first) at(1); }, () => {});
    const a = await ask(q, (t) => { first = true; at(2); p.textContent = t; log.scrollTop = log.scrollHeight; });
    p.textContent = a; if (wantsMail(a)) p.after(mailButton());
    log.scrollTo({ top: p.parentNode.offsetTop - log.offsetTop - 12, behavior: "smooth" }); at(first ? 3 : -1); took.textContent = first ? "Answered from this site. Try another." : "";
  }, { chips: left.slice(0, 2) });
  const panel = el(`<div class="t3-panel"></div>`); panel.append(form, steps, took); $("#feature > p").after(panel);

  let on = false;
  w.onFeature = (name) => {
    on = name === "NexusAI"; screen.hidden = !on; section.classList.toggle("t3-on", on);
    if (on) { $("#feature > p").textContent = "This one is not a recording. Ask it about me."; at(-1); }
  };
  form.addEventListener("focusin", () => { w.busy = true; }); form.addEventListener("focusout", () => { w.busy = false; });
  const v = new w.T.Vector3(), corner = (x, y) => { v.set(x, y, .07).applyMatrix4(shot.matrixWorld); return onScreen(w, v.x, v.y, v.z); };
  w.tick = () => {
    if (!on) return; if (w.stop !== 5) { w.onFeature(null); return; }
    const a = corner(-.845, .5375), b = corner(.845, .5375), c = corner(-.845, -.5375);
    const W = Math.hypot(b[0] - a[0], b[1] - a[1]), H = Math.hypot(c[0] - a[0], c[1] - a[1]);
    screen.style.width = W + "px"; screen.style.height = H + "px"; screen.style.transform = `matrix(${(b[0] - a[0]) / W},${(b[1] - a[1]) / W},${(c[0] - a[0]) / H},${(c[1] - a[1]) / H},${a[0]},${a[1]})`;
    screen.style.opacity = shot.scale.x > 2.4 ? 1 : 0;
  };
});
