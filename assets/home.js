// Home page only: the skill network and the download badge.
// Without JavaScript both still show their text and final number.
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const seen = (el, run, threshold) =>
  new IntersectionObserver((entries, o) => {
    if (entries.some((e) => e.isIntersecting)) { o.disconnect(); run(); }
  }, { threshold }).observe(el);

// ------------------------------------------------------------ skill network
const net = document.querySelector(".net");
if (net) {
  const nodes = [...net.querySelectorAll("button")];
  const byId = Object.fromEntries(nodes.map((n) => [n.dataset.id, n]));
  const skills = nodes.filter((n) => n.dataset.via);
  const text = net.querySelector(".net-text");
  const svg = net.querySelector("svg");
  // Every skill lists the work it goes through and where it ends up.
  const routes = skills.map((n) => ({
    id: n.dataset.id,
    pairs: n.dataset.via.split(" ").flatMap((v) => [[n.dataset.id, v], ...n.dataset.to.split(" ").map((t) => [v, t])]),
  }));
  const wires = new Map();
  for (const [a, b] of routes.flatMap((r) => r.pairs)) {
    if (wires.has(a + ">" + b)) continue;
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    svg.append(path);
    wires.set(a + ">" + b, { a, b, path });
  }

  const draw = () => {
    const box = svg.getBoundingClientRect();
    const at = (id) => {
      const r = byId[id].querySelector("i").getBoundingClientRect();
      return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top];
    };
    for (const { a, b, path } of wires.values()) {
      const [x1, y1] = at(a), [x2, y2] = at(b), m = (x1 + x2) / 2;
      path.setAttribute("d", `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`);
    }
  };

  const select = (id) => {
    const on = new Set([id]), lit = new Set();
    for (const r of routes) {
      const pairs = r.id === id ? r.pairs
        : r.pairs.some((p) => p.includes(id))
          ? r.pairs.filter(([a, b]) => a === id || b === id || (a === r.id && r.pairs.some(([c, d]) => c === b && d === id)))
          : [];
      for (const [a, b] of pairs) { on.add(a).add(b); lit.add(a + ">" + b); }
    }
    for (const n of nodes) {
      n.classList.toggle("on", on.has(n.dataset.id));
      n.setAttribute("aria-pressed", n.dataset.id === id);
    }
    for (const [key, { path }] of wires) {
      path.classList.toggle("on", lit.has(key));
      if (lit.has(key)) svg.append(path); // lit wires on top
    }
    text.innerHTML = "";
    const name = document.createElement("b");
    name.textContent = byId[id].textContent.trim();
    text.append(name, " " + byId[id].dataset.text);
  };

  // Moves through the skills by itself while on screen. Pointing at a node, or
  // reaching it with the keyboard, shows that node; moving away carries on.
  let timer, at = 0, visible = false, hover = false; // hover: mouse only, as phones keep a tapped button in :hover
  const held = () => hover || net.querySelector("button:focus-visible");
  const wait = (ms) => {
    clearTimeout(timer);
    if (still || !visible) return;
    timer = setTimeout(() => {
      if (!held()) {
        text.removeAttribute("aria-live");
        at = (at + 1) % skills.length;
        select(skills[at].dataset.id);
      }
      wait(2600);
    }, ms);
  };
  const pick = (e) => {
    const n = e.target.closest("button");
    if (!n) return;
    text.setAttribute("aria-live", "polite");
    if (n.getAttribute("aria-pressed") !== "true") select(n.dataset.id);
    if (skills.includes(n)) at = skills.indexOf(n);
    wait(e.pointerType === "touch" ? 6000 : 2600); // a tap has no hover, so give time to read
  };
  net.addEventListener("pointerover", (e) => {
    if (e.pointerType === "touch") return;
    hover = Boolean(e.target.closest("button"));
    pick(e);
  });
  net.addEventListener("click", pick);
  net.addEventListener("focusin", (e) => e.target.matches(":focus-visible") && pick(e));
  net.addEventListener("pointerout", (e) => {
    if (e.pointerType === "touch") return;
    hover = false;
    wait(1200);
  });

  new ResizeObserver(draw).observe(net);
  document.fonts.ready.then(draw);
  select(skills[0].dataset.id);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; wait(2600); }, { threshold: 0.3 }).observe(net);
}

// ----------------------------------------------------------- download badge
const award = document.querySelector(".award");
if (award && !still) {
  const out = award.querySelector("[data-count]");
  const end = Number(out.dataset.count);
  award.classList.add("wait");
  seen(award, () => {
    award.classList.replace("wait", "go");
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / 1800, 1);
      out.textContent = Math.floor(end * (1 - (1 - t) ** 3)) + "k+";
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, 0.5);
}
