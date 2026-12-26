import { expect, test, type Page } from "./test";

// The frame is a theme value: the markup is the same, so these look at where the browser puts and paints things.

const SHEET = '[data-slot="app-frame-content"]';
const box = async (page: Page, selector: string) => (await page.locator(selector).boundingBox())!;
const css = (page: Page, selector: string, property: string) => page.locator(selector).first().evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);
/** The color on screen at a point. */
async function paintedAt(page: Page, x: number, y: number) {
  const shot = (await page.screenshot({ clip: { x, y, width: 1, height: 1 }, scale: "css" })).toString("base64");
  return page.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement("canvas").getContext("2d")!;
    canvas.drawImage(image, 0, 0);
    return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3);
  }, shot);
}
/** What is on top at a point. */
const slotAt = (page: Page, x: number, y: number) => page.evaluate(([left, top]) => document.elementFromPoint(left!, top!)?.closest("[data-slot]")?.getAttribute("data-slot"), [x, y]);

test("fills everything beside the sidebar by default", async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 700 });
  await page.goto("/app-frame.html");
  expect(await box(page, SHEET)).toEqual({ x: 220, y: 0, width: 980, height: 700 });
  expect(await css(page, SHEET, "border-top-left-radius")).toBe("0px");
});

for (const [query, x] of [["?sheet", 220], ["?sheet&rtl", 8]] as const) {
  test(`insets the sheet on every side but the sidebar's (${query})`, async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 700 });
    await page.goto(`/app-frame.html${query}`);
    expect(await box(page, SHEET)).toEqual({ x, y: 8, width: 972, height: 684 });
    expect(await css(page, SHEET, "border-top-left-radius")).toBe("16px");
    // Both corners cut off what the page puts there, such as a colored header.
    await page.locator('[data-testid="bar"]').evaluate((bar) => { bar.style.backgroundColor = "rgb(255, 0, 0)"; });
    expect(await paintedAt(page, x + 486, 12)).toEqual([255, 0, 0]);
    for (const corner of [x + 1, x + 970]) {
      const [red, green] = await paintedAt(page, corner, 9);
      expect(red! - green!).toBeLessThan(30);
    }
    // The first row of the sidebar starts level with the sheet.
    expect((await box(page, '[data-slot="sidebar-header"]')).y).toBe(8);
  });
}

test("is edge to edge on a phone, whatever the theme", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto("/app-frame.html?sheet");
  expect(await box(page, SHEET)).toEqual({ x: 0, y: 0, width: 390, height: 700 });
  expect(await css(page, SHEET, "border-top-left-radius")).toBe("0px");
  expect(await css(page, SHEET, "box-shadow")).toMatch(/^(none|(rgba\(0, 0, 0, 0\) 0px 0px 0px 0px(, )?)+)$/);
});

test("scrolls inside the sheet with its sticky header, and lets a menu leave it", async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 700 });
  await page.goto("/app-frame.html?sheet");
  await page.mouse.move(700, 400);
  await page.mouse.wheel(0, 600);
  await expect.poll(() => page.locator(SHEET).evaluate((element) => element.scrollTop)).toBeGreaterThan(300);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  expect((await box(page, '[data-testid="bar"]')).y).toBe(8);

  await page.getByRole("button", { name: "More" }).click();
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  expect(await menu.evaluate((element, sheet) => document.querySelector(sheet)!.contains(element), SHEET)).toBe(false);
});

test("a peeking sidebar covers the sheet at full height", async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 700 });
  await page.goto("/app-frame.html?sheet&rail");
  expect((await box(page, SHEET)).x).toBe(48);
  await page.getByRole("button", { name: "Setup" }).click();
  await expect.poll(async () => (await box(page, '[data-slot="sidebar-panel"]')).width).toBe(220);
  expect(await box(page, '[data-slot="sidebar-panel"]')).toEqual({ x: 0, y: 0, width: 220, height: 700 });
  expect(await slotAt(page, 200, 600)).toBe("sidebar-content");
  // The sheet does not move under it.
  expect((await box(page, SHEET)).x).toBe(48);
});

for (const query of ["?sheet", "?sheet&dark"]) {
  test(`primary buttons keep their focus ring beside the depth of the theme (${query})`, async ({ page }) => {
    await page.goto(`/app-frame.html${query}`);
    expect(await css(page, 'button:text-is("Save")', "box-shadow")).toMatch(/0px 1px 0px 0px inset/);
    await page.getByRole("button", { name: "Save" }).focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect.poll(() => css(page, 'button:text-is("Save")', "box-shadow")).toMatch(/0px 0px 0px 4px/);
  });
}
