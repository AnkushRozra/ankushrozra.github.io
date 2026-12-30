// Builds index.html (the interactive world), simple/index.html and projects/<slug>/index.html from content/.
// Needs only Node.js:  node build.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { projects } from "./content/projects.mjs";
import { packages, pypiProfile } from "./content/packages.mjs";
import { site, person, snapshot, experience, skills, credentials, network } from "./content/resume.mjs";

const whatsapp = `https://wa.me/${person.phone.replace(/\D/g, "")}?text=${encodeURIComponent(person.hello.body.trim())}`;
const mail = `mailto:${person.email}?subject=${encodeURIComponent(person.hello.subject)}&amp;body=${encodeURIComponent(person.hello.body.replace(/\n/g, "\r\n"))}`;
const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const dl = JSON.parse(readFileSync("content/downloads.json", "utf8"));
const num = (n) => n.toLocaleString("en-US");
// 65,116 becomes "65k+": rounded down, so it is never overstated.
const thousands = (n) => Math.floor(n / 1000);
const short = (n) => (n < 1000 ? String(n) : `${thousands(n)}k+`);
const totalDownloads = packages.reduce((sum, p) => sum + dl.total[p.id], 0);
const byDownloads = [...packages].sort((a, b) => dl.total[b.id] - dl.total[a.id]);
const updated = new Date(dl.updated).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const milestone = [1e6, 5e5, 25e4, 1e5, 5e4, 1e4].find((m) => totalDownloads >= m);
// Changes whenever the file does, so browsers never pair a new page with old styles or scripts.
const versioned = (file) => `${file}?v=${createHash("sha256").update(readFileSync(file, "utf8").replace(/\r\n/g, "\n")).digest("hex").slice(0, 8)}`;
const CSS = versioned("assets/style.css");
const MINI = "world/miniature.webp"; // 36 views of the island, drawn by scripts/miniature.mjs
const FOLD_JS = versioned("assets/fold.js");
const HOME_JS = versioned("assets/home.js");
const PROJECT_JS = versioned("assets/project.js");
const RESUME = "assets/Ankush-Kumar-Resume.pdf";

// Real width/height of each picture, so the page doesn't jump while loading.
function size(file) {
  const b = readFileSync(`assets/img/${file}`);
  const kind = b.toString("latin1", 12, 16);
  if (kind === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (kind === "VP8L") {
    const n = b.readUInt32LE(21);
    return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1];
  }
  if (kind === "VP8X") return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  throw new Error(`Not a WebP picture: ${file}`);
}
const img = (root, [file, alt], { eager = false } = {}) => {
  const [w, h] = size(file);
  return `<img src="${root}assets/img/${file}" alt="${esc(alt)}" width="${w}" height="${h}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
};

const links = () =>
  [
    ["Email", `${mail}`, person.email],
    ["Phone", `tel:${person.phone.replace(/\s/g, "")}`, person.phone],
    ["WhatsApp", whatsapp, person.phone],
    ["LinkedIn", person.linkedin, person.linkedin.replace("https://www.", "")],
    site.github && ["GitHub", site.github, site.github.replace("https://", "")],
  ].filter(Boolean);

const githubMark = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>';

function page({ root, title, description, image, path, body, script, ask }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
${site.url ? `<meta property="og:url" content="${site.url}/${path}">${image ? `\n<meta property="og:image" content="${site.url}/assets/img/${image}">` : ""}\n<link rel="canonical" href="${site.url}/${path}">` : ""}
<link rel="icon" href="${root}assets/icon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400..700&display=swap">
<link rel="stylesheet" href="${root}${CSS}">\n<script src="${root}${FOLD_JS}"></script>${script ? `\n<script type="module" src="${root}${script}"></script>` : ""}${ask ? `\n<link rel="stylesheet" href="${root}${versioned("world/ask.css")}">\n<script type="module" src="${root}${versioned("world/ask.js")}"></script>` : ""}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top wrap">
  <a class="name" href="${root}simple/">${esc(person.name)}</a>
  <a class="to-world" href="${root}" data-fold="world"><span class="isle"><img src="${root}${MINI}" alt=""></span><span>Walk <i>through </i>my day</span></a>
  <nav aria-label="Main">
    <a href="${root}simple/#experience">Experience</a>
    <a href="${root}simple/#built">Things I built</a>
    <a class="button small" href="${root}${RESUME}">Resume</a>
  </nav>
</header>
<main id="main">
${body}
</main>
<footer id="contact" class="contact">
  <div class="wrap">
    <h2>Hiring for a product or project role? Let's talk.</h2>
    <dl>${links().map(([k, href, text]) => `<div><dt>${k}</dt><dd><a href="${href}">${esc(text)}</a></dd></div>`).join("")}</dl>
    <p class="fine">${esc(person.name)}, ${esc(person.place)}</p>
  </div>
</footer>
</body>
</html>
`;
}

