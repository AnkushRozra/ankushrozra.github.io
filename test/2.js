// Test 2: at the end of the day the big screen on the wall becomes a video call with the AI me.
import { $, el, ask, composer, asks, CREDIT, OFF, withWorld, act, portrait, wantsMail, mailButton, still } from "./ask.js";

withWorld((w) => {
  const { T } = w, small = innerWidth <= 800, W = small ? 820 : 1200, H = Math.round(W * (small ? .82 : .6467)), tile = 330, end = $(".end");
  const HELLO = "The day is done, so I have time. Ask me anything about my work.";
  let q = "", a = HELLO, mood = "", up = false, timer, dirty = true, drew = 0, left = [...asks];
  const map = w.drawn(W, H, () => {}), c = map.image.getContext("2d");
  const wrap = (text, width) => text.split("\n").flatMap((p) => { const out = []; let line = ""; for (const word of p.split(" ")) { const next = line ? line + " " + word : word; if (c.measureText(next).width > width && line) { out.push(line); line = word; } else line = next; } return [...out, line]; });
  function paint(now) {
    c.fillStyle = "#07382b"; c.fillRect(0, 0, W, H);
    const t = now / 1000, talking = mood === "talk", moves = { mouth: talking ? Math.abs(Math.sin(t * 11)) : 0, blink: !still && t % 3.7 < .13, look: mood === "think" ? Math.sin(t * 1.5) * 6 : 0 };
    if (small) { c.fillStyle = "#0c5a43"; c.beginPath(); c.roundRect(28, 24, 132, 132, 26); c.fill(); portrait(c, 28, 24, 132, moves); }
    else { c.fillStyle = "#0c5a43"; c.beginPath(); c.roundRect(36, 110, tile, H - 146, 34); c.fill();
    portrait(c, 36 + tile / 2 - tile * .7, H - 36 - tile * 1.4 + (still ? 0 : Math.sin(t * 1.6) * 4), tile * 1.4, moves); }
        c.textBaseline = "alphabetic"; c.fillStyle = "#fff"; c.font = "600 38px Geist, Segoe UI, sans-serif"; c.fillText("Ankush, as an AI", small ? 184 : 40, small ? 84 : 70);
    c.font = "500 32px Geist, Segoe UI, sans-serif"; c.textAlign = small ? "left" : "right"; c.fillStyle = "#c6f26b"; c.fillText("Live on NexusAI", small ? 184 : W - 40, small ? 128 : 70); c.textAlign = "left";
    let y = small ? 214 : 150; const x = small ? 34 : tile + 80, room = W - x - (small ? 34 : 44);
    if (q) { c.fillStyle = "#c6f26b"; c.font = "500 34px Geist, Segoe UI, sans-serif"; for (const l of wrap(q, room).slice(0, 2)) { c.fillText(l, x, y); y += 42; } y += 14; }
    c.fillStyle = "#fff";
    if (mood === "think") { for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + 14 + i * 42, y + 16 + (still ? 0 : Math.sin(t * 6 - i) * 8), 11, 0, 7); c.fill(); } }
    else { let size = small ? 50 : 58, lines; do { size -= 2; c.font = `500 ${size}px Geist, Segoe UI, sans-serif`; lines = wrap(a, room); } while (size > 26 && y + lines.length * size * 1.32 > H - 40); lines.forEach((l, i) => c.fillText(l, x, y + size * .7 + i * size * 1.32)); }
    map.needsUpdate = true;
  }
  const g = new T.Group(); g.position.set(.25, 2.95, .45); g.visible = false; w.home.add(g);
  w.box(5.7, 5.5 * H / W + .16, .14, "#10201a", 0, 0, 0, g);
  w.put(new T.PlaneGeometry(5.5, 5.5 * H / W), new T.MeshBasicMaterial({ map, toneMapped: false }), 0, 0, .08, g).castShadow = false;

  const live = el(`<p class="vh" aria-live="polite"></p>`);
  const form = composer(async (question) => {
    left = left.filter((x) => x !== question); form.setChips(left.slice(0, 2)); $(".ask-mail", end)?.remove(); raise();
    q = question; mood = "think"; w.pose = "";
    a = await ask(question, (t) => { a = t; mood = "talk"; }); mood = ""; dirty = true; live.textContent = a;
    if (wantsMail(a) && a !== OFF) form.after(mailButton());
  }, { hint: "Ask the screen", chips: asks.slice(0, 2) });
  $(".end > p").textContent = "Before you go: the big screen is me, as an AI. Ask it anything.";
  $(".end > p").after(form, el(CREDIT), live);
  form.input.addEventListener("focus", () => { if (w.end) raise(); });
  // Typing on a phone must not scroll the day on
  const grow = (k) => { const s = .02 + .98 * k; g.scale.set(s, s, s); };
  function raise() { clearTimeout(timer); if (up) return; up = g.visible = dirty = true; w.focus = w.close; w.tween(700, (t) => grow(w.ease(t))); }
  function drop() { clearTimeout(timer); if (!up) return; up = false; w.focus = undefined; g.visible = false; }
  w.onShow = (n) => { if (n === 6) timer = setTimeout(raise, still ? 0 : 3400); else drop(); };
  w.tick = (now) => { if (!up || now - drew < 45 || (still && !dirty)) return; drew = now; dirty = false; paint(now); };
});
