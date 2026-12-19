import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
});

test("the compact index works with a keyboard and leaves the target clear", async ({ page }) => {
  const summary = page.locator(".site-index summary");
  await summary.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  const index = page.getByRole("navigation", { name: "Showcase index" });
  await expect(index.getByRole("link", { name: "Voice", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(summary).toBeFocused();
  await expect(index).toBeHidden();
  await summary.click();
  await index.getByRole("link", { name: "Typography" }).press("Enter");
  await expect(index).toBeHidden();
  await expect(page).toHaveURL(/#type$/);
  const heading = page.locator("#type .section-heading h2");
  await expect(heading).toBeInViewport();
  expect((await heading.boundingBox()).y).toBeGreaterThanOrEqual((await page.locator(".site-nav").boundingBox()).height);
});

test("voice and composition are readable and connected in the saved theme", async ({ page }) => {
  await page.getByRole("button", { name: "Dark mode" }).click();
  await page.locator(".routes").getByRole("link", { name: /Voice guide/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Voice");
  await expect(page.locator("article")).toContainText("Curiosity → Connection → Possibility");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("link", { name: "Composition", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Composing with Membrane");
  await page.getByRole("link", { name: "personal photography", exact: true }).click();
  await expect(page.locator("#personal-photography-and-social-graphics")).toBeInViewport();
});

test("install remains usable when the clipboard is unavailable", async ({ page }) => {
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { value: undefined }));
  await page.locator(".routes").getByRole("link", { name: /Install/ }).click();
  const snippet = page.locator("#install code").last();
  await page.getByRole("button", { name: "Copy install snippet" }).click();
  // Firefox exposes selected text with platform line endings on Windows.
  const selected = await page.evaluate(() => window.getSelection().toString());
  expect(selected.replace(/\r\n/g, "\n")).toBe(await snippet.textContent());
});

test("a token search with no results explains how to recover", async ({ page }) => {
  await page.goto("/#token-table-heading");
  await page.locator("#token-filter").fill("no-such-token");
  await expect(page.locator("#token-filter-count")).toContainText("Clear the search");
  await page.locator("#token-filter").clear();
  await expect(page.locator("#token-table-body tr").first()).toBeVisible();
});

test("the showcase and its index reflow at 320px with doubled text", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  await page.evaluate(() => document.fonts.ready);
  await page.locator(".site-index summary").click();
  for (const selector of ["html", ".site-nav", ".site-index nav", ".hero"]) {
    const overflow = await page.locator(selector).evaluate(el => el.scrollWidth - el.clientWidth);
    expect(overflow, selector).toBeLessThanOrEqual(1);
  }
});

test("the gallery and reference have direct links to individual components", async ({ page }) => {
  await page.goto("/#gallery");
  await page.locator(".gallery-index").getByRole("link", { name: "Button", exact: true }).click();
  await expect(page.locator("#component-button-title")).toBeInViewport();
  await page.locator("#component-button").getByRole("link", { name: "Reference for Button" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Button");
});

test("the reader decides what the map keeps and the summary follows", async ({ page }) => {
  const walk = page.locator("#drawings");
  const summary = page.locator("#walk-summary");
  const puddleOnMap = walk.locator('.walk__kept[data-detail="puddle"]').first();
  const puddleLeftOut = walk.locator('.walk__left-out[data-detail="puddle"]');
  await expect(summary).toHaveAttribute("aria-live", "polite");
  await expect(puddleOnMap).toBeHidden();
  await expect(puddleLeftOut).toBeVisible();

  const puddle = walk.getByRole("checkbox", { name: "The puddle by the first bend" });
  await puddle.focus();
  await page.keyboard.press("Space");
  await expect(summary).toHaveText("The map keeps the puddle. The bench and the tree’s shadow stay only in the drawing.");
  await expect(puddleOnMap).toBeVisible();
  await expect(puddleLeftOut).toBeHidden();

  await walk.getByRole("checkbox", { name: "The bench halfway" }).check();
  await walk.getByRole("checkbox", { name: "The tree’s shadow near the end" }).check();
  await expect(summary).toContainText("The map keeps all three details.");

  await puddle.uncheck();
  await expect(summary).toHaveText("The map keeps the bench and the tree’s shadow. The puddle stays only in the drawing.");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the drawing sequence still says what the map leaves out", async ({ page }) => {
    await expect(page.locator(".walk__keep")).toBeHidden();
    await expect(page.locator("#walk-summary")).toHaveText("Only the original drawing shows the puddle by the first bend, the bench and the tree’s shadow.");
  });
});

test("the overview connects an introduction to the creative brief and component reference", async ({ page }) => {
  await page.getByRole("link", { name: "Read the overview" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Membrane at a glance");
  await expect(page.locator(".arc-sequence img")).toHaveCount(3);
  const toc = page.getByRole("navigation", { name: "On this page" });
  await toc.locator("summary").click();
  await toc.getByRole("link", { name: "Brief an agent" }).click();
  await expect(page.locator("#brief-an-agent")).toBeInViewport();
  await page.getByRole("link", { name: "Prepare a brief in Portuguese" }).click();
  await expect(page.locator("#idea")).toBeVisible();
  await page.goto("/reference/index.html");
  await page.getByRole("link", { name: "System overview" }).click();
  await expect(page.getByRole("link", { name: "Overview", exact: true })).toHaveAttribute("aria-current", "page");
  await page.getByRole("link", { name: "Read the Markdown source" }).click();
  await expect(page).toHaveURL(/docs\/README\.md$/);
});
