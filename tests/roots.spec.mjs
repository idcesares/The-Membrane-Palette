import { expect, test } from "@playwright/test";
import { answers, drawButton, drawStreet } from "../showcase/assets/roots.mjs";

const button = page => page.locator("#one-root");
const night = page => button(page).locator('[data-part="scene"] > g[data-theme="dark"]:has(> .root-ground)');

test("without JavaScript the drawings are complete and nothing pretends to work", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto("/");
  await expect(page.locator("#one-root [data-part=scene] .root-label")).toHaveText("Bring night");
  await expect(page.locator("#puddle .street-pool")).toHaveCount(1);
  await expect(page.locator("#one-root button:visible, #puddle button:visible, .turn button")).toHaveCount(0);
  await expect(page.locator(".turn").first()).toContainText("When the sun sets, the shadow grows.");
  await page.close();
});

test.describe("with reduced motion every result arrives at once", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/");
  });

  test("a button brings night, remembers it and gives the day back", async ({ page }) => {
    const root = button(page), status = root.getByRole("status");
    await root.getByRole("button", { name: "Bring night", exact: true }).press("Enter");
    await expect(night(page)).toHaveCount(1);
    await expect(status).toHaveText("Night fell.");
    await root.getByRole("button", { name: "Bring day", exact: true }).press("Space");
    await expect(night(page)).toHaveCount(0);
    await root.getByRole("button", { name: "remembered?" }).click();
    await expect(status).toContainText("remembers each night");
    await root.getByRole("button", { name: "Bring night", exact: true }).press("Enter");
    await expect(status).toHaveText("Night fell. 2 stars now, one for each night.");
    await expect(night(page).locator(".root-star")).toHaveCount(2);
  });

  test("a question grows a version, and any version can be the next start", async ({ page }) => {
    const root = button(page), tree = root.locator('[data-part="tree"]');
    await expect(tree.getByRole("button")).toHaveCount(5);
    const water = root.getByRole("button", { name: "were water?" });
    await expect(water).toHaveAttribute("aria-pressed", "true");
    await root.getByRole("button", { name: "cast a shadow?" }).click();
    await expect(tree.getByRole("button")).toHaveCount(6);
    await tree.getByRole("button", { name: "The root", exact: true }).click();
    await expect(tree.getByRole("button", { name: "The root", exact: true })).toBeFocused();
    await expect(water).toHaveAttribute("aria-pressed", "false");
    await root.getByRole("button", { name: "Open one I didn’t expect" }).click();
    await expect(tree.getByRole("button")).toHaveCount(7);
    await expect(root.locator('[data-part="count"]')).toContainText("7 have grown here.");
  });

  test("the rest of a sentence follows its word", async ({ page }) => {
    const sun = page.locator('.turn[data-does="shadow"]');
    await sun.getByRole("button", { name: /^sets ?, change the word$/ }).press("Enter");
    await expect(sun.locator("[aria-live]")).toHaveText("the shadow shrinks.");
    await expect(sun.getByRole("button")).toBeFocused();
    await sun.getByRole("button", { name: /^rises ?, change the word$/ }).press("Enter");
    await expect(sun.locator("[aria-live]")).toHaveText("the shadow grows.");
  });

  test("the puddle leaves with the walker and rain brings it back", async ({ page }) => {
    const street = page.locator("#puddle"), status = street.getByRole("status");
    const pool = street.locator(".street-pool"), feet = street.locator(".street-foot");
    const full = await pool.getAttribute("d");
    const step = street.getByRole("button", { name: "Step in the puddle", exact: true });
    for (let i = 1; i <= 5; i++) { await step.press("Enter"); await expect(feet).toHaveCount(i); }
    await expect(status).toHaveText("Home, with a wet sock.");
    await step.press("Enter");
    await expect(status).toHaveText("You’re already home. Only rain can bring the puddle back.");
    await street.getByRole("button", { name: "Let it rain" }).click();
    await expect(feet).toHaveCount(0);
    await expect(pool).toHaveAttribute("d", full);
  });

  test("controls keep their touch target and nothing is cut at 200% text", async ({ page }) => {
    const small = await page.locator("#one-root button:visible, #puddle button:visible, .turn button").evaluateAll(nodes => nodes
      .map(node => [node.textContent.trim(), node.getBoundingClientRect()])
      .filter(([, box]) => box.width < 44 || box.height < 44).map(([name, box]) => `${name}: ${box.width} × ${box.height}`));
    expect(small).toEqual([]);
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    const cut = await page.locator("#one-root button:visible, #puddle button:visible").evaluateAll(nodes => nodes
      .filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.textContent.trim()));
    expect(cut).toEqual([]);
  });
});

test("a second press turns back from what is on screen and then rests", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const scene = button(page).locator('[data-part="scene"]');
  await scene.scrollIntoViewIfNeeded();
  const press = button(page).locator('[data-part="press"]');
  await press.click();
  await expect(scene.locator("clipPath")).toHaveCount(1);
  await press.click();
  await expect(press).toHaveText("Bring night");
  await expect(scene.locator("clipPath")).toHaveCount(0);
  const day = drawButton("one-root-now", answers(34), 0, 1);
  // The browser serializes SVG its own way, so compare parsed drawings.
  const same = markup => scene.evaluate((node, text) => {
    const copy = node.cloneNode(false);
    copy.innerHTML = text;
    return copy.innerHTML === node.innerHTML;
  }, markup);
  await expect.poll(() => same(day)).toBe(true);
});

test("a step settles into a still street", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const street = page.locator("#puddle"), scene = street.locator('[data-part="scene"]');
  await scene.scrollIntoViewIfNeeded();
  await street.locator('[data-part="step"]').click();
  const rest = drawStreet({ size: 0.95, feet: [1, 0, 0, 0, 0] });
  await expect.poll(() => scene.evaluate((node, text) => {
    const copy = node.cloneNode(false);
    copy.innerHTML = text;
    return copy.innerHTML === node.innerHTML;
  }, rest)).toBe(true);
});
