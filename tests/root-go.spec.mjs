import { expect, test } from "@playwright/test";

const url = "/examples/root-go.html";
const part = (page, name) => page.locator(`#go [data-mp-part="${name}"]`);
const caption = page => part(page, "scene").locator(".go-caption").first();
const question = (page, name) => part(page, "questions").getByRole("button", { name });
const place = (page, name) => page.getByRole("navigation", { name: "Places on the map" }).getByRole("link", { name });

test("without JavaScript the map is complete and nothing pretends to work", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto(url);
  await expect(caption(page)).toHaveText("Home, shoes in hand.");
  await expect(page.locator("#go button:visible, #go .go-links a:visible")).toHaveCount(0);
  await page.close();
});

test.describe("with reduced motion every walk arrives at once", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
    await page.setViewportSize({ width: 360, height: 900 });
    await page.goto(url);
  });

  test("a place is a link: the keyboard walks there and the way back is always there", async ({ page }) => {
    const back = page.getByRole("button", { name: "Go back" });
    await expect(place(page, "Go home")).toHaveAttribute("aria-current", "location");
    await expect(back).toBeDisabled();
    await place(page, "Go to the square").focus();
    await page.keyboard.press("Enter");
    await expect(part(page, "status")).toHaveText("You went from home to the square.");
    await expect(caption(page)).toHaveText("The square. The usual bench.");
    await expect(place(page, "Go to the square")).toHaveAttribute("aria-current", "location");
    await expect(place(page, "Go home")).not.toHaveAttribute("aria-current");
    await place(page, "Go to the sea").click();
    await back.click();
    await expect(part(page, "status")).toHaveText("Back in the square, by the same path.");
    await back.click();
    await expect(place(page, "Go home")).toHaveAttribute("aria-current", "location");
    await expect(back).toBeDisabled();
  });

  test("walking the same way four times makes a trail", async ({ page }) => {
    for (const name of ["Go to the square", "Go home", "Go to the square", "Go home"]) await place(page, name).click();
    await expect(part(page, "status")).toHaveText("You went home from the square. You’ve passed so often that it’s a trail now.");
  });

  test("the sun moves only when you walk, and the windows light up at night", async ({ page }) => {
    await question(page, "moved the sun?").click();
    for (const name of ["Go to the square", "Go to the school", "Go to the bakery", "Go home"]) await place(page, name).click();
    await expect(part(page, "scene").locator('g[data-theme="dark"] .go-lit').first()).toBeAttached();
    await place(page, "Go to the sea").click();
    await expect(part(page, "status")).toContainText("Night has come, and the windows are lit.");
    await expect(part(page, "scene").locator('g[data-theme="light"]')).toHaveCount(0);
  });

  test("a stop on the strip takes you back to it", async ({ page }) => {
    await question(page, "kept every stop?").click();
    await place(page, "Go to the bakery").click();
    await place(page, "Go to the school").click();
    const stage = part(page, "stage"), box = await stage.boundingBox();
    await stage.click({ position: { x: 111 / 360 * box.width, y: 390 / 420 * box.height } });
    await expect(place(page, "Go to the bakery")).toHaveAttribute("aria-current", "location");
    await expect(part(page, "scene").locator(".go-frame")).toHaveCount(4);
  });

  test("a question grows a version, and any version can be the next start", async ({ page }) => {
    const versions = part(page, "tree").getByRole("button");
    await expect(versions).toHaveCount(4);
    await question(page, "got lost?").click();
    await expect(versions).toHaveCount(5);
    await part(page, "tree").getByRole("button", { name: "The root", exact: true }).click();
    await expect(part(page, "tree").getByRole("button", { name: "The root", exact: true })).toBeFocused();
    await expect(question(page, "remembered you?")).toHaveAttribute("aria-pressed", "false");
    await page.getByRole("button", { name: "Open one I didn’t expect" }).click();
    await expect(part(page, "count")).toContainText("6 have grown here.");
  });

  test("every caption fits, and controls keep their target at 200% text", async ({ page }) => {
    await page.evaluate(() => document.fonts.ready);
    for (const name of ["Go to the bakery", "Go to the square", "Go to the school", "Go to the sea", "Go home"]) {
      await place(page, name).click();
      expect(await caption(page).evaluate(node => node.getBBox().width)).toBeLessThan(344);
    }
    const small = await page.locator("#go button:visible, #go .go-links a").evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect()).filter(box => box.width < 44 || box.height < 44).length);
    expect(small).toBe(0);
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    const cut = await page.locator("#go button:visible").evaluateAll(nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.textContent.trim()));
    expect(cut).toEqual([]);
  });
});

test("a link to a place opens the map already on its way there", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`${url}#sea`);
  await expect(place(page, "Go to the sea")).toHaveAttribute("aria-current", "location");
  await expect(part(page, "status")).toHaveText("You went from home to the sea.");
});

test("a change of mind halfway keeps one walk, which arrives and then rests", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(url);
  const scene = part(page, "scene");
  await place(page, "Go to the school").click();
  await page.waitForTimeout(500);
  await place(page, "Go to the sea").click();
  // Nothing keeps moving on its own.
  await expect.poll(async () => {
    const before = await scene.innerHTML();
    await page.waitForTimeout(400);
    return before === await scene.innerHTML();
  }, { timeout: 15000 }).toBe(true);
  await expect(scene.locator(".go-path")).toHaveCount(1);
  await expect(part(page, "status")).toHaveText("You went from home to the sea.");
  await page.getByRole("button", { name: "Go back" }).click();
  await expect(place(page, "Go home")).toHaveAttribute("aria-current", "location");
  await expect(scene.locator(".go-path")).toHaveCount(0, { timeout: 15000 });
});
