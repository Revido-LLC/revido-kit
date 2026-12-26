import { expect, test } from "./test";

const PHOTO = '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#137738"/></svg>';

for (const when of ["before", "after"] as const) {
  test(`pictures that arrive ${when} React show, a missing one keeps the initials, and one far below waits`, async ({ page }) => {
    const asked: string[] = [];
    let release = () => {};
    const gate = new Promise<void>((done) => { release = done; });
    await page.route("**/photo/*", async (route) => {
      asked.push(new URL(route.request().url()).pathname);
      if (when === "after") await gate;
      await (route.request().url().includes("missing") ? route.fulfill({ status: 404 }) : route.fulfill({ contentType: "image/svg+xml", body: PHOTO }));
    });
    await page.goto("/avatars.html", { waitUntil: "commit" });
    await expect.poll(() => asked.length).toBe(2);
    const ada = page.getByRole("img", { name: "Ada Lovelace" });
    if (when === "before") await expect.poll(() => ada.locator("img").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    await page.evaluate(() => (window as unknown as { hydrate: () => void }).hydrate());
    if (when === "after") {
      await expect(ada.getByText("AL")).toBeVisible();
      release();
    }
    await expect(ada.locator("img")).toHaveCSS("opacity", "1");
    await expect(ada.getByText("AL")).toHaveCount(0);
    await expect(ada.locator("img")).toHaveJSProperty("clientWidth", 40);
    const grace = page.getByRole("img", { name: "Grace Hopper" });
    await expect(grace.getByText("GH")).toBeVisible();
    await expect(grace.locator("img")).toHaveCount(0);
    expect(asked).not.toContain("/photo/linus.svg");
    await page.getByRole("img", { name: "Linus Torvalds" }).scrollIntoViewIfNeeded();
    await expect(page.getByRole("img", { name: "Linus Torvalds" }).locator("img")).toHaveCSS("opacity", "1");
  });
}
