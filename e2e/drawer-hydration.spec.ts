import { expect, test } from "@playwright/test";

for (const drawer of ["record", "sheet"]) for (const theme of ["light", "dark"]) for (const width of [390, 1280]) {
  test(`${drawer} drawer open on page load hydrates cleanly and shuts off the page, ${theme} ${width}px`, async ({ page }, info) => {
    const messages: string[] = [];
    page.on("console", (message) => { if (["error", "warning"].includes(message.type())) messages.push(message.text().split("\n")[0]!); });
    page.on("pageerror", (error) => messages.push(error.message));
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`/drawer-hydration.html?drawer=${drawer}&theme=${theme}`);
    await expect(page.getByRole("dialog", { name: "Record" })).toBeVisible();
    // The progress bar's boundary has hydrated, and the probe has run for a while.
    await expect(page.locator("body > .z-toast")).toHaveCount(1);
    await expect.poll(() => page.evaluate(() => window.frames)).toBeGreaterThan(20);
    if (process.env.KIT_SHOTS) await page.screenshot({ path: `${process.env.KIT_SHOTS}/${info.title.replace(/\W+/g, "-")}.png` });
    expect(messages).toEqual([]);
    expect(await page.evaluate(() => window.reached)).toEqual([]);
    await expect(page.locator("main")).toHaveAttribute("inert");
  });
}
