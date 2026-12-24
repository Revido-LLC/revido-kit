import { expect, test } from "@playwright/test";

// A drawer that is open on load makes the page behind it inert while the progress bar's Suspense boundary still has to
// hydrate. That must not give a hydration mismatch, nor leave a frame in which the page behind can be reached.
for (const theme of ["light", "dark"] as const) for (const [width, query] of [[390, ""], [1280, "&expanded"], [390, "&sheet"]] as const) {
  test(`a full-width drawer open on load hydrates cleanly (${theme}, ${width}px${query})`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(`/hydration.html?theme=${theme}${query}`);
    await expect(page.locator('[role="dialog"]')).toBeVisible();
    await expect.poll(() => page.evaluate(() => window.hydration.framesWithDrawer)).toBeGreaterThan(20);

    const { errors, reachableFrames } = await page.evaluate(() => window.hydration);
    expect(errors).toEqual([]);
    expect(reachableFrames).toBe(0);
    await expect(page.locator("main")).toHaveAttribute("inert", "");
    await expect(page.getByTestId("behind").click({ timeout: 300 })).rejects.toThrow();
  });
}
