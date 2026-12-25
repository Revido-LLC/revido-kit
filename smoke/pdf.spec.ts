/**
 * PDF previews from the packed Kit: the Next.js app installed pdf.js and set the loader, the Vite app has neither.
 * The full Chromium build is needed here: the default headless shell has no PDF viewer of its own.
 */
import { expect, test, type Page } from "@playwright/test";

test.use({ channel: "chromium" });

const errors: string[] = [];
test.beforeEach(({ page }) => {
  errors.length = 0;
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { // Unlike the headless shell, full Chromium asks for a favicon, which the fixtures do not have.
    if (message.type() === "error" && !message.location().url.endsWith("/favicon.ico")) errors.push(message.text());
  });
});
test.afterEach(() => { expect(errors, "page and console errors").toEqual([]); });

const open = async (page: Page, project: string) => {
  await page.goto(project === "next" ? "/pdf" : "/pdf/pdf.html");
  await page.getByRole("button", { name: "Preview invoice" }).click();
  return page.getByRole("dialog", { name: /Invoice/ });
};

test("an app with pdf.js and the loader previews a PDF in the full viewer", async ({ page }, info) => {
  test.skip(info.project.name !== "next", "The app with pdf.js");
  const dialog = await open(page, "next");
  await expect(dialog.getByText("2 pages")).toBeVisible();
  const first = dialog.getByRole("img", { name: "Page 1 of 2" });
  await expect(dialog.getByRole("img", { name: "Page 2 of 2" })).toBeAttached();
  expect(await first.evaluate((canvas: HTMLCanvasElement) => [...canvas.getContext("2d")!.getImageData(5, 5, 1, 1).data])).toEqual([255, 0, 0, 255]);
  const width = (await first.boundingBox())!.width;
  await dialog.getByRole("button", { name: "Zoom in" }).click();
  await expect(dialog.getByText("125%")).toBeVisible();
  // Zooming draws the pages again: while they are swapped there is no box to measure.
  await expect.poll(async () => ((await first.boundingBox())?.width ?? 0) / width).toBeCloseTo(1.25, 1);
  await expect(dialog.locator("iframe")).toHaveCount(0);
});

test("an app without pdf.js previews a PDF in the browser's viewer", async ({ page }, info) => {
  test.skip(info.project.name !== "vite", "The app without pdf.js");
  const dialog = await open(page, "vite");
  const frame = dialog.getByTitle("invoice.pdf");
  await expect(frame).toBeVisible();
  const url = (await frame.getAttribute("src"))!;
  expect(url).toMatch(/^blob:http:\/\/localhost:4311\//);
  // Chromium renders PDFs with a built-in extension; its frame appears only when the viewer took the file.
  await expect.poll(() => page.frames().some((child) => child.url().startsWith("chrome-extension://"))).toBe(true);
  const box = (await frame.boundingBox())!;
  expect(box.width).toBeGreaterThan(400);
  expect(box.height).toBeGreaterThan(300);
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toHaveCount(0);
  expect(await page.evaluate((gone) => new Promise((resolve) => {
    const request = new XMLHttpRequest();
    request.onload = () => resolve("still readable");
    request.onerror = () => resolve("revoked");
    try { request.open("GET", gone); request.send(); } catch { resolve("revoked"); }
  }), url)).toBe("revoked");
  errors.splice(0, errors.length, ...errors.filter((text) => !text.includes("ERR_FILE_NOT_FOUND"))); // the request above
});

test("an app without pdf.js offers the download where the browser has no PDF viewer", async ({ page }, info) => {
  test.skip(info.project.name !== "vite", "The app without pdf.js");
  await page.addInitScript(() => Object.defineProperty(Navigator.prototype, "pdfViewerEnabled", { get: () => false }));
  const dialog = await open(page, "vite");
  await expect(dialog.getByText("Preview isn't available for PDF files")).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Download" })).toHaveCount(2);
  await expect(dialog.locator("iframe")).toHaveCount(0);
});
