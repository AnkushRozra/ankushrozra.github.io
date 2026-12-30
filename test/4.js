// Test 4: write a question on paper. It flies to me and a handwritten reply comes back.
import { $, el, ask, connect, composer, asks, CREDIT, withWorld, faceVisitor, letGo, act, headOf, wantsMail, mailButton, still } from "./ask.js";

withWorld((w) => {
  const root = document.documentElement;
  const pad = el(`<button type="button" class="t4-pad"><b>Ask me anything</b><span>Write it here, I'll write back</span></button>`);
  const stage = el(`<div class="t4" role="dialog" aria-label="Write to Ankush" hidden><div class="t4-paper t4-reply" hidden><p class="t4-q"></p><p class="ask-text"></p><p class="t4-sign">Ankush, as an AI</p></div><div class="t4-paper t4-write"><p class="t4-dear">Dear Ankush,</p></div><p class="vh" aria-live="polite"></p><div class="t4-bar"></div></div>`);
  document.body.append(pad, stage);
  const reply = $(".t4-reply", stage), write = $(".t4-write", stage), text = $(".ask-text", reply), live = $(".vh", stage);
  const back = el(`<button type="button" class="ask-back">Back to my day</button>`); $(".t4-bar", stage).append(el(CREDIT), back);
  let open = false, left = [...asks];
  // One sheet of paper between its place on the screen and my hands.
  const fly = (paper, out) => {
    if (still) return Promise.resolve();
    const r = paper.getBoundingClientRect(), [x, y] = headOf(w), dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2);
    const far = { transform: `translate(${dx}px, ${dy}px) rotate(200deg) scale(.07)`, opacity: .9 }, mid = { transform: `translate(${dx * .45}px, ${dy * .55 - 90}px) rotate(70deg) scale(.38)`, opacity: 1 }, near = { transform: "none", opacity: 1 };
    return paper.animate(out ? [near, mid, far] : [far, mid, near], { duration: 850, easing: "cubic-bezier(.45, .05, .4, 1)" }).finished.catch(() => {});
  };
  const form = composer(async (q) => {
    left = left.filter((x) => x !== q); form.setChips(left); reply.hidden = true; $(".ask-mail", reply)?.remove();
    const note = el(`<div class="t4-paper t4-write t4-sent"><p class="t4-dear">Dear Ankush,</p><p class="t4-ask"></p></div>`); $(".t4-ask", note).textContent = q; stage.append(note);
    w.pose = "catch"; const answer = ask(q, () => { if (w.pose === "think") w.pose = "talk"; });
    await fly(note, true); note.remove(); if (w.pose === "catch") w.pose = "think";
    const a = await answer; w.pose = "wave"; $(".t4-q", reply).textContent = q; text.textContent = live.textContent = a; if (wantsMail(a)) text.after(mailButton());
    reply.hidden = false; reply.scrollTop = 0; await fly(reply, false); setTimeout(() => { if (w.pose === "wave") w.pose = ""; }, 700);
  }, { hint: "write your question here" });
  write.append(form);
  const line = $(".intro .line"), invite = el(`<button type="button" class="line">Ask me anything</button>`); line.replaceWith(invite);
  const start = () => { if (open || w.dawn) return; open = true; root.classList.add("asking"); stage.hidden = false; if (w.stop < 0) w.turn(-.45); w.pose = "wave"; setTimeout(() => { if (w.pose === "wave") w.pose = ""; }, 2200); connect().catch(() => {}); if (matchMedia("(pointer: fine)").matches) form.input.focus({ preventScroll: true }); };
  const stop = () => { if (!open) return; open = false; root.classList.remove("asking"); stage.hidden = true; letGo(w); (invite.offsetParent ? invite : pad).focus(); };
  pad.onclick = invite.onclick = start; back.onclick = stop; addEventListener("keydown", (e) => { if (e.key === "Escape") stop(); });
  w.tick = (now) => { pad.hidden = open || !w.open || w.dawn || w.shown >= 0 || w.end; if (!open) return; const wide = innerWidth > 800; faceVisitor(w, wide ? { size: 2.5, side: 1.7, y: .95 } : { size: 3.4, y: -.6 }); act(w, now); };
});
