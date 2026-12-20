import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

const comparison = readFileSync(new URL("./courtyard-study.html", import.meta.url), "utf8");
for (const width of [360, 1280]) {
  for (const colorScheme of ["light", "dark"]) {
    for (const reducedMotion of ["reduce", "no-preference"]) {
      test(`courtyard comparison and delayed drawing at ${width} ${colorScheme} ${reducedMotion}`, async ({page}) => {
        await page.setViewportSize({width, height: 820});
        await page.emulateMedia({colorScheme, reducedMotion});
        await page.goto("/examples/generated-specimen.html");
        await page.setContent(comparison);
        await page.evaluate(() => document.fonts.ready);
        await expect(page.locator("svg")).toHaveCount(2);
        await expect(page.locator("input, button, script, style")).toHaveCount(0);
        const [a,b] = await page.locator("svg").evaluateAll(s => s.map(e => e.getBoundingClientRect().toJSON()));
        expect(a.width).toBeGreaterThan(0);
        expect(a.width).toBeCloseTo(b.width, 0);
        if(width === 360) {
          expect(a.x).toBe(b.x);
          expect(b.y).toBeGreaterThan(a.bottom);
        } else {
          expect(a.y).toBe(b.y);
          expect(b.x).toBeGreaterThan(a.right);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        await page.reload();
        await page.evaluate(() => {
          window.pendingScene = document.querySelector("figure.piece__scene");
          window.pendingScene.remove();
        });
        await page.locator("#time-morning").focus();
        await page.keyboard.press("ArrowRight");
        await expect(page.locator(".piece__midday")).toBeVisible();
        await page.keyboard.press("ArrowRight");
        await expect(page.locator(".piece__late")).toBeVisible();
        const late = page.locator("#time-late");
        await expect(late).toBeChecked();
        await expect(late).toBeFocused();
        await page.evaluate(() => document.querySelector("fieldset").after(window.pendingScene));
        // Compare the endpoint with the wall's centerline in SVG units.
        // A screen bounding box can include the wall's painted stroke.
        await expect.poll(() => page.evaluate(() => {
          const wall = document.querySelector(".piece__wall");
          const shadow = document.querySelector(".piece__shadow");
          const relative = wall.getScreenCTM().inverse().multiply(shadow.getScreenCTM());
          const end = new DOMPoint(shadow.x.baseVal.value + shadow.width.baseVal.value, shadow.y.baseVal.value).matrixTransform(relative);
          return Math.abs(wall.x.baseVal.value - end.x);
        })).toBeLessThan(0.01);
        await expect(late).toBeChecked();
        await expect(late).toBeFocused();
        await expect(page.locator(".piece__late")).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        await page.keyboard.press("ArrowLeft");
        await expect(page.locator(".piece__midday")).toBeVisible();
        await expect(page.locator(".piece__late")).toBeHidden();
      });
    }
  }
}
