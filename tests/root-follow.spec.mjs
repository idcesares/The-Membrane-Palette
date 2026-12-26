import { expect, test } from "@playwright/test";

const url = "/examples/root-follow.html";
const part = (page, name) => page.locator(`#follow [data-mp-part="${name}"]`);
const question = (page, name) => part(page, "questions").getByRole("button", { name });
const ready = page => part(page, "touch").getByRole("button");
const caption = page => part(page, "scene").locator(".follow-caption");

test("without JavaScript there is a stopped photograph and nothing pretends to work", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto(url);
  await expect(caption(page)).toHaveText("A window.");
  await expect(page.locator("#follow button:visible")).toHaveCount(0);
  await page.close();
});

test.describe("with reduced motion each part arrives at once", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
    await page.setViewportSize({ width: 360, height: 900 });
    await page.goto(url);
  });

  test("the photograph comes up part by part, and then there is another sheet", async ({ page }) => {
    const main = part(page, "main");
    await expect(main).toHaveText("A little more");
    await main.focus();
    for (const text of ["Now there’s a street, and it has been raining.", "Someone is on the pavement.", "You can read the sign.", "Ready, with everything it had to show."]) {
      await page.keyboard.press("Enter");
      await expect(part(page, "status")).toHaveText(text);
    }
    await expect(caption(page)).toHaveText("It’s all here.");
    await expect(main).toHaveText("Another sheet");
    await page.keyboard.press("Enter");
    await expect(part(page, "status")).toHaveText("A blank sheet. What might be on it?");
    await expect(main).toHaveText("Develop");
    await expect(main).toBeFocused();
  });

  test("only what is ready can be pressed", async ({ page }) => {
    await expect(ready(page)).toHaveCount(0);
    await question(page, "said what you can already do?").click();
    await expect(ready(page)).toHaveText(["Open the window"]);
    await part(page, "main").click();
    await expect(ready(page)).toHaveText(["Open the window", "Float a paper boat in the puddle"]);
    await expect(part(page, "status")).toHaveText("Now there’s a street, and it has been raining. The puddle is ready for a paper boat.");
    const open = page.getByRole("button", { name: "Open the window" });
    await open.click();
    await expect(open).toHaveAttribute("aria-pressed", "true");
    await expect(part(page, "status")).toHaveText("The window opened.");
    await open.press("Space");
    await expect(part(page, "status")).toHaveText("The window closed.");
  });

  test("a stuck wait says where, and lets go", async ({ page }) => {
    await question(page, "told you when it is stuck?").click();
    const main = part(page, "main");
    for (let press = 0; press < 3; press++) await main.click();
    await expect(part(page, "status")).toHaveText("Stuck. A bubble sits right over the sign. The rest is ready.");
    await expect(caption(page)).toHaveText("Stuck here.");
    await expect(main).toBeDisabled();
    await page.getByRole("button", { name: "Burst the bubble" }).click();
    await expect(part(page, "status")).toHaveText("You can read the sign.");
    await expect(main).toBeFocused();
    await main.click();
    await expect(part(page, "status")).toHaveText("Ready, with everything it had to show.");
  });

  test("it can go too far, and night falls", async ({ page }) => {
    await question(page, "went too far?").click();
    const main = part(page, "main");
    for (let press = 0; press < 4; press++) await main.click();
    await expect(part(page, "status")).toHaveText("Ready. If nobody stops it, it will go too far.");
    await main.click();
    await main.click();
    await expect(part(page, "status")).toHaveText("It went too far, and night fell. It’s a photograph too.");
    await expect(caption(page)).toHaveText("It’s night now.");
    await expect(main).toHaveText("Another sheet");
  });

  test("the photograph starts where it is touched", async ({ page }) => {
    await question(page, "started where you touch?").click();
    const box = await part(page, "stage").boundingBox();
    await part(page, "stage").click({ position: { x: box.width * 0.78, y: box.height * 0.34 } });
    await part(page, "main").click();
    await expect(part(page, "status")).toHaveText("You can read the sign.");
  });

  test("a question grows a version, and any version can be the next start", async ({ page }) => {
    const versions = part(page, "tree").getByRole("button");
    await expect(versions).toHaveCount(4);
    await question(page, "went too far?").click();
    await expect(versions).toHaveCount(5);
    await part(page, "tree").getByRole("button", { name: "The root", exact: true }).click();
    await expect(part(page, "tree").getByRole("button", { name: "The root", exact: true })).toBeFocused();
    await expect(question(page, "were the photograph itself?")).toHaveAttribute("aria-pressed", "false");
    await page.getByRole("button", { name: "Open one I didn’t expect" }).click();
    await expect(part(page, "count")).toContainText("6 have grown here.");
  });

  test("everything that can be pressed keeps its target at 200% text", async ({ page }) => {
    await question(page, "said what you can already do?").click();
    for (let press = 0; press < 4; press++) await part(page, "main").click();
    await expect(ready(page)).toHaveCount(5);
    const controls = page.locator("#follow button:visible");
    const small = await controls.evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect()).filter(box => box.width < 44 || box.height < 44).length);
    expect(small).toBe(0);
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    const cut = await controls.evaluateAll(nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.textContent.trim()));
    expect(cut).toEqual([]);
  });
});

test("the photograph can be stopped halfway, and then it rests", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(url);
  const main = part(page, "main"), scene = part(page, "scene");
  await main.click();
  await expect(main).toHaveText("Stop here");
  await expect(part(page, "status")).toHaveText("Someone is on the pavement.", { timeout: 15000 });
  await main.click();
  await expect(part(page, "status")).toHaveText("You stopped here: the window, the street and someone on the pavement. It’s a photograph too.");
  await expect.poll(async () => {
    const before = await scene.innerHTML();
    await page.waitForTimeout(400);
    return before === await scene.innerHTML();
  }, { timeout: 15000 }).toBe(true);
  await expect(main).toHaveText("Keep going");
});
