import { expect, test } from "@playwright/test";

const path = "/examples/art-direction.html";

test("the same assignment can change without losing the route to the original studies", async ({ page }) => {
  await page.goto("/#art-direction");
  const study = page.locator("#art-direction");
  const tab = study.getByRole("tab", { name: "Compare" });
  await tab.focus();
  await tab.press("ArrowRight");
  await expect(study.getByRole("tabpanel").locator("img")).toHaveAttribute("src", /diary.jpg$/);
  await page.keyboard.press("End");
  await expect(study.getByRole("tabpanel").locator("img")).toHaveAttribute("src", /challenge.png$/);
  await study.getByRole("link", { name: "Explore the studies in Portuguese" }).click();
  await expect(page).toHaveURL(/examples\/art-direction(?:\.html)?$/);
  await expect(page.locator("#main")).toBeVisible();
});

test("a brief preserves authored words, supports mixed formats and offers manual copy", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", { value: undefined }));
  await page.goto(path);
  const brief = page.locator("#brief");
  const copy = page.locator("#copy");
  await page.locator("#idea").fill("   ");
  await expect(copy).toBeDisabled();
  await page.locator("#idea").fill("Luz & pedra <fim>");
  await page.locator("#preserve").fill("O ângulo da foto.");
  await page.getByLabel("Cartão de visita").check();
  await expect(brief).toHaveValue(/Luz & pedra <fim>[\s\S]+O ângulo da foto\.[\s\S]+Feed do Instagram[\s\S]+gabarito[\s\S]+vínculo/);
  await copy.click();
  await expect(brief).toBeFocused();
  await expect(page.getByRole("status")).toContainText("Copiar");
  await page.getByLabel("Cartão de visita").uncheck();
  await page.getByLabel("Publicação no feed").uncheck();
  await expect(brief).toHaveValue(/Escolha o formato/);
  await expect(brief).not.toHaveValue(/gabarito/);
});

test("profile simulation is reversible and the original covers stay available", async ({ page }) => {
  await page.goto(path);
  const photos = page.locator(".avatar-proof:visible");
  await expect(photos).toHaveCount(0);
  await page.locator("#avatar").check();
  await expect(photos).toHaveCount(2);
  await page.locator("#avatar").uncheck();
  await expect(photos).toHaveCount(0);
});

test("all art direction exports have their intended dimensions without scripts", async ({ browser, request, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  try {
    await page.goto(path);
    await expect(page.locator(".request-builder")).toBeHidden();
    const downloads = page.locator("a[download]");
    await expect(downloads).toHaveCount(15);
    for (const link of await downloads.all()) {
      const href = await link.getAttribute("href");
      const url = new URL(href, page.url()).href;
      if (href.endsWith(".pdf")) {
        const pdf = await (await request.get(url)).body();
        expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
        expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
      } else {
        const size = await page.evaluate(async src => {
          const image = new Image();
          image.src = src;
          await image.decode();
          return [image.naturalWidth, image.naturalHeight];
        }, url);
        const expected = /\/(un)?signed\./.test(href) ? [1584, 396]
          : /\/(chorus|rest)\./.test(href) ? [1080, 1080]
          : /\/(look|lower|ask)\./.test(href) ? [1080, 1920] : [1080, 1350];
        expect(size, href).toEqual(expected);
      }
    }
  } finally {
    await page.close();
  }
});
