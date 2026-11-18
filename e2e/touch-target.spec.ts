import { test, expect, type Page } from "@playwright/test";

/**
 * Touch targets can only be proven in a real render: a dropped Tailwind class changes nothing
 * in the markup. On a coarse pointer every Button size must be hittable 20px from its centre
 * (a 44px hit area), while its visual box stays exactly what the Kit promises.
 */
const VISUAL = { xs: 24, sm: 28, md: 32, lg: 40, "icon-xs": 24, "icon-sm": 28, icon: 32, "icon-lg": 40 } as const;

type Hit = { height: number; width: number; hits: Record<string, boolean>; coarse: boolean };
async function measure(page: Page, name: string): Promise<Hit> {
  return page.locator(`[data-touch="${name}"]`).evaluate((el) => {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const at = (x: number, y: number) => document.elementFromPoint(x, y) === el || el.contains(document.elementFromPoint(x, y));
    return {
      height: r.height,
      width: r.width,
      coarse: matchMedia("(pointer: coarse)").matches,
      // 20px from the centre is outside every visual size (max half-height 18) and inside 44px (half 22).
      hits: { above: at(cx, cy - 20), below: at(cx, cy + 20), start: at(cx - 20, cy), end: at(cx + 20, cy) },
    };
  });
}

test.describe("coarse pointer", () => {
  test.use({ hasTouch: true, isMobile: true });

  for (const size of Object.keys(VISUAL) as (keyof typeof VISUAL)[]) {
    test(`Button ${size} has a 44px hit area and an unchanged visual size`, async ({ page }) => {
      await page.goto("/?touch");
      await page.locator(`[data-touch="${size}"]`).evaluate((el) => el.scrollIntoView({ block: "center" }));
      const m = await measure(page, size);
      expect(m.coarse, "browser emulates a coarse pointer").toBe(true);
      expect(m.height, `${size} visual height`).toBe(VISUAL[size]);
      // Only vertical misses matter for text buttons wider than 40px; icon buttons also need the horizontal reach.
      expect(m.hits.above, `${size}: 20px above centre`).toBe(true);
      expect(m.hits.below, `${size}: 20px below centre`).toBe(true);
      if (size.startsWith("icon")) {
        expect(m.hits.start, `${size}: 20px before centre`).toBe(true);
        expect(m.hits.end, `${size}: 20px after centre`).toBe(true);
      }
    });
  }

  test("a caller's placement class still wins, and the hit area follows the placed button", async ({ page }) => {
    await page.goto("/?touch");
    const placed = page.locator('[data-touch="placed"]');
    expect(await placed.evaluate((el) => getComputedStyle(el).position)).toBe("absolute");
    const m = await measure(page, "placed");
    expect(m.height).toBe(VISUAL.sm);
    expect(m.hits.above && m.hits.below).toBe(true);
  });

  test("the hit area does not move layout", async ({ page }) => {
    await page.goto("/?touch");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
});

test.describe("fine pointer", () => {
  for (const size of ["sm", "icon-sm"] as const) {
    test(`Button ${size} is not expanded`, async ({ page }) => {
      await page.goto("/?touch");
      const m = await measure(page, size);
      expect(m.coarse, "browser reports a fine pointer").toBe(false);
      expect(m.height).toBe(VISUAL[size]);
      expect(m.hits.above, `${size}: 20px above centre`).toBe(false);
      expect(m.hits.below, `${size}: 20px below centre`).toBe(false);
    });
  }
});
