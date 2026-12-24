import { expect, test } from "@playwright/test";

for (const theme of ["light", "dark"] as const) for (const width of [320, 390, 1280]) {
  test(`the action never squeezes or clips the step (${theme}, ${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`/setup-checklist.html?theme=${theme}`);
    const rows = page.locator('[data-slot="setup-checklist-step"]');
    await expect(rows).toHaveCount(8);
    const steps = await rows.evaluateAll((items) => items.map((row) => {
      const [text, action] = Array.from(row.children).map((child) => child.getBoundingClientRect());
      const inner = row.getBoundingClientRect();
      const clipped = [row, ...row.querySelectorAll("*")].filter((element) => element.getBoundingClientRect().right > inner.right + 0.5 || (!element.closest("svg") && element.scrollWidth > element.clientWidth + 1 && getComputedStyle(element).display !== "inline")).length;
      return { done: row.getAttribute("data-done"), share: text!.width / inner.width, under: action!.top >= text!.bottom, beside: action!.left >= text!.right, clipped };
    }));
    for (const step of steps) {
      expect(step.clipped).toBe(0);
      if (step.done === "true" || width === 1280) expect(step.beside).toBe(true);
      else { expect(step.under).toBe(true); expect(step.share).toBeCloseTo(1, 2); }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}
