// The switch between the two versions of the site. The simple page tips over, turns green and
// becomes the ground of the 3D island; going back, the ground stands up and becomes the page.
(() => {
  const root = document.documentElement, KEY = "fold", SKY = "#bfe6d9", GRASS = "#87bd5c";
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let from = null;
  try { from = sessionStorage.getItem(KEY); sessionStorage.removeItem(KEY); } catch {}
  if (calm) from = null;

  // Where the island sits in the 3D view (same sums as the camera in world.js).
  const tile = () => {
    const w = innerWidth, h = innerHeight, narrow = w <= 800, room = narrow ? w : w - 510;
    const px = h / (2 * Math.max(narrow ? 15 / .56 : 15, (narrow ? 20 : 21.3) * h / room)), side = 31.7 * px;
    return { w, h, px, side, x: narrow ? 0 : (w - room) / 2, y: narrow ? -h * .2 : -18 };
  };
  // The same ground at the size of the loading miniature, in the middle of the screen.
  const small = () => ({ w: innerWidth, h: innerHeight, px: 5, side: 31.7 * 5, x: 0, y: 0 });
  const lying = (t) => `translate(${t.x}px, ${t.y}px) scale(1, .502) rotate(45deg) scale(${t.side / t.w}, ${t.side / t.h})`;
  const FLAT = "translate(0px, 0px) scale(1, 1) rotate(0deg) scale(1, 1)";

  // Bend the whole simple page, whatever its length: only the part in view takes part.
  function page(up, ms) {
    const t = up ? tile() : small(), b = document.body, top = scrollY, below = Math.max(0, b.offsetHeight - top - t.h), r = 7 * t.px;
    const green = document.createElement("div"); green.className = "fold-green"; green.style.cssText = `position:absolute;left:0;top:${top}px;width:100%;height:${t.h}px;background:${GRASS};z-index:99;opacity:0`;
    document.querySelector(".fold-ground")?.remove(); b.append(green); root.classList.add("folding"); root.classList.remove("unfolding"); b.style.transformOrigin = `${t.w / 2}px ${top + t.h / 2}px`;
    const o = { duration: ms, easing: "cubic-bezier(.65, 0, .25, 1)", fill: "both", direction: up ? "reverse" : "normal" };
    green.animate([{ opacity: 0 }, { opacity: 0, offset: .3 }, { opacity: 1, offset: .85 }, { opacity: 1 }], o);
    return b.animate([
      { transform: FLAT, clipPath: `inset(${top}px 0px ${below}px 0px round 0px 0px)` },
      { transform: lying(t), clipPath: `inset(${top}px 0px ${below}px 0px round ${r * t.w / t.side}px ${r * t.w / t.side}px / ${r * t.h / t.side}px ${r * t.h / t.side}px)` },
    ], o).finished;
  }
  const tidy = () => { root.classList.remove("folding", "unfolding"); document.body.getAnimations({ subtree: true }).forEach((a) => a.effect?.target?.matches("body, .fold-green") && a.cancel()); document.querySelectorAll(".fold-green").forEach((e) => e.remove()); document.body.style.transformOrigin = ""; };
  const go = (href, to) => { try { sessionStorage.setItem(KEY, to); } catch {} location.href = href; };

  // The ground on its own, laid over or under the 3D scene.
  function ground() {
    const t = tile(), d = document.createElement("div"); d.className = "fold-ground";
    d.style.cssText = `position:fixed;z-index:1;left:0;top:0;width:${t.w}px;height:${t.h}px;background:${GRASS};border-radius:${7 * t.px * t.w / t.side}px / ${7 * t.px * t.h / t.side}px;transform:${lying(t)};pointer-events:none`;
    (document.body ?? root).append(d); return d;
  }

  // The loading miniature (36 views of the island, one below the other).
  const turning = () => document.querySelector(".loader img")?.getAnimations()[0];
  const ready = () => { if (!root.classList.contains("loading")) return; root.classList.add("opening"); turning()?.pause(); root.classList.remove("loading"); if (!root.classList.contains("live") || calm) root.classList.remove("opening"); };
  window.fold = { ready, angle: () => (Math.floor(((turning()?.currentTime ?? 0) % 5000) / 5000 * 36) % 36) / 36 * Math.PI * 2 };
  if ("world" in root.dataset) { root.classList.add("loading"); setTimeout(ready, 15000); } // never leave the page empty
  if (from === "simple" && !("world" in root.dataset)) { root.classList.add("unfolding"); ground(); } // hold the ground until the page can stand up from it

  addEventListener("DOMContentLoaded", () => {
    if (from === "simple" && document.querySelector("[data-fold=world]")) page(true, 950).then(tidy, tidy);
  });
  // The little island in the header spins up when pointed at.
  for (const [on, rate] of [["pointerover", 4], ["pointerout", 1], ["focusin", 4], ["focusout", 1]]) document.addEventListener(on, (e) => { e.target.closest?.(".to-world")?.querySelector("img").getAnimations().forEach((a) => { a.playbackRate = rate; }); });

  document.addEventListener("click", (e) => {
    const a = e.target.closest?.("[data-fold]");
    if (!a || calm || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (a.dataset.fold === "world") { e.preventDefault(); if (!root.classList.contains("folding")) page(false, 950).then(() => go(a.href, "world")); }
    else if (root.classList.contains("live")) { // leaving the 3D world: the scene melts into its ground
      e.preventDefault(); if (root.classList.contains("leaving")) return;
      ground(); root.classList.add("leaving"); setTimeout(() => go(a.href, "simple"), 520);
    }
  });
  // Back button: show the page as it was, not half folded.
  addEventListener("pageshow", (e) => { if (!e.persisted) return; tidy(); root.classList.remove("leaving"); document.querySelectorAll(".fold-ground").forEach((d) => d.remove()); });
})();
