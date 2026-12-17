import { test, expect } from "@playwright/test";

// The Passage register draws its crossing with gradients, which forced-colors
// mode removes. Each component must keep a visible boundary or underline.
// Only Chromium emulates forced colors.
for (const name of ["tag", "card", "text", "quote"]) {
  test(`Passage ${name} keeps a visible boundary in forced colors`, async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forced-colors emulation is Chromium-only");
    await page.emulateMedia({ forcedColors: "active" });
    await page.goto(`/reference/${name}.html`);
    const marks = page.locator(`.mp-${name}[data-tone="passage"]`);
    expect(await marks.count()).toBeGreaterThan(0);
    const invisible = await marks.evaluateAll((elements) => elements.filter((el) => {
      const style = getComputedStyle(el);
      if (style.textDecorationLine.includes("underline")) return false;
      return !["Top", "Right", "Bottom", "Left"].some((side) =>
        parseFloat(style[`border${side}Width`]) > 0
        && style[`border${side}Style`] !== "none"
        && style[`border${side}Color`] !== "rgba(0, 0, 0, 0)");
    }).map((el) => el.outerHTML.slice(0, 80)));
    expect(invisible).toEqual([]);
  });
}
