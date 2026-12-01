import { test, expect } from "@playwright/test";

test("visual specimen connects its examples to standalone asset downloads", async ({ page, request }) => {
  await page.goto("/examples/visual-language.html");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Leave room for the human.");
  for (const id of ["opening", "presentation-cover", "passage-preview", "teaching-card", "arrangements", "motion-study", "asset-library"]) await expect(page.locator(`#${id}`)).toBeVisible();
  const response = await request.get("/brand/visuals/catalog.json");
  expect(response.ok()).toBe(true);
  const catalog = await response.json();
  for (const asset of catalog.assets) {
    for (const theme of ["light", "dark"]) {
      const href = `../brand/visuals/${asset.files[theme]}`;
      await expect(page.locator(`a[href="${href}"][download]`)).toHaveCount(1);
      const download = await request.get(`/brand/visuals/${asset.files[theme]}`);
      expect(download.ok()).toBe(true);
      expect(download.headers()["content-type"]).toContain("image/svg+xml");
    }
  }
  for (const img of await page.locator("main img").all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate(el => el.complete && el.naturalWidth > 0)).toBe(true);
  }
});

test("visual art follows OS theme while the dark cover retains matching artwork", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/examples/visual-language.html");
  await expect.poll(() => page.locator("#opening-art").evaluate(img => img.currentSrc)).toMatch(/passage-light\.svg$/);
  await expect(page.locator("#cover-art")).toHaveAttribute("src", /confluence-dark\.svg$/);
  await page.emulateMedia({ colorScheme: "dark" });
  await expect.poll(() => page.locator("#opening-art").evaluate(img => img.currentSrc)).toMatch(/passage-dark\.svg$/);
  await expect(page.locator("#cover-art")).toHaveAttribute("src", /confluence-dark\.svg$/);
});

test("printed cover retains its dark surface and matching artwork", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/examples/visual-language.html");
  const cover = page.locator(".composition-visual-cover");
  const screenBackground = await cover.evaluate(el => getComputedStyle(el).backgroundColor);
  await page.emulateMedia({ media: "print" });
  await expect(cover).toHaveCSS("background-color", screenBackground);
  await expect(page.locator("#cover-art")).toHaveAttribute("src", /confluence-dark\.svg$/);
});

test("printed artwork matches the light paper surface even with a dark OS theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/examples/visual-language.html");
  await page.emulateMedia({ media: "print" });
  await expect.poll(() => page.locator("#opening-art").evaluate(img => img.currentSrc)).toMatch(/passage-light\.svg$/);
});

for (const colorScheme of ["light", "dark"]) {
  for (const [width, textSize] of [[1280, "100%"], [360, "200%"]]) {
    test(`Passage pairs its artwork and downloads while keeping live text in clear space (${colorScheme}, ${width}px)`, async ({ page, request }) => {
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/examples/visual-language.html");
      await page.evaluate(size => { document.documentElement.style.fontSize = size; }, textSize);
      const catalog = await (await request.get("/brand/visuals/catalog.json")).json();
      const passage = catalog.assets.find(asset => asset.id === "passage");
      const preview = page.locator("#passage-preview");
      const format = preview.getByRole("combobox", { name: "Format", exact: true });
      const side = preview.getByRole("combobox", { name: "Title clear space" });
      const language = preview.getByRole("combobox", { name: "Title language" });
      const title = preview.getByRole("heading", { level: 3 });
      const artwork = preview.locator("img");
      await expect(title).toHaveText("A gesture becomes a route.");
      await language.selectOption("pt-BR");
      await expect(title).toHaveText("Um gesto vira um percurso.");
      await expect(title).toHaveAttribute("lang", "pt-BR");
      await artwork.scrollIntoViewIfNeeded();
      await page.evaluate(() => document.fonts.ready);

      for (const formatValue of ["website", "slide", "portrait"]) {
        await format.selectOption(formatValue);
        for (const titleSide of ["left", "right"]) {
          await side.selectOption(titleSide);
          const preset = passage.presets.find(entry => entry.format === formatValue && entry.titleSide === titleSide);
          const prefix = `passage-${formatValue}-${titleSide}`;
          for (const theme of ["light", "dark"]) {
            const download = preview.getByRole("link", { name: `Download ${theme} SVG` });
            await expect(download).toHaveAttribute("href", `../brand/visuals/${prefix}-${theme}.svg`);
            await expect(download).toHaveAttribute("download", "");
          }
          await expect.poll(() => artwork.evaluate(img => img.complete && img.naturalWidth > 0 && new URL(img.currentSrc).pathname)).toBe(`/brand/visuals/${prefix}-${colorScheme}.svg`);
          const imageBox = await artwork.boundingBox();
          const textBoxes = await title.evaluate(el => {
            const range = document.createRange();
            range.selectNodeContents(el);
            return [...range.getClientRects()]
              .filter(rect => rect.width && rect.height)
              .map(({ left, right, top, bottom }) => ({ left, right, top, bottom }));
          });
          const pageWidth = await page.evaluate(() => innerWidth);
          const area = preset.titleArea;
          const titleArea = {
            left: imageBox.x + area.x / preset.width * imageBox.width,
            right: imageBox.x + (area.x + area.width) / preset.width * imageBox.width,
            top: imageBox.y + area.y / preset.height * imageBox.height,
            bottom: imageBox.y + (area.y + area.height) / preset.height * imageBox.height,
          };
          expect(textBoxes.length).toBeGreaterThan(0);
          for (const box of textBoxes) {
            const insideClearSpace = box.left >= titleArea.left - 1 && box.right <= titleArea.right + 1
              && box.top >= titleArea.top - 1 && box.bottom <= titleArea.bottom + 1;
            const aboveArtwork = box.bottom <= imageBox.y + 1 && box.left >= 0 && box.right <= pageWidth;
            const fits = insideClearSpace || (textSize === "200%" && aboveArtwork);
            expect(fits, `${prefix} title must fit in the reserved area or use the enlarged-text fallback`).toBe(true);
          }
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(pageWidth);
        }
      }
      await language.selectOption("en");
      await expect(title).toHaveAttribute("lang", "en");
      await expect(title).toHaveText("A gesture becomes a route.");
    });
  }
}

