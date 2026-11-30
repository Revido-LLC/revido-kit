import { test, expect, type Page } from "@playwright/test";

/**
 * Centring is a layout fact. A class string cannot prove the icon sits in the middle of its box (the app's search button
 * was `w-9` with 12px padding and `justify-start`: 38px of padding in a 36px box), so this measures the real render.
 */
const load = (page: Page, extra = "") => page.goto(`/searchtrigger.html?x=1${extra}`);
const icon = (page: Page, testid: string) => page.getByTestId(testid).locator("svg").first();

async function centreOffset(page: Page, testid: string) {
  const button = (await page.getByTestId(testid).boundingBox())!;
  const svg = (await icon(page, testid).boundingBox())!;
  return { dx: Math.abs(svg.x + svg.width / 2 - (button.x + button.width / 2)), dy: Math.abs(svg.y + svg.height / 2 - (button.y + button.height / 2)), button };
}

for (const rtl of [false, true]) {
  test(`collapsed, the icon is centred in a square icon-sm box (${rtl ? "rtl" : "ltr"})`, async ({ page }) => {
    await load(page, rtl ? "&rtl" : "");
    const { dx, dy, button } = await centreOffset(page, "trigger-240");
    expect(dx, "icon centre vs button centre, horizontally").toBeLessThanOrEqual(0.5);
    expect(dy).toBeLessThanOrEqual(0.5);
    expect(button.width).toBe(button.height);
    expect(button.height, "same box as Button size=icon-sm (28px)").toBe(28);
    await expect(page.getByTestId("trigger-240").locator('[data-slot="search-trigger-label"]')).toBeHidden();
    await expect(page.getByTestId("trigger-240").locator('[data-slot="search-trigger-shortcut"]')).toBeHidden();
  });
}

test("the trigger expands with its container, not the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 1300, height: 800 });
  await load(page);
  // expandFrom="md" is 28rem (448px): the 240px and 400px frames stay collapsed, 700 and 1000 expand, in one viewport.
  expect((await page.getByTestId("trigger-400").boundingBox())!.width).toBe(28);
  for (const width of [700, 1000]) {
    const box = (await page.getByTestId(`trigger-${width}`).boundingBox())!;
    expect(box.width, `expanded at ${width}`).toBe(256);
    await expect(page.getByTestId(`trigger-${width}`).locator('[data-slot="search-trigger-label"]')).toBeVisible();
    await expect(page.getByTestId(`trigger-${width}`).locator('[data-slot="search-trigger-shortcut"]')).toBeVisible();
  }
  // Expanded, the icon leads at the inline start (not centred), with 12px of padding.
  const button = (await page.getByTestId("trigger-700").boundingBox())!;
  const svg = (await icon(page, "trigger-700").boundingBox())!;
  expect(svg.x - button.x).toBeLessThan(20);
  expect(svg.x - button.x).toBeGreaterThan(8);
});

test("a text-size Button forced to w-9 with justify-start still centres its icon", async ({ page }) => {
  await load(page);
  const { dx, dy, button } = await centreOffset(page, "forced");
  expect(dx).toBeLessThanOrEqual(0.5);
  expect(dy).toBeLessThanOrEqual(0.5);
  expect(button.width, "the forced width is kept").toBe(36);
});

test.describe("touch", () => {
  test.use({ hasTouch: true, viewport: { width: 400, height: 800 } });
  test("the collapsed trigger has a 44px hit area", async ({ page }) => {
    await load(page);
    const hit = await page.getByTestId("trigger-240").evaluate((el) => {
      const r = el.getBoundingClientRect();
      const owns = (x: number, y: number) => { const at = document.elementFromPoint(x, y); return at === el || el.contains(at); };
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      return { above: owns(cx, cy - 20), below: owns(cx, cy + 20) };
    });
    expect(hit.above && hit.below).toBe(true);
  });
});
