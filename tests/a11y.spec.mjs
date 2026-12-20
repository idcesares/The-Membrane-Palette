// Accessibility: axe-core on every page in both themes, plus layout checks
// that axe doesn't cover (horizontal overflow on a phone, console errors).
import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { PAGES } from "./pages.mjs";

const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");

for (const path of PAGES) {
  for (const colorScheme of ["light", "dark"]) {
    test(`axe: ${path} (${colorScheme})`, async ({ page }) => {
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      // Sample settled styles deterministically. Scroll timelines can have a finite
      // end but only finish when the reader reaches the bottom. Leave them at the
      // current position, along with paused effects and continuous loaders.
      // The motion suites exercise actual timing, interruption and replay.
      await page.evaluate(async () => {
        await document.fonts.ready;
        for (const animation of document.getAnimations()) {
          if (animation.timeline !== document.timeline || animation.playState !== "running") continue;
          if (animation.playbackRate && Number.isFinite(animation.effect?.getComputedTiming().endTime)) {
            animation.finish();
          }
        }
      });
      await page.addScriptTag({ content: axeSource });
      const violations = await page.evaluate(async () =>
        (await window.axe.run(document, { resultTypes: ["violations"] })).violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          targets: v.nodes.slice(0, 5).map((n) => n.target.join(" ")),
        }))
      );
      expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
      expect(errors).toEqual([]);
    });
  }

  test(`no horizontal overflow on a phone: ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto(path);
    // clientWidth leaves out a classic vertical scrollbar; innerWidth includes it
    // and would let a page scroll sideways by the scrollbar's width.
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}
