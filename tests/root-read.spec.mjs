import { expect, test } from "@playwright/test";

const url = "/examples/root-read.html";
const part = (page, name) => page.locator(`#read [data-mp-part="${name}"]`);
const question = (page, name) => part(page, "questions").getByRole("button", { name });
const word = (page, name) => page.getByRole("group", { name: "The text, word by word" }).getByRole("button", { name, exact: true }).first();
const text = page => part(page, "scene").locator('g[data-theme="light"] .read-word-start').allTextContents().then(all => all.slice(0, 22).join(" "));
const WHOLE = "The rain stopped. In the window, the street went on inside, and we stood watching, in no hurry, until the light changed.";

test("without JavaScript the text is whole and nothing pretends to work", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto(url);
  expect(await text(page)).toBe(WHOLE);
  await expect(page.getByText(WHOLE)).toBeAttached();
  await expect(page.locator("#read button:visible")).toHaveCount(0);
  await page.close();
});

test.describe("with reduced motion every reading arrives at once", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
    await page.setViewportSize({ width: 360, height: 900 });
    await page.goto(url);
  });

  test("a word rises into another sentence, and goes back", async ({ page }) => {
    await word(page, "watching").focus();
    await page.keyboard.press("Space");
    await expect(word(page, "watching")).toHaveAttribute("aria-pressed", "true");
    await expect(part(page, "status")).toHaveText("“The street stood watching in no hurry.”");
    await word(page, "watching").click();
    await expect(part(page, "status")).toHaveText("“watching” went back to the text.");
    await page.getByRole("button", { name: "Find another sentence" }).click();
    await expect(part(page, "status")).toHaveText("“The rain stopped the street.”");
    await page.getByRole("button", { name: "Let the words go" }).click();
    await expect(part(page, "text").locator('[aria-pressed="true"]')).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Let the words go" })).toBeDisabled();
    await expect(part(page, "scene").locator(".read-hint")).toHaveText("Press a word.");
  });

  test("every question can be asked at once and the text is still whole", async ({ page }) => {
    for (const name of ["became what it says?", "were stitched to another language?", "counted its own letters?", "showed what was crossed out?", "kept who read it before?", "lit up where you read?"]) {
      await question(page, name).click();
      expect(await text(page)).toBe(WHOLE);
    }
    await word(page, "light").click();
    await expect(part(page, "status")).toContainText("The sun is back. In Portuguese, luz. Ana stopped here too.");
    expect(await text(page)).toBe(WHOLE);
  });

  test("the rain stops when someone presses the word that stops it", async ({ page }) => {
    await page.getByRole("button", { name: "Let the words go" }).click();
    await question(page, "became what it says?").click();
    await word(page, "rain").click();
    const drops = part(page, "scene").locator(".read-drop");
    expect(await drops.count()).toBeGreaterThan(10);
    await word(page, "stopped").click();
    await expect(drops).toHaveCount(1);
  });

  test("a question grows a version, and any version can be the next start", async ({ page }) => {
    const versions = part(page, "tree").getByRole("button");
    await expect(versions).toHaveCount(4);
    await question(page, "counted its own letters?").click();
    await expect(versions).toHaveCount(5);
    await part(page, "tree").getByRole("button", { name: "The root", exact: true }).click();
    await expect(part(page, "tree").getByRole("button", { name: "The root", exact: true })).toBeFocused();
    await expect(question(page, "held another sentence?")).toHaveAttribute("aria-pressed", "false");
    await page.getByRole("button", { name: "Open one I didn’t expect" }).click();
    await expect(part(page, "count")).toContainText("6 have grown here.");
  });

  test("each button covers its own word, and the controls keep their target at 200% text", async ({ page }) => {
    await page.evaluate(() => document.fonts.ready);
    const off = await page.evaluate(() => {
      const drawn = [...document.querySelectorAll('#read [data-mp-part="scene"] .read-word-start')], buttons = [...document.querySelectorAll('#read [data-mp-part="text"] button')];
      return buttons.map((button, i) => [button.getBoundingClientRect(), drawn[i].getBoundingClientRect()]).filter(([a, b]) => b.left < a.left - 2 || b.right > a.right + 2 || Math.abs((a.top + a.bottom) / 2 - (b.top + b.bottom) / 2) > 10).length;
    });
    expect(off).toBe(0);
    const controls = page.locator("#read .root-question, #read .mp-button, #read .root-version");
    const small = await controls.evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect()).filter(box => box.width < 44 || box.height < 44).length);
    expect(small).toBe(0);
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    const cut = await controls.evaluateAll(nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.textContent.trim()));
    expect(cut).toEqual([]);
  });
});

test("the words rise one passage at a time and then rest", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(url);
  const scene = part(page, "scene");
  await page.getByRole("button", { name: "Find another sentence" }).click();
  await question(page, "counted its own letters?").click();
  await word(page, "hurry").click();
  await expect.poll(async () => {
    const before = await scene.innerHTML();
    await page.waitForTimeout(400);
    return before === await scene.innerHTML();
  }, { timeout: 15000 }).toBe(true);
  await expect(scene.locator(".read-risen-start")).toHaveText(["The", "rain", "stopped", "the", "street", "hurry."]);
  await expect(scene.locator(".read-letter")).toHaveCount(28);
});
