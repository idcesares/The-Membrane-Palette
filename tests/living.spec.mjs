import { expect, test } from "@playwright/test";
import { readFileSync, readdirSync } from "node:fs";
import { position, stroke } from "../showcase/assets/edition.mjs";

test("each shipped example keeps its own line, including without JS", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto("/#living");
  const files = readdirSync(new URL("../examples/", import.meta.url)).filter(file => file.endsWith(".html")).sort();
  const lines = await page.locator("#impression path").evaluateAll(nodes => nodes.map(n => [n.dataset.source, n.getAttribute("d")]));
  expect(lines).toEqual(files.map(file => [file, stroke(position(file), .25, [0, 0, 0])]));
  await expect(page.locator("#impression-controls")).toBeHidden();
  await expect(page.locator('#films a[download]')).toHaveCount(2);
  await page.close();
});

test("the print follows the map, responds in both directions and saves its current theme", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  await page.goto("/#living");
  await expect(page.locator("#breathe")).toBeHidden();
  const line = page.locator("#impression path").first();
  const initial = await line.getAttribute("d");
  await page.locator('#drawings [value="puddle"]').check();
  const detail = page.locator('#living [value="puddle"]');
  await expect(detail).toBeChecked();
  await expect(line).not.toHaveAttribute("d", initial);
  await detail.uncheck();
  await expect(page.locator('#drawings [value="puddle"]')).not.toBeChecked();
  await expect(line).toHaveAttribute("d", initial);
  const phase = page.locator("#phase");
  await expect(phase).toHaveAttribute("aria-valuetext", "25 of 100 through one swell of the folds");
  await phase.press("ArrowRight");
  await expect(phase).toHaveAttribute("aria-valuetext", "26 of 100 through one swell of the folds");
  await expect(line).not.toHaveAttribute("d", initial);
  await phase.press("ArrowLeft");
  await expect(line).toHaveAttribute("d", initial);
  const download = page.waitForEvent("download");
  await page.locator("#keep-print").click();
  const xml = readFileSync(await (await download).path(), "utf8");
  expect(xml).toContain(initial);
  expect(xml).not.toMatch(/var\(--|oklch\(/);
  expect(xml).toContain('fill="rgb(26, 27, 31)"');
  expect(xml).toContain('viewBox="0 0 1584 396"');
});

test("the print leaves space above and below all eight maps", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#living");
  const bounds = await page.locator("#impression").evaluate(async svg => {
    const { stroke } = await import("/assets/edition.mjs");
    const line = svg.querySelector("path");
    const offset = line.parentNode.transform.baseVal.consolidate().matrix.f;
    let top = Infinity;
    let bottom = -Infinity;
    for (let mask = 0; mask < 8; mask++) {
      for (let u = 0; u <= 1; u += .125) {
        for (let tide = 0; tide < 1; tide += .125) {
          line.setAttribute("d", stroke(u, tide, [mask & 1, (mask >> 1) & 1, mask >> 2]));
          const box = line.getBBox();
          top = Math.min(top, box.y + offset);
          bottom = Math.max(bottom, box.y + box.height + offset);
        }
      }
    }
    return { top, bottom };
  });
  expect(bounds.top).toBeGreaterThan(3);
  expect(bounds.bottom).toBeLessThan(393);
});

test("a single breath settles and respects a preference change mid-gesture", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#living");
  const line = page.locator("#impression path").first();
  const rest = stroke(position(await line.getAttribute("data-source")), .25, [0, 0, 0]);
  const button = page.locator("#breathe");
  await button.click();
  await expect(line).not.toHaveAttribute("d", rest);
  await expect(line).toHaveAttribute("d", rest);
  await button.click();
  await expect(line).not.toHaveAttribute("d", rest);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(button).toBeHidden();
  await expect(line).toHaveAttribute("d", rest);
});

test("the brief can ask for motion, stillness or reader control", async ({ page }) => {
  await page.goto("/examples/art-direction.html#pedido");
  const brief = page.locator("#brief");
  await expect(brief).toHaveValue(/Escolha o ritmo/);
  await page.locator("#tempo").selectOption("motion");
  await expect(brief).toHaveValue(/Exporte o filme.+sem som/);
  await page.locator("#tempo").selectOption("still");
  await expect(brief).not.toHaveValue(/Exporte o filme/);
  await expect(brief).toHaveValue(/imagens estáticas/);
  await page.locator("#tempo").selectOption("reader");
  await expect(brief).toHaveValue(/movimento reduzido/);
});

test("both films are opt-in with local bilingual captions and downloadable masters", async ({ page, request }) => {
  for (const url of ["/#films", "/examples/art-direction.html#filmes"]) {
    await page.goto(url);
    const films = page.locator(".film-pair video");
    await expect(films).toHaveCount(2);
    for (const film of await films.all()) {
      expect(await film.evaluate(v => v.controls && v.paused && !v.autoplay && !v.loop && v.preload === "none")).toBe(true);
      const src = await film.getAttribute("src");
      await expect(page.locator(`a[download][href="${src}"]`)).toBeVisible();
      for (const lang of ["en", "pt-BR"]) {
        const track = film.locator(`track[srclang="${lang}"]`);
        const response = await request.get(await track.evaluate(el => el.src));
        expect(await response.text()).toMatch(/^WEBVTT[\s\S]+-->/);
      }
    }
  }
});
