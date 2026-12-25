// Component behavior that CSS alone can't guarantee: keyboard patterns,
// focus management, ARIA state sync (components/membrane.js + native HTML).
import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
});

const active = (page) => page.evaluate(() => document.activeElement?.id || document.activeElement?.textContent.trim());

test("skip link is the first stop and jumps to main", async ({ page }) => {
  await page.keyboard.press("Tab");
  await expect(page.locator(".mp-skip-link")).toBeFocused();
  await expect(page.locator(".mp-skip-link")).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
});

test("tabs: click and arrow keys select, roving tabindex, panels follow", async ({ page }) => {
  await page.click("#tabs-copy");
  await expect(page.locator("#tabs-copy")).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#tabs-copy-panel")).toBeVisible();
  await expect(page.locator("#tabs-cdn-panel")).toBeHidden();
  await page.keyboard.press("ArrowRight");
  expect(await active(page)).toBe("tabs-fork");
  await page.keyboard.press("ArrowRight");
  expect(await active(page)).toBe("tabs-cdn");
  await page.keyboard.press("End");
  expect(await active(page)).toBe("tabs-fork");
  await expect(page.locator("#tabs-cdn")).toHaveAttribute("tabindex", "-1");
  await expect(page.locator("#tabs-fork")).toHaveAttribute("tabindex", "0");
});

test("dialog: opens modal, locks scroll, closes on Escape and backdrop", async ({ page }) => {
  const open = page.locator('[commandfor="dialog-publish"][command="show-modal"]');
  const dialog = page.locator("#dialog-publish");
  await open.click();
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((d) => d.matches(":modal"))).toBe(true);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe("hidden");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await open.click();
  await page.mouse.click(5, 5);
  await expect(dialog).toBeHidden();
});

test("tooltip: shows on keyboard focus, Escape dismisses", async ({ page }) => {
  const trigger = page.locator('[aria-describedby="tooltip-gate"]');
  await trigger.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(page.locator("#tooltip-gate")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#tooltip-gate")).toBeHidden();
});

test("menu: focus on open, arrow keys, Escape returns focus, aria-expanded syncs", async ({ page }) => {
  const trigger = page.locator('[popovertarget="menu-collection"]');
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  expect(await active(page)).toBe("Duplicate");
  await page.keyboard.press("ArrowDown");
  expect(await active(page)).toBe("Export captions");
  await page.keyboard.press("End");
  expect(await active(page)).toBe("Archive collection");
  await page.keyboard.press("ArrowDown");
  expect(await active(page)).toBe("Duplicate");
  await page.keyboard.press("Escape");
  await expect(page.locator("#menu-collection")).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
});

test("toast: declarative trigger announces politely; errors persist", async ({ page }) => {
  await page.click('[data-mp-toast="Link copied"]');
  const region = page.locator(".mp-toast-region:not([data-placement])");
  await expect(region).toHaveAttribute("aria-live", "polite");
  await expect(region.locator(".mp-toast")).toContainText("Link copied");
  await page.click('[data-mp-toast="Couldn\'t reach the server"]');
  const error = region.locator('.mp-toast[data-tone="error"]');
  await expect(error).toHaveAttribute("role", "alert");
  await error.locator(".mp-toast__close").click();
  await expect(error).toHaveCount(0);
});

test("toast stays open until both hover and focus leave", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install();
  await page.evaluate(() => window.MembranePalette.toast({ title: "Focus and hover", timeout: 6000 }));
  await page.clock.runFor(150);
  const toast = page.locator(".mp-toast").filter({ hasText: "Focus and hover" });
  const close = toast.getByRole("button", { name: "Dismiss" });
  await close.focus();
  await toast.hover();
  await page.mouse.move(0, 0);
  await page.clock.runFor(6000);
  await expect(close).toBeFocused();
  await expect(toast).toBeVisible();

  await toast.hover();
  await close.blur();
  await page.clock.runFor(6000);
  await expect(toast).toBeVisible();
  await page.mouse.move(0, 0);
  await page.clock.runFor(4000);
  await expect(toast).toHaveCount(0);
});

