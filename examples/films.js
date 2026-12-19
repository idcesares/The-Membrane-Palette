// Native controls own playback. A film needs a fresh invitation after leaving the page.
const films = document.querySelectorAll(".film-pair video");
const stage = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting && target !== document.pictureInPictureElement) target.pause();
  }
});
for (const film of films) {
  stage.observe(film);
  film.addEventListener("play", () => {
    for (const other of films) if (other !== film) other.pause();
  });
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    for (const film of films) if (film !== document.pictureInPictureElement) film.pause();
  }
});