// Workflow diagram for SprintLens. Plain HTML, so the text stays readable on phones.
const wires = (d) => `<svg class="wires" viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true">${[50, 150, 250]
  .map((x) => `<path d="${d === "in" ? `M${x} 0C${x} 24 150 16 150 40` : `M150 0C150 24 ${x} 16 ${x} 40`}"/>`).join("")}</svg>`;
const flow = () => `<div class="flow">
  <p>What it collects</p>
  <ul><li><b>Jira</b> tickets and worklogs</li><li><b>Pull requests</b> and reviews</li><li><b>Leave</b> and late arrivals</li></ul>
  ${wires("in")}
  <div class="core"><strong>SprintLens</strong><span>syncs automatically</span></div>
  ${wires("out")}
  <ul class="out"><li><b>Dashboard</b> live progress</li><li><b>Weekly report</b> generated</li><li><b>Email</b> sent to inboxes</li></ul>
  <p>What people get</p>
</div>`;

// Skill network. Buttons carry the text; assets/home.js draws the lines.
const node = (n) => `<li><button type="button" data-id="${n.id}" data-text="${esc(n.text)}"${n.via ? ` data-via="${n.via}" data-to="${n.to}"` : ""}><i></i><span>${esc(n.name)}</span></button></li>`;
const column = (cls, label, list) => `<ul class="${cls}" aria-label="${label}">${list.map(node).join("")}</ul>`;
const skillNetwork = () => `<div class="net" role="group" aria-label="Skill network">
    <p class="net-hint">Pick a skill to see where I have used it</p>
    <div class="net-map">
      <svg aria-hidden="true"></svg>
      ${column("net-in", "Skills", network.skills)}
      ${column("net-mid", "What I do with them", network.work)}
      ${column("net-out", "Where I used them", network.used)}
    </div>
    <p class="net-text"><b>${esc(network.skills[0].name)}</b> ${esc(network.skills[0].text)}</p>
  </div>`;

// Award seal: a scalloped edge, a progress ring and a crown.
const scallop = Array.from({ length: 96 }, (_, i) => {
  const a = (i / 96) * 2 * Math.PI, r = 91 + 5 * Math.cos(16 * a);
  return `${(100 + r * Math.cos(a)).toFixed(1)} ${(100 + r * Math.sin(a)).toFixed(1)}`;
}).join("L");
const sparks = Array.from({ length: 14 }, (_, i) => `<i style="--a:${Math.round((i * 360) / 14)}deg;--d:${[118, 145, 128][i % 3]}px"></i>`).join("");
const seal = () => `<div class="seal" aria-hidden="true">${sparks}<svg viewBox="0 0 200 200">
        <path class="edge" d="M${scallop}Z"/>
        <circle class="face" cx="100" cy="100" r="74"/>
        <circle class="ring" cx="100" cy="100" r="66" pathLength="100"/>
        <path class="crown" d="M62 122L56 78L80 96L100 64L120 96L144 78L138 122Z"/>
        <path class="crown" d="M63 129H137V138H63Z"/>
      </svg></div>`;

// ---------------------------------------------------------------- home page
const lead = projects.filter((p) => p.lead);
const small = projects.filter((p) => !p.lead);
const cover = projects.find((p) => p.images.length).images[0][0]; // picture for link previews
// SprintLens is internal, so its card shows a small diagram and not a screenshot.
const sketch = () => `<span class="frame sketch" aria-hidden="true"><i>Jira</i><i>Pull requests</i><i>Leave</i><b>Weekly report</b></span>`;
const card = (p, root, base) => `    <li><a href="${base}${p.slug}/">
      ${p.flow ? sketch() : `<span class="frame">${img(root, p.thumb ?? p.images[0])}</span>`}
      <h3>${esc(p.name)}</h3>
      <p>${esc(p.tagline)}</p>
    </a></li>`;
const SHOWN = 4; // resume points shown before "More from this role"

