import { expect, test } from "@playwright/test";

const url = "/examples/root-respond.html";
const part = (page, name) => page.locator(`#respond [data-mp-part="${name}"]`);
const caption = page => part(page, "scene").locator(".respond-caption").first();
const question = (page, name) => part(page, "questions").getByRole("button", { name });
// Press the street at a place on the drawing, which is 360 by 420. Playwright brings the place into view first,
// because opening a question further down can scroll the street away.
async function press(page, x, y = 200) {
  const stage = part(page, "stage"), box = await stage.boundingBox();
  await stage.click({ position: { x: x / 360 * box.width, y: y / 420 * box.height } });
}

test("without JavaScript the picture is complete and nothing pretends to work", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto(url);
  await expect(caption(page)).toHaveText("It might still get away.");
  await expect(page.locator("#respond button:visible, #respond input:visible")).toHaveCount(0);
  await page.close();
});

test.describe("with reduced motion every answer arrives at once", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
    await page.setViewportSize({ width: 360, height: 900 });
    await page.goto(url);
  });

  test("the keyboard moves the frame and says what the picture shows", async ({ page }) => {
    const slider = page.getByRole("slider", { name: "What would you keep from this street?" });
    await slider.focus();
    await slider.press("Home");
    await expect(slider).toHaveAttribute("aria-valuetext", "What did they see?");
    await expect(caption(page)).toHaveText("What did they see?");
    await expect(part(page, "status")).toHaveText("You kept the dog and the child. The kite and the man were left out.");
    await slider.press("End");
    await expect(caption(page)).toHaveText("He only just let go.");
  });

  test("a press calls the frame, and a print takes it back", async ({ page }) => {
    await question(page, "kept the ones before it?").click();
    await press(page, 300);
    await expect(caption(page)).toHaveText("He only just let go.");
    await expect(part(page, "scene").locator(".respond-print")).toHaveCount(2);
    await press(page, 48, 50);
    await expect(caption(page)).toHaveText("It might still get away.");
    await expect(part(page, "scene").locator(".respond-print")).toHaveCount(3);
  });

  test("the class answers after you, and the other language says something else", async ({ page }) => {
    await question(page, "heard the class afterwards?").click();
    await press(page, 300);
    await expect(part(page, "scene").locator(".respond-other")).toHaveCount(5);
    await expect(part(page, "status")).toContainText("in the class kept");
    await question(page, "changed language?").click();
    await expect(part(page, "scene").locator(".respond-translation")).toHaveText("Ele quase pegou.");
  });

  test("a question grows a version, and any version can be the next start", async ({ page }) => {
    const versions = part(page, "tree").getByRole("button");
    await expect(versions).toHaveCount(4);
    await question(page, "lit what it touches?").click();
    await expect(versions).toHaveCount(5);
    await expect(part(page, "scene").locator('g[data-theme="dark"] .respond-eye').first()).toBeAttached();
    await part(page, "tree").getByRole("button", { name: "The root", exact: true }).click();
    await expect(part(page, "tree").getByRole("button", { name: "The root", exact: true })).toBeFocused();
    await expect(question(page, "were elastic?")).toHaveAttribute("aria-pressed", "false");
    await page.getByRole("button", { name: "Open one I didn’t expect" }).click();
    await expect(versions).toHaveCount(6);
    await expect(part(page, "count")).toContainText("6 have grown here.");
  });

  test("controls keep their touch target and nothing is cut at 200% text", async ({ page }) => {
    const small = await page.locator("#respond button:visible").evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect()).filter(box => box.width < 44 || box.height < 44).length);
    expect(small).toBe(0);
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    const cut = await page.locator("#respond button:visible").evaluateAll(nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.textContent.trim()));
    expect(cut).toEqual([]);
  });
});

test("a quick hand can leave the street without losing the frame, and lets go when it lifts", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const stage = part(page, "stage"), slider = stage.locator("input");
  await stage.scrollIntoViewIfNeeded();
  const box = await stage.boundingBox(), y = box.y + box.height / 2, x = at => box.x + at / 360 * box.width;
  await page.mouse.move(x(182), y);
  await page.mouse.down();
  await page.mouse.move(x(60), box.y - 12);
  await page.mouse.up(); // The elastic frame goes as far as the street lets it.
  await expect(slider).toHaveValue("120");
  await page.mouse.move(x(230), y, { steps: 4 });
  await expect(slider).toHaveValue("120");
});

test("a dragged frame follows the hand, lands and then rests", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(url);
  const stage = part(page, "stage"), scene = part(page, "scene");
  await stage.scrollIntoViewIfNeeded();
  const box = await stage.boundingBox(), y = box.y + box.height / 2, x = at => box.x + at / 360 * box.width;
  await page.mouse.move(x(182), y);
  await page.mouse.down();
  await page.mouse.move(x(150), y, { steps: 4 });
  await page.mouse.move(x(60), y, { steps: 8 });
  await expect(caption(page)).toHaveText("What did they see?");
  await page.mouse.up();
  await expect(part(page, "status")).toHaveText("You kept the dog and the child. The kite and the man were left out.", { timeout: 15000 });
  // Nothing keeps moving on its own.
  await expect.poll(async () => {
    const before = await scene.innerHTML();
    await page.waitForTimeout(400);
    return before === await scene.innerHTML();
  }, { timeout: 15000 }).toBe(true);
});
