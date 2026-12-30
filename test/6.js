// Test 6: for the simple version. The visitor is the interviewer, and can carry on by email.
import { $, el, ask, composer, CREDIT, mail, portrait, wantsMail, mailButton, still } from "./ask.js";

const start = ["Why should I hire you?", "What do you do when a release gets stuck?", "How do you decide what to build first?", "What have you built with AI?", "What did you do at Tech Prastish?"];
const sec = el(`<section id="interview" class="wrap block t6">
  <div class="t6-who"><canvas width="400" height="400" role="img" aria-label="Drawing of Ankush"></canvas><h2>Interview me now</h2>
  <p>No need to book a slot. The AI version of me has read this whole site and answers in seconds.</p>
  <p>I built that too. It runs on <a href="/projects/nexusai/">NexusAI</a>, my own chatbot platform.</p></div>
  <div class="t6-sheet"><div class="t6-log" role="log" aria-label="Interview"></div><div class="t6-foot"></div></div></section>`);
$("#experience").before(sec);
$(".hero .actions").prepend(el(`<a class="button" href="#interview">Interview me</a>`)); $('.hero .actions a[href^="mailto"]').classList.add("ghost");
$('.hero a[href="#interview"]').onclick = (e) => { e.preventDefault(); sec.scrollIntoView({ behavior: still ? "auto" : "smooth" }); form.input.focus({ preventScroll: true }); };

const c = $("canvas", sec).getContext("2d"), log = $(".t6-log", sec), said = []; let mood = "", left = [...start], drew = 0;
const paint = (now) => { if (now - drew > 45) { drew = now; c.clearRect(0, 0, 400, 400); const t = now / 1000; portrait(c, 0, 0, 400, { mouth: mood === "talk" ? Math.abs(Math.sin(t * 11)) : 0, blink: !still && t % 3.7 < .13, look: mood === "think" ? Math.sin(t * 1.5) * 6 : 0 }); } if (!still) requestAnimationFrame(paint); };
requestAnimationFrame(paint);
const row = (q) => { const r = el(`<div class="t6-qa"><h3></h3><p class="ask-text"></p></div>`); $("h3", r).textContent = q; log.append(r); return $("p", r); };
$(".ask-text", log) ?? (log.innerHTML = `<p class="t6-empty">Your first question goes here. Type one, or start with one of these.</p>`);

const send = el(`<a class="t6-send" hidden>Carry this on by email</a>`);
const form = composer(async (q) => {
  $(".t6-empty", log)?.remove(); left = left.filter((x) => x !== q); form.setChips(left.slice(0, 4)); const p = row(q); p.innerHTML = '<span class="ask-dots"><i></i><i></i><i></i></span>'; log.scrollTop = log.scrollHeight; mood = "think";
  const a = await ask(q, (t) => { mood = "talk"; p.textContent = t; log.scrollTop = log.scrollHeight; }); mood = "";
  p.textContent = a; if (wantsMail(a)) p.after(mailButton()); log.scrollTop = log.scrollHeight; said.push([q, a]);
  const talk = said.slice(-4).map(([x, y]) => `${x}\r\n${y.length > 260 ? y.slice(0, 260) + "…" : y}`).join("\r\n\r\n");
  send.href = `${mail.split("?")[0]}?subject=${encodeURIComponent("Following up on our interview")}&body=${encodeURIComponent(`Hi Ankush,\r\n\r\nI interviewed the AI version of you and would like to carry on with the real one.\r\n\r\n${talk}\r\n\r\n`)}`; send.hidden = false;
}, { hint: "Your question", chips: start.slice(0, 4) });
const bar = el(`<div class="t6-bar"></div>`); bar.append(el(CREDIT), send); $(".t6-foot", sec).append(form, bar);
