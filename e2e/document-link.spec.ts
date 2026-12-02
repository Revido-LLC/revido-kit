import { expect, test } from "@playwright/test";

/**
 * `<Button reloadDocument>` must leave the browser to navigate. Only a real browser can prove that the Kit router
 * did not intercept the click, and that a router Button, by contrast, did.
 */
test("a router Button is handled by the router and the page stays", async ({ page }) => {
  await page.goto("/?document-link");
  const before = page.url();
  await page.getByRole("link", { name: "Router" }).click();
  expect(await page.evaluate(() => (window as unknown as { __routed: string[] }).__routed)).toEqual(["/router-target"]);
  expect(page.url()).toBe(before);
});

test("a reloadDocument Button makes a real navigation the router never sees", async ({ page }) => {
  await page.goto("/?document-link");
  await page.evaluate(() => { (window as unknown as { __survives: boolean }).__survives = true; });
  const link = page.getByRole("link", { name: "Document" });
  await expect(link).toHaveAttribute("href", "/reload-target");
  await Promise.all([page.waitForURL("**/reload-target"), link.click()]);
  // A full page load: the document and everything on window is new.
  expect(await page.evaluate(() => (window as unknown as { __survives?: boolean }).__survives)).toBeUndefined();
});

test("Enter on a focused reloadDocument Button navigates the browser", async ({ page }) => {
  await page.goto("/?document-link");
  await page.getByRole("link", { name: "Document" }).focus();
  await Promise.all([page.waitForURL("**/reload-target"), page.keyboard.press("Enter")]);
});

test("a disabled reloadDocument Button is skipped by Tab and goes nowhere", async ({ page }) => {
  await page.goto("/?document-link");
  const disabled = page.getByRole("link", { name: "Disabled" });
  await expect(disabled).not.toHaveAttribute("href");
  await page.getByRole("link", { name: "Document" }).focus();
  await page.keyboard.press("Tab");
  await expect(disabled).not.toBeFocused();
  await disabled.click({ force: true });
  expect(page.url()).toContain("document-link");
  expect(await page.evaluate(() => (window as unknown as { __routed: string[] }).__routed)).toEqual([]);
});
