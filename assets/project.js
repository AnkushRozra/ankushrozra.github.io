// Project page film: plays by itself unless the visitor prefers less motion, and chapters jump to their moment.
const film = document.querySelector(".film");
if (film) {
  const video = film.querySelector("video");
  const chapters = [...film.querySelectorAll("button")];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let paused = calm;
  video.addEventListener("click", () => { paused = !video.paused; });
  if (!calm) {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!paused) video.play().catch(() => {}); }
      else if (!video.paused) { video.pause(); paused = false; }
      else if (video.currentTime > 0) paused = true;
    }, { threshold: 0.25 }).observe(video);
  }
  const mark = () => {
    const now = chapters.filter((c) => video.currentTime >= +c.dataset.at).pop();
    chapters.forEach((c) => (c === now ? c.setAttribute("aria-current", "true") : c.removeAttribute("aria-current")));
  };
  video.addEventListener("timeupdate", mark);
  chapters.forEach((c) => c.addEventListener("click", () => {
    video.currentTime = +c.dataset.at + 0.05;
    paused = false;
    video.play().catch(() => {});
    mark();
  }));
}
