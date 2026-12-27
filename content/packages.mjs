// Python packages at https://pypi.org/user/AnkushKumar/
// Download numbers live in downloads.json and are refreshed daily by
// .github/workflows/downloads.yml. Add a package here and it is counted too.
// home: false keeps a package off the home page; it stays on packages/.
export const pypiProfile = "https://pypi.org/user/AnkushKumar/";

export const packages = [
  { id: "activecollab", name: "ActiveCollab", repo: "https://github.com/AnkushRozra/ActiveCollab",
    about: "Work with ActiveCollab project management from Python.",
    can: "List projects, task lists and users, read project details, and add tasks and notes." },
  { id: "wordpress", name: "Wordpress", repo: "https://github.com/AnkushRozra/wordpress",
    about: "Manage a WordPress site through its REST API.",
    can: "Create, read, update and delete pages, posts and categories, upload media, and manage users and comments." },
  { id: "kisi", name: "Kisi", repo: "https://github.com/AnkushRozra/Kisi",
    about: "Control Kisi, the cloud door-access system.",
    can: "Manage users, groups, calendars and cameras with an API key." },
  { id: "instagramreeldownloader", name: "InstagramReelDownloader", repo: "https://github.com/Ankushtpss/InstagramReelDownloader",
    about: "Save an Instagram reel from its link.",
    can: "Runs a hidden browser with Selenium and saves the reel as an MP4 file." },
  { id: "hubstaff", name: "Hubstaff", repo: "https://github.com/Ankushtpss/Hubstaff",
    about: "Read project data from Hubstaff time tracking.",
    can: "Signs in with a personal access token and lists the projects assigned to you." },
  { id: "keka", name: "Keka", repo: "https://github.com/AnkushRozra/keka",
    about: "A simple interface to the Keka HR platform's REST API.",
    can: null },
  { id: "shelly-control", name: "shelly-control", repo: "https://github.com/AnkushRozra/shelly",
    about: "Control Shelly smart-home devices through the Shelly cloud.",
    can: "Manage relays, rollers and lights with your cloud key." },
  { id: "sqlsimplify", home: false, name: "SQLSimplify", repo: "https://github.com/AnkushRozra/QuickSQL",
    about: "Common MySQL jobs without writing the SQL each time.",
    can: "Browse and change tables and columns, edit rows, back up and restore databases, and run raw queries." },
];