// The little person from the 3D day, drawn flat. world/ask.js makes me talk.
const portrait = `<svg viewBox="30 24 140 176" aria-hidden="true"><rect x="38" y="136" width="124" height="100" rx="52" fill="#c6f26b"/><ellipse cx="100" cy="86" rx="52" ry="54" fill="#8d5a3b"/><path d="M45 84C38 14 162 14 155 84C146 58 120 54 96 56C74 58 54 62 45 84Z" fill="#1c1512"/><g class="eyes" fill="#1c1512"><ellipse cx="80" cy="90" rx="6" ry="7"/><ellipse cx="120" cy="90" rx="6" ry="7"/></g><path class="shut" d="M86.9 106.8A14 14 0 0 0 113.1 106.8" fill="none" stroke="#5a2a1c" stroke-width="4.5" stroke-linecap="round"/><ellipse class="open" cx="100" cy="113" rx="11" ry="9" fill="#5a2a1c"/></svg>`;
const home = `
<section class="hero wrap">
  <div>
    <p class="role">${esc(person.title)}</p>
    <h1>${esc(person.headline)}</h1>
    <p class="intro">${esc(person.intro)}</p>
    <p class="actions"><a class="button" href="${mail}">Email me</a><a class="button ghost" href="#ask">Ask me anything</a><a class="button ghost" href="${person.linkedin}">LinkedIn</a><a class="button ghost" href="${site.github}">GitHub</a><a class="button ghost" href="../${RESUME}">Download resume</a></p>
  </div>
  ${skillNetwork()}
</section>

<section class="wrap" aria-label="At a glance">
  <dl class="snapshot">${snapshot.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
</section>

<section id="ask" class="wrap ask-simple">
  <div class="ask-who">
    <div><h2>Ask me anything</h2>
    <p>This is an AI version of me. I built the chatbot too: <a href="../projects/nexusai/">NexusAI</a></p></div>
    ${portrait}
  </div>
  <div class="ask-chat"><div class="chat-log" role="log" aria-label="Conversation" tabindex="0"></div><noscript>The chat needs JavaScript. You can <a href="${mail}">email me</a> instead.</noscript></div>
</section>

<section id="experience" class="wrap block">
  <h2>Experience</h2>
${experience.map((j) => {
  const li = (x) => `<li>${esc(x)}</li>`;
  const more = j.points.slice(SHOWN);
  return `  <article class="job">
    <header><h3>${esc(j.role)}</h3><p>${esc(j.company)}</p><p class="dates">${esc(j.dates)}</p></header>
    <div>${j.note ? `<p class="note">${esc(j.note)}</p>` : ""}<ul>${j.points.slice(0, SHOWN).map(li).join("")}</ul>${more.length ? `<details><summary>More from this role</summary><ul>${more.map(li).join("")}</ul></details>` : ""}</div>
  </article>`;
}).join("\n")}
</section>

<section class="wrap block pair">
  <div><h2>Skills</h2><dl class="facts">${skills.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></div>
  <div><h2>Certifications and education</h2><dl class="facts stacked">${credentials.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></div>
</section>

<section id="built" class="built">
  <div class="wrap">
    <h2>Things I built myself</h2>
    <p class="intro">Mostly my own products, designed and built with Claude and other AI tools.</p>
    <ul class="cards">
${projects.filter((p) => p.home).sort((a, b) => a.home - b.home).map((p) => card(p, "../", "../projects/")).join("\n")}
    </ul>
    <p class="actions"><a class="button" href="../projects/">See all ${projects.length} projects</a></p>
  </div>
</section>

<section id="packages" class="wrap block">
  <div class="pk-head">
    <div>
      <h2>Python packages I published</h2>
      <p class="intro">${packages.length} open-source packages on PyPI, mostly connecting Python to tools that teams use every day.</p>
      <p class="actions"><a class="button" href="${pypiProfile}">PyPI profile</a></p>
    </div>
    <div class="award">
      ${seal()}
      <div>
        <p class="count"><strong data-count="${thousands(totalDownloads)}">${short(totalDownloads)}</strong> downloads on PyPI</p>
        ${milestone ? `<p class="milestone">Passed ${num(milestone)} downloads</p>` : ""}
        <p class="fresh">Updated daily</p>
      </div>
    </div>
  </div>
  <ul class="pk-grid">
${byDownloads.filter((p) => p.home !== false).map((p) => `    <li><a href="../packages/#${p.id}"><span class="n">${short(dl.total[p.id])}</span><h3>${esc(p.name)}</h3><p>${esc(p.about)}</p></a></li>`).join("\n")}
    <li class="more"><a href="../packages/">See all ${packages.length} packages</a></li>
  </ul>
</section>`;

