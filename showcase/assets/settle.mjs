// A finite gesture. The caller supplies the rest state and can interrupt at any time.
export function gesture(element, paint, milliseconds) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame;
  function finish() {
    if (frame === undefined) return;
    cancelAnimationFrame(frame);
    frame = undefined;
    paint(1);
  }
  function play() {
    finish();
    if (reduced.matches || document.hidden) return paint(1);
    const start = performance.now();
    function tick(now) {
      const progress = Math.max(0, (now - start) / milliseconds);
      if (progress >= 1) return finish();
      paint(progress);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) finish();
  });
  observer.observe(element);
  reduced.addEventListener("change", finish);
  document.addEventListener("visibilitychange", finish);
  return {
    play, finish,
    destroy() {
      finish();
      observer.disconnect();
      reduced.removeEventListener("change", finish);
      document.removeEventListener("visibilitychange", finish);
    },
  };
}
