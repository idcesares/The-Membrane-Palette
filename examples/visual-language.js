(() => {
  const section = document.querySelector("#passage-preview");
  const controls = section.querySelector(".composition-passage-controls");
  const format = section.querySelector("#passage-format");
  const side = section.querySelector("#passage-side");
  const language = section.querySelector("#passage-language");
  const frame = section.querySelector(".composition-passage-frame");
  const title = frame.querySelector(".composition-passage-title");
  const titleStart = title.querySelector("span");
  const titleEmphasis = title.querySelector("em");
  const image = frame.querySelector("img");
  const darkSource = frame.querySelector("source");
  const assetDirectory = image.getAttribute("src").replace(/[^/]+$/, "");
  const [lightDownload, darkDownload] = section.querySelectorAll("[download]");
  const dimensions = { website: [1440, 640], slide: [1600, 900], portrait: [900, 1200] };
  const titles = {
    en: ["A gesture becomes", "a route."],
    "pt-BR": ["Um gesto vira", "um percurso."],
  };

  function updateArtwork() {
    const asset = `${assetDirectory}passage-${format.value}-${side.value}`;
    const [width, height] = dimensions[format.value];
    frame.dataset.mpPassageFormat = format.value;
    frame.dataset.mpPassageSide = side.value;
    image.width = width;
    image.height = height;
    darkSource.srcset = darkDownload.href = `${asset}-dark.svg`;
    image.src = lightDownload.href = `${asset}-light.svg`;
  }

  function updateTitle() {
    const [start, emphasis] = titles[language.value];
    title.lang = language.value;
    titleStart.textContent = start;
    titleEmphasis.textContent = emphasis;
  }

  function updateTheme() {
    const { theme } = document.documentElement.dataset;
    darkSource.media = {
      dark: "screen",
      light: "not all",
    }[theme] ?? "screen and (prefers-color-scheme: dark)";
  }

  format.addEventListener("change", updateArtwork);
  side.addEventListener("change", updateArtwork);
  language.addEventListener("change", updateTitle);
  new MutationObserver(updateTheme).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  updateArtwork();
  updateTitle();
  updateTheme();
  controls.hidden = false;
})();