// The home page is the interactive world: words in content/world.html, everything else in world/.
// Demos on the big screen (assets/demo). Most are cut from each project's own recording; these three are drawn.
const demoSteps = {
  SprintLens: [[0, "Collects the data", "Jira tickets, pull request reviews and leave, without copying."], [3.8, "Shows one view", "The whole sprint on a live dashboard."], [7.8, "Writes the report", "The week is put together by itself."], [12, "Emails it", "Nobody has to remember to send it."]],
  SendLater: [[0, "Pick people or groups", "Several at once, from your own chats."], [3.9, "Write the message", "Now, while you remember it."], [7.6, "Set the time", "It waits in a queue that survives restarts."], [11.8, "It sends itself", "Each one shows as pending, sent or failed."]],
  ScanToPay: [[0, "The main camera is broken", "So payment codes can't be scanned."], [3.9, "Use a lens that works", "It zooms by itself until it finds the code."], [7.8, "Check who you are paying", "Then choose Google Pay or CRED."], [12, "Pay as usual", "The PIN is only entered in the payment app."]],
};
const homeTitle = `${person.name}, ${person.title}`;
const fields = {
  meta: `<title>${esc(homeTitle)}</title>
<meta name="description" content="${esc(person.intro)}">
<meta property="og:title" content="${esc(homeTitle)}">
<meta property="og:description" content="Walk through a working day with me, from a rough idea in the morning to a finished product at night.">
<meta property="og:type" content="website">
<meta property="og:url" content="${site.url}/">
<meta property="og:image" content="${site.url}/assets/img/world.webp">
<link rel="canonical" href="${site.url}/">`,
  demos: JSON.stringify(Object.fromEntries(projects.map((p) => [p.name, { drawn: !p.hero, steps: demoSteps[p.name] ?? p.hero.chapters.map(([, title, text], i) => [p.name === "ApplyMate" ? [0, 3.4, 8.6, 13.8][i] : i * 5.2, title, text]) }]))).replace(/</g, "\\u003c"),
  mail,
  whatsapp,
  css: versioned("world/world.css"), js: versioned("world/world.js"), ask: versioned("world/ask.js"), askCss: versioned("world/ask.css"), fold: FOLD_JS, mini: MINI, resume: RESUME, downloads: num(milestone),
};
writeFileSync("index.html", readFileSync("content/world.html", "utf8").replace(/\r\n/g, "\n").replace(/\{\{(\w+)\}\}/g, (_, k) => fields[k]));

mkdirSync("simple", { recursive: true });
writeFileSync("simple/index.html", page({
  root: "../", path: "simple/", title: `${person.name}, ${person.title}`, description: person.intro, image: cover, body: home, script: HOME_JS, ask: true,
}));

// ------------------------------------------------------------ packages page
mkdirSync("packages", { recursive: true });
writeFileSync("packages/index.html", page({
  root: "../", path: "packages/", title: `Python packages | ${person.name}`, image: cover,
  description: `${packages.length} open-source Python packages on PyPI by ${person.name}.`,
  body: `
<article>
  <header class="wrap project-head">
    <p class="back"><a href="../simple/#packages">Home</a></p>
    <h1>Python packages</h1>
    <p class="intro">${packages.length} open-source packages on PyPI, with ${short(totalDownloads)} downloads in total.</p>
    <p class="actions"><a class="button" href="${pypiProfile}">PyPI profile</a></p>
  </header>
  <ul class="wrap package-list">
${byDownloads.map((p) => `    <li id="${p.id}">
      <div><h2>${esc(p.name)}</h2><p class="dl"><b>${short(dl.total[p.id])}</b> downloads</p></div>
      <div><p><strong>${esc(p.about)}</strong></p>${p.can ? `<p>${esc(p.can)}</p>` : ""}<code>pip install ${esc(p.name)}</code>
      <p class="links"><a href="https://pypi.org/project/${p.id}/">PyPI<span class="vh"> page for ${esc(p.name)}</span></a><a href="${p.repo}">Code<span class="vh"> for ${esc(p.name)}</span></a></p></div>
    </li>`).join("\n")}
  </ul>
  <p class="wrap updated">Download counts come from the public PyPI download log, which includes mirrors and automated tools, and refresh once a day. Last updated ${updated}.</p>
</article>`,
}));

// -------------------------------------------------------- all projects page
mkdirSync("projects", { recursive: true });
writeFileSync("projects/index.html", page({
  root: "../", path: "projects/", title: `Projects | ${person.name}`, image: cover,
  description: `${projects.length} products and tools built by ${person.name}.`,
  body: `
<header class="wrap project-head">
  <p class="back"><a href="../simple/#built">Home</a></p>
  <h1>Things I built</h1>
  <p class="intro">Mostly my own products, designed and built with Claude and other AI tools.</p>
</header>
<div class="wrap all-projects">
  <ul class="cards">
${lead.map((p) => card(p, "../", "")).join("\n")}
  </ul>
  <ul class="tools">
${small.map((p) => `    <li><a href="${p.slug}/"><strong>${esc(p.name)}</strong><span>${esc(p.tagline)}</span></a></li>`).join("\n")}
  </ul>
</div>`,
}));

