import { test, expect } from "@playwright/test";

// The library is language-ready rather than translated: a pt-BR page gets
// Portuguese generated labels, pt-BR formats and no overflow from longer strings.
const PAGE = "/examples/language-ready.html";

test("generated labels follow the page's Portuguese lang", async ({ page }) => {
  await page.goto(PAGE);
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");

  const input = page.locator("#lr-topic");
  const status = input.locator("xpath=..").locator(".mp-combobox__status");
  await input.pressSequentially("letr");
  await expect(status).toHaveText("1 resultado");
  await input.fill("");
  await input.pressSequentially("a");
  await expect(status).toHaveText(/^\d+ resultados$/);
  await input.fill("");
  await input.pressSequentially("xyz");
  await expect(status).toHaveText("Nenhum resultado");

  await page.getByRole("button", { name: "Copiar link da coleção" }).click();
  await expect(page.locator(".mp-toast__close").last()).toHaveAttribute("aria-label", "Fechar");
});

test("numbers and dates are written in pt-BR format", async ({ page }) => {
  await page.goto(PAGE);
  const mismatches = await page.evaluate(() => {
    const problems = [];
    for (const el of document.querySelectorAll("data[value]")) {
      const value = Number(el.value);
      const expected = el.textContent.trim().endsWith("%")
        ? new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 1 }).format(value)
        : new Intl.NumberFormat("pt-BR").format(value);
      if (el.textContent.trim().replace(/\s/g, "") !== expected.replace(/\s/g, "")) problems.push(`${el.textContent} ≠ ${expected}`);
    }
    for (const el of document.querySelectorAll("time[datetime]")) {
      const expected = new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(el.dateTime));
      if (el.textContent.trim() !== expected) problems.push(`${el.textContent} ≠ ${expected}`);
    }
    return problems;
  });
  expect(mismatches).toEqual([]);
});

test("longer Portuguese strings stay inside their components on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(PAGE);
  const overflowing = await page.evaluate(() => {
    const selectors = [".mp-button", ".mp-tag", ".mp-badge", ".mp-alert", ".mp-card", ".mp-stat", ".mp-field",
      ".mp-choice", ".mp-tabs__list", ".mp-accordion__summary", ".mp-steps", ".mp-breadcrumb", ".mp-pagination", ".mp-empty"];
    return [...document.querySelectorAll(selectors.join(","))]
      .filter((el) => el.scrollWidth - el.clientWidth > 1)
      .map((el) => `${el.className}: ${el.textContent.trim().slice(0, 40)}`);
  });
  expect(overflowing).toEqual([]);
});