for (const reducedMotion of ["no-preference", "reduce"]) {
  test(`motion study can switch from gesture to route and back (${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/examples/visual-language.html");
    const study = page.locator("#motion-study");
    const gestureControl = study.getByRole("radio", { name: "Gesture" });
    const routeControl = study.getByRole("radio", { name: "Route" });
    const gesture = study.locator(".composition-gesture-path");
    const route = study.locator(".composition-route-path");
    await expect(gestureControl).toBeChecked();
    await expect(gesture).toHaveCSS("opacity", "1");
    await expect(route).toHaveCSS("opacity", "0");
    if (reducedMotion === "reduce") {
      await expect(gesture).toHaveCSS("transition-duration", "0s");
      await expect(route).toHaveCSS("transition-duration", "0s");
    } else {
      expect(await route.evaluate(el => parseFloat(getComputedStyle(el).transitionDuration))).toBeGreaterThan(0);
    }
    await gestureControl.focus();
    await page.keyboard.press("ArrowRight");
    await expect(routeControl).toBeChecked();
    await expect(gesture).toHaveCSS("opacity", "0");
    await expect(route).toHaveCSS("opacity", "1");
    await page.keyboard.press("ArrowLeft");
    await expect(gestureControl).toBeChecked();
    await expect(gesture).toHaveCSS("opacity", "1");
    await expect(route).toHaveCSS("opacity", "0");
  });
}

for (const colorScheme of ["light", "dark"]) {
  test(`visual specimen retains its content at 360px and 200% text (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto("/examples/visual-language.html");
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    const clipped = await page.locator(".composition-visual-cover, .composition-teaching-card").evaluateAll(elements => elements.filter(el => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1).map(el => el.id));
    expect(clipped).toEqual([]);
    await expect(page.getByRole("link", { name: "Explore the visual vocabulary" })).toBeVisible();
  });
}

test("the showcase hosts the artwork controls, motion study, and breathing preview", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/");
  await page.getByRole("link", { name: "Explore artwork and motion", exact: true }).click();
  await expect(page).toHaveURL(/#artwork$/);

  const studio = page.locator("#artwork");
  const passage = studio.locator("#passage-preview");
  await passage.getByLabel("Format", { exact: true }).selectOption("portrait");
  await passage.getByLabel("Title clear space").selectOption("right");
  await passage.getByLabel("Title language").selectOption("pt-BR");
  await expect(passage.locator(".composition-passage-title")).toHaveText("Um gesto vira um percurso.");
  const artwork = passage.locator("picture img");
  await artwork.scrollIntoViewIfNeeded();
  await expect.poll(() => artwork.evaluate(img => img.complete && img.naturalWidth > 0 && img.currentSrc)).toMatch(/passage-portrait-right-light\.svg$/);
  await page.getByRole("button", { name: "Dark mode", exact: true }).click();
  await expect.poll(() => artwork.evaluate(img => img.complete && img.naturalWidth > 0 && img.currentSrc)).toMatch(/passage-portrait-right-dark\.svg$/);
  const download = passage.getByRole("link", { name: "Download dark SVG" });
  await expect(download).toHaveAttribute("download", "");
  await expect(download).toHaveAttribute("href", /passage-portrait-right-dark\.svg$/);

  const study = studio.locator("#motion-study");
  await study.getByRole("radio", { name: "Route" }).check();
  const route = study.locator(".composition-route-path");
  await expect(route).toHaveCSS("transition-duration", "0s");
  await expect(route).toHaveCSS("opacity", "1");
  const toggle = study.getByText("Preview the breathing skeleton", { exact: true });
  const skeleton = study.locator(".mp-skeleton").first();
  await expect(skeleton).toHaveCSS("animation-name", "none");
  await toggle.click();
  await expect(skeleton).toHaveCSS("animation-name", "mp-skeleton-pulse");
  await toggle.click();
  await expect(skeleton).toHaveCSS("animation-name", "none");

  await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  expect(await studio.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
});
