import { test, expect } from "@playwright/test";

/**
 * Class-string tests can't see a utility Tailwind dropped or padding applied twice; the
 * browser can. These are the sizes the Kit promises, measured in a real render.
 */
const CONTROL = { sm: 28, md: 32, lg: 40 } as const;

for (const theme of ["light", "dark"] as const) {
  test(`controls and rail items render at the Kit's sizes (${theme})`, async ({ page }) => {
    await page.goto(`/?geometry&theme=${theme}`);
    const box = async (sel: string) => (await page.locator(sel).first().boundingBox())!;
    for (const [size, px] of Object.entries(CONTROL)) {
      expect((await box(`[data-geometry="button-${size}"]`)).height, `Button ${size}`).toBe(px);
      expect((await box(`[data-geometry="input-${size}"]`)).height, `Input ${size}`).toBe(px);
      const icon = await box(`[data-geometry="button-${size === "md" ? "icon" : `icon-${size}`}"]`);
      expect([icon.width, icon.height], `icon Button ${size}`).toEqual([px, px]);
    }
    // The launcher is a large control from its content alone, its mark inset evenly.
    const launcher = await box('[data-geometry="launcher"]');
    const mark = await box('[data-geometry="launcher"] [data-slot="launcher-button-leading"]');
    expect(launcher.height).toBe(CONTROL.lg);
    expect(Math.round(mark.y - launcher.y)).toBe(Math.round(mark.x - launcher.x) - 0);
    expect(Math.round(launcher.y + launcher.height - (mark.y + mark.height))).toBe(Math.round(mark.y - launcher.y));
    // Floating, it must stay opaque in every state: hover tints layer over the fill, never replace it.
    await page.locator('[data-geometry="launcher"]').hover();
    const fill = await page.locator('[data-geometry="launcher"]').evaluate((el) => {
      // Paint the computed fill to a canvas and read the pixel: works for any colour syntax.
      const ctx = document.createElement("canvas").getContext("2d")!;
      ctx.fillStyle = getComputedStyle(el).backgroundColor;
      ctx.fillRect(0, 0, 1, 1);
      return { alpha: ctx.getImageData(0, 0, 1, 1).data[3] / 255, image: getComputedStyle(el).backgroundImage };
    });
    expect(fill.alpha, "launcher fill opacity on hover").toBe(1);
    expect(fill.image).toContain("gradient");
    // In the 48px rail an item is a square control, centred in the rail.
    const rail = await box('[data-slot="sidebar-panel"]');
    const item = await box('[data-slot="sidebar-item"]');
    expect(rail.width).toBe(48);
    expect([item.width, item.height]).toEqual([CONTROL.md, CONTROL.md]);
    expect(Math.round(item.x - rail.x)).toBe(Math.round(rail.x + rail.width - (item.x + item.width)));
  });
}