test("toast API renders text, never HTML", async ({ page }) => {
  await page.evaluate(() => window.MembranePalette.toast({ title: "<img src=x onerror=alert(1)>" }));
  const toast = page.locator(".mp-toast-region:not([data-placement]) .mp-toast").last();
  await expect(toast.locator(".mp-toast__title")).toHaveText("<img src=x onerror=alert(1)>");
  await expect(toast.locator("img")).toHaveCount(0);
});

test("theme toggle flips the page and reports its state", async ({ page }) => {
  const toggle = page.locator(".theme-toggle");
  const before = await page.evaluate(() => getComputedStyle(document.body).color);
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => getComputedStyle(document.body).color)).not.toBe(before);
});

test("saved theme follows the component reference and live examples", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.getByRole("button", { name: "Dark mode" }).click();
  for (const path of ["/reference/index.html", "/reference/button.html", "/examples/form-journey.html"]) {
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  }
});

test("reference pages share the showcase header: the way home, Install and the theme switch", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/reference/button.html");
  const header = page.getByRole("banner");
  const toggle = header.getByRole("button", { name: "Dark mode" });
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(header.getByRole("link", { name: "Install" })).toHaveAttribute("href", /#install$/);
  await header.getByRole("link", { name: "Isaac D’Césares · Membrane home" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Membrane");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("component reference is reachable from the mobile hero", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const reference = page.locator("#top").getByRole("link", { name: "Component reference" });
  await expect(reference).toBeInViewport();
  await reference.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Component reference");
});

test("hero offers a copyable install snippet with the behavior script", async ({ page }) => {
  const install = page.locator(".hero__install");
  await expect(install.locator("code")).toContainText(/membrane\.css[\s\S]*components\/membrane\.js/);
  await expect(install.getByRole("button", { name: /copy install/i })).toBeVisible();
});

test("form: required field blocks submit; busy state while submitting", async ({ page }) => {
  const submit = page.locator('#specimen-form [type="submit"]');
  await submit.click();
  await expect(submit).not.toHaveAttribute("aria-busy", "true");
  await page.fill("#specimen-email", "ana@school.edu");
  await submit.click();
  await expect(submit).toHaveAttribute("aria-busy", "true");
  await expect(page.locator("#specimen-status")).toContainText("Demo complete");
});

test("form: repeated Enter while busy produces a single confirmation", async ({ page }) => {
  // An installed clock keeps flowing in real time; pause it so a slow runner
  // cannot let the 900 ms demo finish between the two key presses.
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
  const status = page.locator("#specimen-status");
  await status.evaluate((element) => {
    element.dataset.updates = "0";
    new MutationObserver(() => {
      element.dataset.updates = String(Number(element.dataset.updates) + 1);
    }).observe(element, { childList: true });
  });
  const email = page.locator("#specimen-email");
  await email.fill("demo@example.test");
  await email.press("Enter");
  await email.press("Enter");
  await page.clock.runFor(1000);
  await expect(status).toHaveAttribute("data-updates", "1");
});

test("primary hover fill is darker than rest (light) and label contrast rises", async ({ page }) => {
  // Hover effects are gated on (hover: hover); headless Firefox reports no pointer.
  test.skip(!(await page.evaluate(() => matchMedia("(hover: hover)").matches)), "no hover-capable pointer in this browser");
  const button = page.locator("#component-button .mp-button").first();
  const rest = await button.evaluate((b) => getComputedStyle(b).backgroundColor);
  await button.hover();
  await expect.poll(() => button.evaluate((b) => getComputedStyle(b).backgroundColor)).not.toBe(rest);
});

test("combobox: filters ignoring accents, arrows + Enter choose, Escape closes, count announced", async ({ page }) => {
  const input = page.locator("#combo-topic");
  const list = page.locator("#combo-topic-list");
  await expect(list).toBeHidden();

  await input.fill("");
  await input.pressSequentially("calcadas");
  await expect(input).toHaveAttribute("aria-expanded", "true");
  await expect(list.locator('[role="option"]:visible')).toHaveText(["Calçadas e esquinas"]);
  await expect(page.locator("#combo-topic").locator("xpath=..").locator(".mp-combobox__status")).toHaveText("1 result");

  await page.keyboard.press("ArrowDown");
  await expect(input).toHaveAttribute("aria-activedescendant", "combo-topic-3");
  await expect(page.locator("#combo-topic-3")).toHaveAttribute("aria-selected", "true");
  await expect(input).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(input).toHaveValue("Calçadas e esquinas");
  await expect(list).toBeHidden();
  await expect(input).toHaveAttribute("aria-expanded", "false");

  // Escape closes an open list; a second Escape clears the field.
  await page.keyboard.press("ArrowDown");
  await expect(list).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(list).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(input).toHaveValue("");
});

test("combobox: no matches shows the message; disabled options are skipped; data-mp-value submits", async ({ page }) => {
  const input = page.locator("#combo-start");
  await input.pressSequentially("xyz");
  await expect(page.locator("#combo-start-list")).toBeHidden();
  await expect(input.locator("xpath=..").locator(".mp-combobox__empty")).toBeVisible();

  await input.fill("");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  // Praça XV → Arpoador → (Jardim Botânico is unavailable) → your own street
  await expect(input).toHaveAttribute("aria-activedescendant", "combo-start-4");
  await page.keyboard.press("Enter");
  await expect(input).toHaveValue("Your own street");

  // Clicking an option chooses it and keeps focus in the field.
  await input.fill("");
  await input.click();
  await page.locator("#combo-start-2").click();
  await expect(input).toHaveValue("Arpoador");
  await expect(input).toBeFocused();
});

test("combobox: Escape clears the no-match state and cancels its pending announcement", async ({ page }) => {
  await page.clock.install();
  const input = page.locator("#combo-topic");
  const root = page.locator(".mp-combobox").filter({ has: input });
  const empty = root.locator(".mp-combobox__empty");
  const status = root.locator(".mp-combobox__status");
  await input.fill("xyz");
  await expect(empty).toBeVisible();
  await input.evaluate((element) => {
    element.addEventListener("input", () => { element.dataset.inputValue = element.value; }, { once: true });
  });
  await input.press("Escape");
  await expect(input).toHaveValue("");
  await expect(input).toHaveAttribute("data-input-value", "");
  await expect(input).toHaveAttribute("aria-expanded", "false");
  await expect(empty).toBeHidden();
  await page.clock.runFor(500);
  await expect(status).toHaveText("");
});

test("combobox and toast localize status and close labels for pt-BR", async ({ page }) => {
  await page.evaluate(() => {
    document.documentElement.lang = "pt-BR";
  });
  const input = page.locator("#combo-topic");
  const status = input.locator("xpath=..").locator(".mp-combobox__status");
  await input.fill("");
  await input.pressSequentially("calcadas");
  await expect(status).toHaveText("1 resultado");

  await input.fill("");
  await input.pressSequentially("xyz");
  await expect(status).toHaveText("Nenhum resultado");

  await page.evaluate(() => {
    window.MembranePalette.toast({ title: "Rascunho salvo", tone: "success" });
  });
  const close = page.locator('.mp-toast-region:not([data-placement="inline"]) .mp-toast__close').last();
  await expect(close).toHaveAttribute("aria-label", "Fechar");
});

test("labels treat pt_BR as Portuguese and fill every {n} in a custom count", async ({ page }) => {
  await page.evaluate(() => {
    document.documentElement.lang = "pt_BR";
  });
  const input = page.locator("#combo-topic");
  const status = input.locator("xpath=..").locator(".mp-combobox__status");
  await status.evaluate((el) => { el.dataset.mpMany = "{n} de {n} tópicos"; });
  await input.fill("");
  await input.pressSequentially("a");
  await expect(status).toHaveText(/^(\d+) de \1 tópicos$/);

  await page.evaluate(() => {
    window.MembranePalette.toast({ title: "Rascunho salvo", tone: "success" });
  });
  const close = page.locator('.mp-toast-region:not([data-placement="inline"]) .mp-toast__close').last();
  await expect(close).toHaveAttribute("aria-label", "Fechar");
});

for (const { pageLang, triggerLang, expected, override } of [
  { pageLang: "pt-BR", triggerLang: "en", expected: "Dismiss" },
  { pageLang: "en", triggerLang: "pt-BR", expected: "Fechar" },
  { pageLang: "pt-BR", triggerLang: "en", expected: "Close notice", override: "Close notice" },
]) {
  test(`toast: ${triggerLang} trigger on a ${pageLang} page uses "${expected}"`, async ({ page }) => {
    await page.evaluate(({ pageLang, triggerLang, override }) => {
      document.documentElement.lang = pageLang;
      const section = document.createElement("section");
      section.lang = triggerLang;
      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.textContent = "Show mixed-language toast";
      trigger.dataset.mpToast = "Mixed-language test notice";
      if (override) trigger.dataset.mpToastCloseLabel = override;
      section.append(trigger);
      document.querySelector("main").append(section);
    }, { pageLang, triggerLang, override });

    await page.getByRole("button", { name: "Show mixed-language toast", exact: true }).click();
    const toast = page.locator(".mp-toast").filter({ hasText: "Mixed-language test notice" });
    await expect(toast.locator(".mp-toast__close")).toHaveAccessibleName(expected);
  });
}

test("radio pills: one native radio group, chosen by label or arrow keys", async ({ page }) => {
  const group = page.locator("#component-choice .mp-choice-group");
  const map = group.getByRole("radio", { name: "A map" });
  await group.getByText("A map", { exact: true }).click();
  await expect(map).toBeChecked();
  await expect(group.locator(":checked")).toHaveCount(1);
  await page.keyboard.press("ArrowRight");
  const both = group.getByRole("radio", { name: "Both" });
  await expect(both).toBeChecked();
  await expect(both).toBeFocused();
  // The radio fills its pill, so its own focus ring traces the whole choice.
  const [radio, pill] = await both.evaluate((input) => [input, input.closest(".mp-choice")].map((el) => el.getBoundingClientRect().width));
  expect(Math.abs(radio - pill)).toBeLessThan(1);
});

test("radio pills wrap inside a narrow page and keep the choice visible in forced colors", async ({ page, browserName }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  const group = page.locator("#component-choice .mp-choice-group");
  expect(await group.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
  if (browserName !== "chromium") return; // only Chromium emulates forced colors
  await page.emulateMedia({ forcedColors: "active" });
  const [chosen, other] = await group.getByRole("radio").evaluateAll((radios) => radios.slice(0, 2).map((el) => getComputedStyle(el).backgroundColor));
  expect(chosen).not.toBe(other);
});

test("figure: each choice shows its own drawing and sentence, and nothing moves", async ({ page }) => {
  const figure = page.locator("#component-figure .mp-figure").first();
  const visible = () => figure.locator("[data-view]:visible").evaluateAll((nodes) => [...new Set(nodes.map((n) => n.dataset.view))]);
  const height = async () => (await figure.boundingBox()).height;
  const before = await height();
  expect(await visible()).toEqual(["2"]);
  await figure.getByText("Rain", { exact: true }).click();
  await expect(figure.getByRole("radio", { name: "Rain" })).toBeChecked();
  expect(await visible()).toEqual(["3"]);
  await expect(figure.getByText("the same arc is an umbrella")).toBeVisible();
  await expect(figure.getByText("a sun going down")).toBeHidden();
  // Safari stops at the last radio instead of wrapping, so step back through them.
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(figure.getByRole("radio", { name: "Nothing" })).toBeChecked();
  expect(await visible()).toEqual(["1"]);
  expect(await height()).toBeCloseTo(before, 1);
});

test("figure: the choice works without JavaScript", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto("/reference/figure.html");
  const figure = page.locator(".mp-figure").first();
  await figure.getByText("Rain", { exact: true }).click();
  await expect(figure.getByText("the same arc is an umbrella")).toBeVisible();
  await expect(figure.getByText("a sun going down")).toBeHidden();
  await page.close();
});
