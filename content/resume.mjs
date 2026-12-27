// The words on the site. No employer names or details of the current job's industry here, on purpose.
// The resume PDF is made from scripts/resume.html. After an edit, run:  node build.mjs

export const site = {
  url: "https://ankushrozra.github.io", // used for link previews
  github: "https://github.com/AnkushRozra",
};

export const person = {
  name: "Ankush Kumar",
  title: "Product and Project Manager",
  place: "Mohali, India",
  email: "ankush1611996@gmail.com",
  // "Email me" opens with this already written; people can change it before sending.
  hello: { subject: "An opportunity to discuss", body: "Hi Ankush,\n\nI would love to reach out and see if we can connect about an opportunity we have.\n\n" },
  phone: "+91 75081 26642",
  linkedin: "https://www.linkedin.com/in/ankushtp",
  headline: "I turn rough ideas into working products.",
  intro:
    "I shape the roadmap, lead engineering and QA teams, and see each release through. I have done that for healthcare, IoT, consumer and AI products, and I build my own tools with AI.",
};

// What a recruiter checks first.
export const snapshot = [
  ["Current role", "Product Manager at a software company"],
  ["Experience", "8+ years in product, delivery and analysis"],
  ["Teams led", "Engineering, QA and design"],
  ["Certified", "CSPO® and CSM®"],
  ["Based in", "Mohali, India"],
];

export const experience = [
  {
    role: "Product Manager",
    company: "Software company, Mohali",
    dates: "Mar 2026 – Present",
    points: [
      "Own the product for an AI-powered, no-code platform for individual users, and for a companion product for business users.",
      "Improved the existing Scrum process for developers and QA, so sprints run more smoothly and progress is easier to see.",
      "Own release quality for a system where failures are costly, working with QA on test strategy, regression coverage and go/no-go decisions.",
      "Built reporting for senior management: defined a quality index and custom real-time dashboards giving live visibility into delivery progress and release health.",
      "Translate user and business requirements into PRDs and user stories, from first idea to release.",
    ],
  },
  {
    role: "Project Manager",
    company: "Tech Prastish Software Solutions Pvt. Ltd.",
    dates: "Mar 2019 – Feb 2026",
    note: "Promoted from Project Coordinator (2019) to Assistant Project Manager (2022) to Project Manager (2023)",
    points: [
      "Delivered web, mobile, CMS and automation projects for clients across healthcare, IoT and consumer platforms, from scoping to launch.",
      "Ran pre-sales scoping and feasibility: effort, cost and timeline estimates, plus risk assessment ahead of client sign-off.",
      "Led cross-functional Agile teams of developers, UI/UX designers and QA engineers through sprint planning, backlog grooming and releases.",
      "Served as primary client contact for status reporting, change requests and risk mitigation plans.",
      "Integrated AI and automation into client products, including LLM-based features built on Ollama and Hugging Face models.",
      "Stepped into technical debugging during development and QA to unblock releases and minimise downtime.",
    ],
  },
  {
    role: "Business Analyst",
    company: "WBO Solutions Pvt. Ltd.",
    dates: "Feb 2018 – Mar 2019",
    points: [
      "Gathered and documented client requirements, translating business needs into functional specifications and user flows for development teams.",
    ],
  },
];

export const skills = [
  ["Product", "Roadmapping, backlog prioritisation, PRDs & user stories, stakeholder management, release management"],
  ["Delivery", "Scrum, sprint planning, estimation, risk management, delivery & quality reporting"],
  ["Industries", "Healthcare, IoT, consumer products, AI tools"],
  ["Technical", "AI/LLM integration, REST APIs, AWS"],
  ["Tools", "Jira, Trello, Asana, Slack, Git / GitHub / Bitbucket, Zoho"],
];

export const credentials = [
  ["Certified Scrum Product Owner (CSPO®)", "Scrum Alliance, Dec 2025"],
  ["Certified ScrumMaster (CSM®)", "Scrum Alliance, Dec 2025"],
  ["Project Management", "IIT Delhi"],
  ["B.Tech, Computer Science Engineering", "CGC Jhanjeri, 2014 – 2018"],
];

// Skill network at the top of the home page. Each skill goes "via" a kind of
// work "to" where it was used; the lines are drawn from that.
export const network = {
  skills: [
    { id: "roadmap", name: "Roadmaps", via: "plan", to: "platform", text: "I decide what gets built and in what order, and keep the backlog in line with it." },
    { id: "stories", name: "User stories", via: "plan build", to: "platform", text: "I turn user and business needs into PRDs and user stories." },
    { id: "scrum", name: "Scrum", via: "lead", to: "platform clients", text: "I improved how sprints run on my current team, and led Agile teams on client projects." },
    { id: "estimation", name: "Estimation", via: "plan", to: "clients", text: "I estimated effort, cost and timelines before clients signed off." },
    { id: "quality", name: "Quality reporting", via: "release", to: "platform dashboards", text: "I defined a quality index that shows release health." },
    { id: "ai", name: "AI and LLMs", via: "build", to: "clients aitools", text: "I added LLM features to client products and build my own AI tools." },
    { id: "apis", name: "REST APIs", via: "build", to: "python", text: "My Python packages connect to tools like ActiveCollab, WordPress and Kisi." },
  ],
  work: [
    { id: "plan", name: "Plan", text: "Decide what to build, in what order, and what it takes." },
    { id: "lead", name: "Lead", text: "Keep developers, designers and QA moving through each sprint." },
    { id: "build", name: "Build", text: "Specify it with the team, or make it myself with AI tools." },
    { id: "release", name: "Release", text: "Own test strategy, regression coverage and go/no-go decisions." },
  ],
  used: [
    { id: "platform", name: "No-code platform", text: "The AI-powered, no-code product I own today." },
    { id: "clients", name: "Client projects", text: "Web, mobile and automation work in healthcare, IoT and consumer products." },
    { id: "dashboards", name: "Live dashboards", text: "Real-time views of delivery progress and release health for management." },
    { id: "aitools", name: "AI tools", text: "Products I build myself, such as NexusAI and ShopToReel." },
    { id: "python", name: "Python packages", text: "Open-source packages I published on PyPI." },
  ],
};
