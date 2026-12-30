// Test 1: the little 3D me turns round, waves and answers in a speech bubble.
import { $, el, ask, composer, asks, CREDIT, withWorld, faceVisitor, letGo, act, headOf, wantsMail, mailButton } from "./ask.js";

withWorld((w) => {
  const tag = el(`<button type="button" class="t1-tag">Ask me anything</button>`), root = document.documentElement;
  const stage = el(`<div class="t1" role="dialog" aria-label="Ask Ankush" hidden>
    <div class="t1-bubble"><p class="t1-q"></p><p class="ask-text"></p></div>
    <p class="vh" aria-live="polite"></p>
    <div class="t1-foot"></div></div>`);
  document.body.append(tag, stage);
  const bubble = $(".t1-bubble", stage), text = $(".ask-text", stage), said = $(".t1-q", stage), live = $(".vh", stage), foot = $(".t1-foot", stage);
  const back = el(`<button type="button" class="ask-back">Back to my day</button>`);
  let left = [...asks], open = false, waving;

  const intro = $(".intro .line"), invite = el(`<button type="button" class="line">Ask me anything</button>`); intro.replaceWith(invite);
  const HELLO = "Hi, I'm Ankush, as an AI. I built this chatbot myself, and it knows my work. Ask me anything.";
  const form = composer(async (q) => {
    clearTimeout(waving); left = left.filter((x) => x !== q); form.setChips(left);
    said.textContent = q; bubble.classList.remove("long"); text.innerHTML = '<span class="ask-dots"><i></i><i></i><i></i></span>'; $(".ask-mail", bubble)?.remove(); w.pose = "think";
    const a = await ask(q, (t) => { w.pose = "talk"; text.textContent = t; bubble.classList.toggle("long", t.length > 240); bubble.scrollTop = bubble.scrollHeight; });
    text.textContent = live.textContent = a; bubble.classList.toggle("long", a.length > 240); if (wantsMail(a)) bubble.append(mailButton());
    bubble.scrollTop = 0; w.pose = "";
  });
  const bar = el(`<div class="t1-bar"></div>`); bar.append(el(CREDIT), back); foot.append(form, bar);

  const start = () => {
    if (open || w.dawn) return; open = true; root.classList.add("asking"); stage.hidden = false; tag.hidden = true;
    if (w.stop < 0) w.turn(-.45);
    if (!said.textContent) text.textContent = HELLO;
    w.pose = "wave"; waving = setTimeout(() => { if (w.pose === "wave") w.pose = ""; }, 2600);
    if (matchMedia("(pointer: fine)").matches) form.input.focus({ preventScroll: true });
  };
  const stop = () => { if (!open) return; open = false; root.classList.remove("asking"); stage.hidden = true; tag.hidden = false; letGo(w); invite.offsetParent ? invite.focus() : tag.focus(); };
  tag.onclick = invite.onclick = start; back.onclick = stop;
  addEventListener("keydown", (e) => { if (e.key === "Escape") stop(); });

  w.tick = (now) => {
    if (!open) {
      tag.hidden = !w.open || w.dawn || w.shown >= 0 || w.end; if (tag.hidden) return;
      const [x, y] = headOf(w, 1.55), half = tag.offsetWidth / 2 + 8;
      tag.style.transform = `translate(${Math.min(Math.max(x, half), innerWidth - half)}px, ${y}px) translate(-50%, -100%)`; return;
    }
    faceVisitor(w, { size: 2.7, y: 1.6 }); act(w, now);
    const [x, y] = headOf(w); bubble.style.left = x + "px"; bubble.style.bottom = innerHeight - y + 22 + "px"; bubble.style.maxHeight = Math.max(120, y - 100) + "px";
  };
});