// ------------------------------------------------------------- project pages
projects.forEach((p, i) => {
  const root = "../../";
  const next = projects[(i + 1) % projects.length];
  const top = p.hero ? [] : p.images.slice(0, p.pair ? 2 : 1);
  const rest = p.images.slice(top.length);
  const first = top[0];
  const clip = ([f, alt, cap, poster]) => `<figure><video src="${root}assets/img/${f}"${poster ? ` poster="${root}assets/img/${poster}"` : ""} controls muted loop playsinline preload="metadata" aria-label="${esc(alt)}"></video><figcaption>${esc(cap)}</figcaption></figure>`;
  const film = () => {
    const [w, h] = size(p.hero.poster);
    return `<div class="wrap film">
    <video src="${root}assets/img/${p.hero.file}" poster="${root}assets/img/${p.hero.poster}" width="${w}" height="${h}" controls muted loop playsinline preload="metadata" aria-label="${esc(p.hero.alt)}"></video>
    <ol>${p.hero.chapters.map(([at, name, text]) => `<li><button type="button" data-at="${at}"><strong>${esc(name)}</strong><span>${esc(text)}</span></button></li>`).join("")}</ol>
  </div>`;
  };
  const fig = (im, opt) => {
    const [w, h] = size(im[0]);
    return `<figure class="${h >= w * 0.95 ? "tall" : "wide"}">${img(root, im, opt)}<figcaption>${esc(im[2])}</figcaption></figure>`;
  };
  const body = `
<article class="project">
  <header class="wrap project-head">
    <p class="back"><a href="../">All projects</a></p>
    <h1>${esc(p.name)}</h1>
    <p class="intro">${esc(p.tagline)}</p>
    ${p.repo ? `<p class="code"><a class="icon" href="${p.repo}" aria-label="View the code on GitHub" title="View the code on GitHub">${githubMark}</a></p>` : ""}
  </header>
  ${p.hero ? film() : ""}
  ${p.flow && !first && !p.hero ? `<div class="wrap lead-shot">${flow()}</div>` : ""}
  ${first ? `<div class="wrap lead-shot${p.pair ? " two" : ""}">${top.map((im) => fig(im, { eager: true })).join("")}</div>` : ""}
  <div class="wrap columns">
    <div class="prose">
      <h2>The problem</h2>
      <p>${esc(p.problem)}</p>
      <h2>What it does</h2>
      <dl class="features">${p.features.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
      ${p.decision ? `<h2>${esc(p.decision[0])}</h2>\n      <p>${esc(p.decision[1])}</p>` : ""}
      ${p.limits ? `<h2>Limits</h2>\n      <p>${esc(p.limits)}</p>` : ""}
    </div>
    <aside>
      <h2>How it works</h2>
      <ol>${p.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
      ${p.stack.length ? `<h2>Built with</h2>
      <p>${p.stack.map(esc).join(", ")}</p>` : ""}
      ${p.note ? `<p class="aside-note">${esc(p.note)}</p>` : ""}
    </aside>
  </div>
  ${p.videos ? `<section class="wrap reels${p.wideVideos ? " landscape" : ""}"><h2>${esc(p.videosTitle || "Reels it made")}</h2><div>${p.videos.map(clip).join("")}</div></section>` : ""}
  ${p.reels ? `<section class="wrap reels"><h2>Reels it made</h2><div>${p.reels.map(clip).join("")}</div></section>` : ""}
  ${rest.length ? `<section class="wrap shots${p.hero ? " gallery" : ""}"><h2>Screenshots</h2><div>${rest.map((im) => (p.hero ? fig(im).replace(/<img[^>]*>/, (m) => `<a href="${root}assets/img/${im[0]}">${m}</a>`) : fig(im))).join("\n")}</div></section>` : ""}
  <p class="wrap next"><a href="../${next.slug}/"><span>Next</span><strong>${esc(next.name)}</strong></a></p>
</article>`;
  mkdirSync(`projects/${p.slug}`, { recursive: true });
  writeFileSync(`projects/${p.slug}/index.html`, page({
    root, path: `projects/${p.slug}/`, title: `${p.name} | ${person.name}`, description: p.tagline, image: p.hero?.poster ?? first?.[0], body, script: p.hero ? PROJECT_JS : undefined,
  }));
});

console.log(`Built index.html and ${projects.length} project pages.`);
