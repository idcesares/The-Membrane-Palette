// The "Dark mode" button on the showcase and the component reference.
// theme-preference.js applies a saved choice before first paint; this file
// lets the reader change it and remembers the change for every page.
(() => {
  const buttons = document.querySelectorAll(".theme-toggle");
  if (!buttons.length) return;
  const root = document.documentElement;
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const isDark = () => (root.getAttribute("data-theme") || (media.matches ? "dark" : "light")) === "dark";
  const sync = () => {
    for (const button of buttons) button.setAttribute("aria-pressed", String(isDark()));
  };

  for (const button of buttons) {
    button.addEventListener("click", () => {
      const next = isDark() ? "light" : "dark";
      const apply = () => {
        root.setAttribute("data-theme", next);
        try { localStorage.setItem("idcesares-theme", next); } catch (e) {}
        sync();
      };
      // Crossfade the whole page where supported; an instant swap otherwise.
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (document.startViewTransition && !reduce) document.startViewTransition(apply);
      else apply();
    });
  }
  media.addEventListener("change", sync);
  sync();
})();
