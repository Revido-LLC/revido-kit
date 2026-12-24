import { expect, test, type Page } from "@playwright/test";

// The default headless shell has no PDF viewer; the full Chromium build has the one people use.
test.use({ channel: "chromium" });

const show = async (page: Page, name: string) => page.getByRole("button", { name: `Show ${name}` }).click();
const viewerFrames = (page: Page) => page.frames().filter((frame) => frame.url().startsWith("chrome-extension://")).length;

/** Serves the fixture with a Content-Security-Policy, as an app's own server would. */
async function withPolicy(page: Page, policy: string) {
  await page.route("**/file-preview.html*", async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, headers: { ...response.headers(), "content-security-policy": policy } });
  });
}

test("without a loader the browser's viewer shows the PDF, and Back still leaves the page", async ({ page }) => {
  const remote: string[] = [];
  // `src` points at another host; only the fixture's own server may be asked for anything.
  page.on("request", (request) => { const url = new URL(request.url()); if (/^https?:$/.test(url.protocol) && url.hostname !== "127.0.0.1") remote.push(url.href); });
  await page.goto("/file-preview.html");
  const steps = await page.evaluate(() => history.length);
  await show(page, "invoice");
  await expect(page.getByTitle("invoice.pdf")).toBeVisible();
  await expect.poll(() => viewerFrames(page)).toBe(1);
  await show(page, "long");
  await expect(page.getByTitle("long.pdf")).toBeVisible();
  await expect.poll(() => viewerFrames(page)).toBe(1);
  expect(await page.evaluate(() => history.length)).toBe(steps);
  expect(remote).toEqual([]);
});

test("a file that is really HTML never runs", async ({ page }) => {
  await page.goto("/file-preview.html");
  await show(page, "page");
  await expect(page.getByTitle("page.pdf")).toBeVisible();
  await expect.poll(() => viewerFrames(page)).toBe(1);
  expect(await page.evaluate(() => "__ran" in window)).toBe(false);
});

test("Open in new tab shows the same PDF", async ({ page, context }) => {
  await page.goto("/file-preview.html");
  await show(page, "invoice");
  const url = (await page.getByTitle("invoice.pdf").getAttribute("src"))!;
  const [tab] = await Promise.all([context.waitForEvent("page"), page.getByRole("link", { name: /Open in new tab/ }).click()]);
  await expect.poll(() => tab.url()).toBe(url);
  await expect.poll(() => viewerFrames(tab)).toBe(1);
});

for (const [policy, isShown] of [
  ["frame-src 'self'", false],
  ["frame-src 'self' blob:", true],
  ["frame-src 'self' blob:; object-src 'none'", true],
] as const) {
  test(`a page with "${policy}" ${isShown ? "shows the PDF" : "offers the download"}`, async ({ page }) => {
    await withPolicy(page, policy);
    await page.goto("/file-preview.html");
    await show(page, "invoice");
    if (isShown) {
      await expect.poll(() => viewerFrames(page)).toBe(1);
      await expect(page.getByText("Download it")).toHaveCount(0);
    } else {
      await expect(page.getByText("Download it")).toBeVisible();
      await expect(page.locator("iframe")).toHaveCount(0);
    }
  });
}

test("with a loader the full viewer renders pages, needs no blob: policy and stops at the page limit", async ({ page }) => {
  await withPolicy(page, "frame-src 'none'; object-src 'none'");
  await page.goto("/file-preview.html?loader");
  await show(page, "long");
  await expect(page.getByText("45 pages", { exact: true })).toBeVisible();
  await expect(page.getByText("Showing 40 of 45 pages. Download the file to see the rest.")).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(40);
  await expect(page.locator("iframe")).toHaveCount(0);
  await show(page, "page");
  await expect(page.getByText("Download it")).toBeVisible();
});

test("a loader set while a PDF is open replaces the browser's viewer", async ({ page }) => {
  await page.goto("/file-preview.html");
  await show(page, "invoice");
  await expect(page.locator("iframe")).toBeVisible();
  await page.getByRole("button", { name: "Set loader" }).click();
  await expect(page.getByText("2 pages")).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(2);
  await expect(page.locator("iframe")).toHaveCount(0);
});
