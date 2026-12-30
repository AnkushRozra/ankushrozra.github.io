// Test 5: ask, and I walk to the room that fits the answer.
import { $, el, ask, composer, asks, withWorld, wantsMail, mailButton, act, still } from "./ask.js";

const ROOMS = [
  [0, /career|history|experience|years|background|study|stud|degree|college|educat|first job|tech prastish|wbo|promot|yourself|who are you|certif/i],
  [1, /scrum|stand-?up|team|agile|lead|people|conflict|manage/i],
  [2, /plan|priorit|roadmap|prd|stor(y|ies)|backlog|stakeholder|requirement/i],
  [4, /release|quality|test|qa|bug|risk|go or no|launch/i],
  [3, /develop|designer|debug|engineer|technical|aws|api|skills|tools/i],
  [5, /project|built|build|chatbot|made|package|python|pypi|ai\b|product/i],
];
withWorld((w) => {
  const main = $("main"), names = ["On the way in", "Stand-up", "Planning wall", "Build floor", "Go or no-go", "My own desk"];
  const card = el(`<div class="t5-card" hidden><p class="t5-where"></p><h2></h2><p class="ask-text"></p><p class="vh" aria-live="polite"></p><p class="row"><button type="button" class="line">See this room</button></p></div>`); main.prepend(card);
  const text = $(".ask-text", card), row = $(".row", card), see = $("button", row);
  const bar = el(`<div class="t5-bar"></div>`); document.body.append(bar);
  let mine = false, left = [...asks];
  const close = () => { card.hidden = true; main.classList.remove("t5-on"); };
  const route = (s) => {
    const p = w.projects.findIndex((x) => s.toLowerCase().includes(x.name.toLowerCase())); if (p >= 0) return { room: 5, project: p };
    if (/chatbot/i.test(s)) return { room: 5, project: w.projects.findIndex((x) => x.name === "NexusAI") };
    if (/contact|email|hire|hiring|reach|talk to|salary|notice|available|join/i.test(s)) return { room: 5, end: true };
    const r = ROOMS.find(([, re]) => re.test(s)); return r && { room: r[0] };
  };
  const walk = (r) => {
    mine = true; if (w.stop !== r.room || w.end) w.goTo(r.room); mine = false;
    $(".t5-where", card).textContent = r.end ? "Let's talk" : names[r.room];
    if (r.end) { mine = true; w.closing(); mine = false; }
    else if (r.project !== undefined) { const wait = setInterval(() => { if (w.stop !== 5 || card.hidden) return clearInterval(wait); if (!w.moving) { clearInterval(wait); if (w.shown !== r.project) w.feature(r.project); } }, 200); }
  };
  const form = composer(async (q) => {
    left = left.filter((x) => x !== q); form.setChips(left); form.input.blur(); $(".ask-mail", card)?.remove();
    card.hidden = false; main.classList.add("t5-on"); $("h2", card).textContent = q; see.hidden = true;
    text.innerHTML = '<span class="ask-dots"><i></i><i></i><i></i></span>'; $(".t5-where", card).textContent = "";
    let r = route(q); if (r) { $(".t5-where", card).textContent = "Come with me"; walk(r); }
    const a = await ask(q, (t) => { text.textContent = t; card.scrollTop = card.scrollHeight; });
    text.textContent = $(".vh", card).textContent = a; card.scrollTop = 0; if (wantsMail(a)) row.prepend(mailButton()); see.hidden = w.stop < 0;
  }, { hint: "Ask me anything, I'll walk you there" });
  bar.append(form, el(`<p class="ask-credit t5-credit">AI version of me, on a chatbot I built: <a href="/projects/nexusai/">NexusAI</a></p>`));
  see.onclick = close; w.onShow = () => { if (!mine) close(); };
  new ResizeObserver(() => document.documentElement.style.setProperty("--ask", bar.offsetHeight + "px")).observe(bar);
  w.tick = (now) => { bar.classList.toggle("off", !w.open || w.dawn); };
});
