import { test, expect } from "@playwright/test";

test("the opening crosses once, rests and can be replayed", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
  await page.goto("/");
  const button = page.getByRole("button", { name: "Trace the crossing" });
  const trace = page.locator(".opening__art svg");
  await expect(trace).toHaveCSS("opacity", "0");
  // Headless Firefox on Linux reports no hover-capable pointer.
  if (await page.evaluate(() => matchMedia("(hover: hover)").matches)) {
    await button.hover();
  } else {
    await button.click();
  }
  await page.clock.runFor(600);
  await expect(trace).toHaveCSS("opacity", "1");
  const warm = await trace.evaluate(el => getComputedStyle(el).color);
  await page.clock.runFor(600);
  expect(await trace.evaluate(el => getComputedStyle(el).color)).not.toBe(warm);
  await page.clock.runFor(900);
  await expect(trace).toHaveCSS("opacity", "0");
  await button.press("Enter");
  await page.clock.runFor(400);
  await expect(trace).toHaveCSS("opacity", "1");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(trace).toHaveCSS("opacity", "0");
});

test("tracing by hand is reversible and holds the chosen position", async ({ page }) => {
  await page.goto("/#artwork");
  const study = page.locator("#liveness");
  const slider = study.getByRole("slider", { name: "Trace by hand" });
  const dots = study.locator("svg circle[fill]");
  await expect(dots).toHaveCount(3);
  await slider.focus();
  await slider.press("End");
  await expect(slider).toHaveAttribute("aria-valuetext", "100% of the line traced");
  const meeting = () => dots.evaluateAll(nodes => nodes.map(el => Math.round(el.cx.baseVal.value)));
  expect(await meeting()).toEqual([352, 352, 352]);
  await slider.press("Home");
  expect(await meeting()).toEqual([92, 58, 116]);
  await slider.press("ArrowRight");
  await study.getByRole("button").hover();
  await expect(slider).toHaveValue("1");
  await study.getByRole("radio", { name: "Confluence" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(study.getByRole("radio", { name: "Passage" })).toBeChecked();
  await expect(study.locator("#trace-reading")).toContainText("stepped route");
  await expect(study.locator("img").first()).toHaveAttribute("src", /passage-light\.svg$/);
  await expect(slider).not.toHaveValue("0");
  await slider.press("Home");
  await expect(slider).toHaveValue("0");
  expect(await meeting()).toEqual([66]);
});

test.describe("touch and reduced motion", () => {
  test.use({ hasTouch: true, viewport: { width: 360, height: 780 } });

  test("a tap marks the detail without autoplay and the drawings follow the theme", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    await page.goto("/#artwork");
    const study = page.locator("#liveness");
    const slider = study.getByRole("slider");
    for (const [name, asset, point] of [["Field notes", "field-notes", "48"], ["Learning loop", "learning-loop", "100"]]) {
      await study.getByRole("radio", { name }).tap();
      await expect(study.locator("img:visible")).toHaveAttribute("src", new RegExp(asset + "-dark.svg$"));
      await expect(slider).toHaveValue("0");
      await study.getByRole("button", { name: "Show the trace" }).tap();
      await expect(slider).toHaveValue(point);
      await study.getByRole("button", { name: "Clear the trace" }).tap();
      await expect(slider).toHaveValue("0");
    }
  });
});
