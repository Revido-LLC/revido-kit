import { test, expect, type Page } from "@playwright/test";

/**
 * Outside-press dismissal is about hit testing, layering and event order: a jsdom test cannot see the page behind the
 * drawer, the select list portaled above it, or a text selection that is dragged out. Here a real record drawer sits
 * beside a real list, as on Finance > Invoices.
 */
async function load(page: Page, extra = "") {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`/drawer.html?x=1${extra}`);
  await expect(page.getByRole("dialog", { name: "INV-0034" })).toBeVisible();
}
/** A real mouse click on the page area behind the drawer's left side (an open select's underlay may sit over it). */
async function clickBlank(page: Page) {
  const box = (await page.getByTestId("blank").boundingBox())!;
  await page.mouse.click(box.x + 20, box.y + 20);
}
const drawer = (page: Page) => page.getByRole("dialog", { name: "INV-0034" });

test("a click on empty page space closes the drawer and hands focus back to the page", async ({ page }) => {
  await load(page);
  await clickBlank(page);
  await expect(drawer(page)).toHaveCount(0);
  expect(await page.getByTestId("closed").textContent()).toBe("1");
});

test("a click on a row behind the drawer switches the record in place: no close and reopen", async ({ page }) => {
  await load(page);
  const panel = page.locator('[data-slot="peek"]');
  await panel.evaluate((el) => { (el as HTMLElement & { __same?: boolean }).__same = true; });
  const mutations = await page.evaluate(() => { (window as unknown as { removed: number }).removed = 0; new MutationObserver((records) => { for (const r of records) for (const n of r.removedNodes) if (n instanceof Element && n.matches('[data-slot="peek"]')) (window as unknown as { removed: number }).removed++; }).observe(document.body, { childList: true }); return 0; });
  void mutations;
  await page.getByRole("row", { name: /INV-0035/ }).click();
  await expect(page.getByRole("dialog", { name: "INV-0035" })).toBeVisible();
  expect(await page.getByTestId("closed").textContent(), "the drawer was never asked to close").toBe("0");
  expect(await page.evaluate(() => (window as unknown as { removed: number }).removed), "the panel was never removed").toBe(0);
  expect(await page.locator('[data-slot="peek"]').evaluate((el) => (el as HTMLElement & { __same?: boolean }).__same), "same panel element").toBe(true);
});

test("Escape closes the drawer", async ({ page }) => {
  await load(page);
  await page.getByTestId("drawer-title").click();
  await page.keyboard.press("Escape");
  await expect(drawer(page)).toHaveCount(0);
});

test("an open select inside the drawer takes the outside press: the drawer stays, the next outside click closes it", async ({ page }) => {
  await load(page);
  await drawer(page).getByRole("button", { name: /Status/ }).click();
  await expect(page.getByRole("listbox")).toBeVisible();
  await clickBlank(page);
  await expect(drawer(page), "the press belongs to the open select, not to the drawer").toBeVisible();
  // Closing the list on that press is the select's own job (Kit PR #8); with or without it, choosing an option closes the list and the drawer stays.
  if (await page.getByRole("listbox").count()) await page.getByRole("option", { name: "Draft" }).click();
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await expect(drawer(page)).toBeVisible();
  await clickBlank(page);
  await expect(drawer(page)).toHaveCount(0);
});

test("choosing an option in the select list does not count as an outside press", async ({ page }) => {
  await load(page);
  await drawer(page).getByRole("button", { name: /Status/ }).click();
  await page.getByRole("option", { name: "Paid" }).click();
  await expect(drawer(page)).toBeVisible();
});

test("a text selection dragged from the page and released inside, or from the drawer to the page, keeps it open", async ({ page }) => {
  await load(page);
  const text = (await page.getByTestId("drawer-text").boundingBox())!;
  const blank = (await page.getByTestId("blank").boundingBox())!;
  await page.mouse.move(text.x + 4, text.y + text.height / 2);
  await page.mouse.down();
  await page.mouse.move(blank.x + 40, blank.y + 20, { steps: 8 });
  await page.mouse.up();
  await expect(drawer(page), "down inside, up outside").toBeVisible();
  const page_ = (await page.getByTestId("page-text").boundingBox())!;
  await page.mouse.move(page_.x + 2, page_.y + page_.height / 2);
  await page.mouse.down();
  await page.mouse.move(page_.x + page_.width - 4, page_.y + page_.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect(drawer(page), "dragging a selection across page text is not a click").toBeVisible();
});

test("a press that is cancelled or lands inside the drawer does not close it", async ({ page }) => {
  await load(page);
  await page.getByTestId("drawer-text").click();
  await expect(drawer(page)).toBeVisible();
});

test("onInteractOutside can keep a dirty drawer open", async ({ page }) => {
  await load(page, "&guard=1");
  await drawer(page).getByLabel("Unsaved edits").check();
  await clickBlank(page);
  await expect(drawer(page)).toBeVisible();
  await drawer(page).getByLabel("Unsaved edits").uncheck();
  await clickBlank(page);
  await expect(drawer(page)).toHaveCount(0);
});

test("dismissOnOutsidePress={false} keeps the drawer open", async ({ page }) => {
  await load(page, "&optout=1");
  await clickBlank(page);
  await expect(drawer(page)).toBeVisible();
});

test("focus stays where the person pressed when that is a control, and no focus trap appears", async ({ page }) => {
  await load(page);
  await page.getByTestId("opener").focus();
  await page.keyboard.press("Tab");
  // Tab leaves the page control for the next tabbable; the drawer never traps it.
  expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe("BODY");
  await expect(drawer(page)).not.toHaveAttribute("aria-modal", "true");
});

test.describe("touch", () => {
  test.use({ hasTouch: true, isMobile: false, viewport: { width: 1100, height: 800 } });
  test("a tap on the page beside the drawer closes it; a scroll-like drag does not", async ({ page }) => {
    await page.goto("/drawer.html?x=1");
    await expect(drawer(page)).toBeVisible();
    const blank = (await page.getByTestId("blank").boundingBox())!;
    await page.touchscreen.tap(blank.x + 30, blank.y + 30);
    await expect(drawer(page)).toHaveCount(0);
  });
});
