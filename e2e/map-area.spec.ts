import { createRequire } from "node:module";
import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * Areas in a real browser, with a stand-in where Google's code would be (no request ever leaves the page). It proves
 * layout, targets, dragging, keyboard use and accessibility; how Google itself handles touch needs Google.
 */
const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const SIZES = [[320, 568], [390, 844], [844, 390], [768, 1024], [1440, 900]] as const;
type Point = { lat: number; lng: number };
type FakeMap = { center: Point; zoom: number; moves: unknown[]; setZoom: (zoom: number) => void };

async function open(page: Page, query = "") {
  await page.goto(`/map-area.html?${query}`);
  await expect(page.getByRole("button", { name: "Zoom in" })).toHaveCount(2);
}
const editor = (page: Page) => page.locator('[data-slot="map-area-editor"]');
const view = (page: Page) => editor(page).locator('[data-slot="map-view"]');
const button = (page: Page, name: string) => editor(page).getByRole("button", { name, exact: true });
const corner = (page: Page, index: number, total = 4) => button(page, `Corner ${index} of ${total}`);
const corners = (page: Page) => editor(page).getByRole("button", { name: /^Corner \d+ of/ });
const middles = (page: Page) => editor(page).getByRole("button", { name: /^Add a corner between/ });
const points = async (page: Page) => JSON.parse(await page.locator('[data-test="points"]').innerText()) as Point[];
const changes = async (page: Page) => Number(await page.locator('[data-test="changes"]').innerText());
const camera = (page: Page) => page.evaluate(() => {
  const { center, zoom, moves } = (window as unknown as { fakeMaps: () => FakeMap[] }).fakeMaps()[0]!;
  return { center, zoom, moves: moves.length };
});
const center = async (target: Locator) => {
  const { x, y, width, height } = (await target.boundingBox())!;
  return { x: x + width / 2, y: y + height / 2 };
};
const focused = (page: Page) => page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.textContent?.trim() ?? null);
/** The size of the map and the bar, wherever the page has scrolled to. */
const layout = (page: Page) => page.evaluate(() => ['[data-slot="map-view"]', '[data-slot="map-area-editor-actions"]'].map((part) => {
  const { x, y, width, height } = document.querySelector(`[data-slot="map-area-editor"] ${part}`)!.getBoundingClientRect();
  return { x, y: y + scrollY, width, height };
}));

test.describe("touch", () => {
  test.use({ hasTouch: true });

  for (const [width, height] of SIZES) {
    test(`${width} by ${height}: draws with taps, nothing scrolls sideways and the map keeps its size`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      const status = editor(page).getByRole("status");
      await expect(status).toHaveText("Tap the map to add the first corner.");
      await view(page).scrollIntoViewIfNeeded();
      const empty = await layout(page), still = await camera(page);
      const box = (await view(page).boundingBox())!;
      const middle = { x: box.x + box.width / 2 - 24, y: box.y + box.height / 2 };
      const half = Math.min(90, box.height / 2 - 30);
      for (const [index, [x, y]] of ([[-1, -1], [1, -1], [1, 1]] as const).entries()) {
        await page.touchscreen.tap(middle.x + x * half, middle.y + y * half);
        await expect(corners(page)).toHaveCount(index + 1);
        expect(await layout(page)).toEqual(empty);
      }
      // The corner stands exactly under the finger.
      const third = await center(corner(page, 3, 3));
      expect(Math.abs(third.x - middle.x - half) + Math.abs(third.y - middle.y - half)).toBeLessThan(1);
      await page.touchscreen.tap(middle.x - half, middle.y + half);
      await expect(corners(page)).toHaveCount(4);
      // Into the side from 3 to 1, not after the last corner of a crossing line.
      const fourth = await center(corner(page, 4));
      expect(Math.round(fourth.x)).toBe(Math.round(middle.x - half));
      await expect(status).toHaveText("Drag a corner to move it, or tap the map to add one.");

      await page.touchscreen.tap(third.x, third.y);
      await expect(corner(page, 3)).toHaveAttribute("aria-pressed", "true");
      await expect(button(page, "Remove corner")).toBeVisible();
      expect(await layout(page)).toEqual(empty);
      expect(await camera(page)).toEqual(still);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);

      const small = await editor(page).getByRole("button").evaluateAll((all) => all.map((element) => {
        const { width, height } = element.getBoundingClientRect();
        return { name: element.getAttribute("aria-label") ?? element.textContent, width, height };
      }).filter(({ width, height }) => width < 48 || height < 48));
      expect(small).toEqual([]);
      // The bar stays below the map, inside the frame its parent gave.
      const frame = (await editor(page).boundingBox())!, bar = (await editor(page).locator('[data-slot="map-area-editor-actions"]').boundingBox())!;
      const map = (await view(page).boundingBox())!;
      expect(bar.y).toBeGreaterThanOrEqual(map.y + map.height);
      expect(bar.y + bar.height).toBeLessThanOrEqual(frame.y + frame.height + 0.5);

      await button(page, "Remove corner").tap();
      await expect(corners(page)).toHaveCount(3);
      await button(page, "Clear").tap();
      await expect(corners(page)).toHaveCount(0);
      await button(page, "Undo").tap();
      await expect(corners(page)).toHaveCount(3);
      expect(await layout(page)).toEqual(empty);
    });
  }

  test("a tap near the edge of the touch area still hits the small middle handle", async ({ page }) => {
    await open(page, "drawn");
    const at = await center(middles(page).first());
    await page.touchscreen.tap(at.x + 21, at.y - 21);
    await expect(corners(page)).toHaveCount(5);
    await expect(corner(page, 2, 5)).toHaveAttribute("aria-pressed", "true");
  });

  test("the middle handles go before targets overlap", async ({ page }) => {
    await open(page, "drawn");
    for (let step = 0; step < 6; step += 1) {
      const boxes = await editor(page).locator('[data-slot="map-area-handle"]').evaluateAll((all) => all.map((element) => {
        const { x, y } = element.getBoundingClientRect();
        return { x, y, isMiddle: element.querySelector('[data-kind="middle"]') !== null };
      }));
      const overlaps = boxes.filter((one) => one.isMiddle && boxes.some((other) => other !== one && Math.abs(one.x - other.x) < 47.5 && Math.abs(one.y - other.y) < 47.5));
      expect(overlaps).toEqual([]);
      await editor(page).getByRole("button", { name: "Zoom out" }).tap();
    }
    await expect(middles(page)).toHaveCount(0);
    await expect(corners(page)).toHaveCount(4);
  });
});

test.describe("dragging", () => {
  test("the shape follows a corner live, and the change is given once", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await open(page, "drawn");
    const still = await camera(page), before = await points(page), from = await center(corner(page, 3));
    // The stand-in puts every new shape in front of the others in the page; the edited one is made last.
    const outline = editor(page).locator("polygon").first();
    const drawn = await outline.getAttribute("points");
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x + 30, from.y + 20, { steps: 4 });
    expect(await outline.getAttribute("points")).not.toBe(drawn);
    expect(await points(page)).toEqual(before);
    await page.mouse.move(from.x + 40, from.y + 30);
    await page.mouse.up();
    await expect.poll(() => changes(page)).toBe(1);
    const after = await points(page), to = await center(corner(page, 3));
    expect(after.filter((point, index) => JSON.stringify(point) !== JSON.stringify(before[index]))).toHaveLength(1);
    expect([Math.round(to.x - from.x), Math.round(to.y - from.y)]).toEqual([40, 30]);
    for (const { lat, lng } of after) for (const value of [lat, lng]) expect(Math.round(value * 1e6) / 1e6).toBe(value);
    expect(await camera(page)).toEqual(still);
    await button(page, "Undo").click();
    expect(await points(page)).toEqual(before);
  });

  test("a middle handle can be dragged out into a new corner", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await open(page, "drawn");
    const from = await center(button(page, "Add a corner between corners 2 and 3"));
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x + 50, from.y, { steps: 5 });
    await page.mouse.up();
    await expect(corners(page)).toHaveCount(5);
    expect(await changes(page)).toBe(1);
    expect(Math.round((await center(corner(page, 3, 5))).x - from.x)).toBe(50);
  });

  test("a crossing outline is named", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await open(page, "drawn");
    // Corner 1 through the opposite side, from 2 to 3.
    const from = await center(corner(page, 1)), to = await center(button(page, "Add a corner between corners 2 and 3"));
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x + 60, to.y, { steps: 5 });
    await expect(editor(page).getByRole("status")).toHaveText("The outline crosses itself");
    await page.mouse.up();
    await expect(editor(page).getByRole("status")).toHaveText("The outline crosses itself");
  });
});

test.describe("keyboard", () => {
  test("draws, moves, adds, removes and undoes without a pointer", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await button(page, "Start with a square").focus();
    await page.keyboard.press("Enter");
    await expect(corner(page, 1)).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(button(page, "Add a corner between corners 1 and 2")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(corner(page, 2, 5)).toBeFocused();

    const still = await camera(page), scroll = await page.evaluate(() => scrollY), from = await center(corner(page, 2, 5));
    for (const key of ["ArrowUp", "Shift+ArrowUp", "ArrowRight"]) await page.keyboard.press(key);
    const to = await center(corner(page, 2, 5));
    expect([Math.round(to.x - from.x), Math.round(to.y - from.y)]).toEqual([10, -60]);
    expect(await camera(page)).toEqual(still);
    expect(await page.evaluate(() => scrollY)).toBe(scroll);

    await page.keyboard.press("Escape");
    await expect(corner(page, 2, 5)).toHaveAttribute("aria-pressed", "false");
    await page.keyboard.press("Space");
    await expect(corner(page, 2, 5)).toHaveAttribute("aria-pressed", "true");
    for (let left = 4; left > 0; left -= 1) {
      await page.keyboard.press("Delete");
      await expect(corners(page)).toHaveCount(left);
      expect(await focused(page)).toMatch(new RegExp(`^Corner \\d of ${left}$`));
    }
    await page.keyboard.press("Backspace");
    await expect(corners(page)).toHaveCount(0);
    await expect(button(page, "Undo")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(corners(page)).toHaveCount(1);
  });

  test("Tab goes around the outline once and then leaves, also after an insert", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await open(page, "drawn");
    await middles(page).first().click();
    await expect(corners(page)).toHaveCount(5);
    await corner(page, 1, 5).focus();
    const visited: (string | null)[] = [];
    for (let step = 0; step < 14; step += 1) {
      visited.push(await focused(page));
      if (visited.at(-1) === "Zoom in") break;
      await page.keyboard.press("Tab");
    }
    expect(visited.at(-1)).toBe("Zoom in");
    expect(visited.filter((name) => name?.startsWith("Corner"))).toEqual([1, 2, 3, 4, 5].map((index) => `Corner ${index} of 5`));
    expect(new Set(visited).size).toBe(visited.length);
    await page.keyboard.press("Shift+Tab");
    expect(await focused(page)).toMatch(/corner/i);
  });

  test("removing with the button keeps the focus in the editor", async ({ page }) => {
    await open(page, "drawn");
    await corner(page, 4).focus();
    await page.keyboard.press("Enter");
    await button(page, "Remove corner").focus();
    await page.keyboard.press("Enter");
    await expect(corner(page, 3, 3)).toBeFocused();
  });

  test("arrows keep their direction on the screen in right-to-left text", async ({ page }) => {
    await open(page, "drawn&dir=rtl");
    const before = await center(corner(page, 1));
    await corner(page, 1).focus();
    await page.keyboard.press("ArrowLeft");
    await expect.poll(async () => Math.round((await center(corner(page, 1))).x - before.x)).toBe(-10);
  });

  test("an area with a hidden name shows it while it has the focus", async ({ page }) => {
    await open(page, "drawn&quiet");
    const south = page.locator('[data-test="view"]').getByRole("button", { name: /^South/ }), name = south.locator('[data-slot="map-area-label"]');
    await expect(name).toHaveCSS("opacity", "0");
    await page.locator('[data-test="view"]').getByRole("button", { name: "North" }).focus();
    await page.keyboard.press("Tab");
    await expect(south).toBeFocused();
    await expect(name).toHaveCSS("opacity", "1");
    await page.keyboard.press("Space");
    await expect(page.locator('[data-test="selected"]')).toHaveText("south");
  });
});

test("an area is pressed on its shape as well as on its name", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await open(page);
  const map = page.locator('[data-test="view"]');
  await map.scrollIntoViewIfNeeded();
  await map.getByRole("button", { name: "North" }).click();
  await expect(page.locator('[data-test="selected"]')).toHaveText("north");
  const name = await center(map.getByRole("button", { name: /^South/ }));
  await page.mouse.click(name.x, name.y + 40);
  await expect(page.locator('[data-test="selected"]')).toHaveText("south");
});

test("the states without a map keep the size of the editor", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await open(page, "drawn");
  const ready = await layout(page);
  await page.goto("/map-area.html?drawn&state=missing-key");
  await expect(page.getByText("The map isn't set up yet")).toHaveCount(2);
  expect(await layout(page)).toEqual(ready);
  await expect(button(page, "Undo")).toBeDisabled();
});

for (const theme of ["light", "dark"]) {
  test(`the focus ring shows on handles and names in ${theme}`, async ({ page }) => {
    await open(page, `drawn&theme=${theme}`);
    const ring = (target: Locator) => target.evaluate((element) => getComputedStyle(element).boxShadow);
    await corner(page, 1).focus();
    await page.keyboard.press("Tab");
    await expect(middles(page).first()).toBeFocused();
    expect(await ring(middles(page).first().locator('[data-slot="map-area-handle-dot"]'))).not.toBe("none");
    const north = page.locator('[data-test="view"]').getByRole("button", { name: "North" });
    await north.focus();
    await page.keyboard.press("Enter");
    expect(await ring(north.locator('[data-slot="map-area-label"]'))).not.toBe("none");
  });
}

test("forced colours keep the focus and the chosen corner visible", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await open(page, "drawn");
  await corner(page, 1).focus();
  await page.keyboard.press("Enter");
  const dot = (index: number) => corner(page, index).locator('[data-slot="map-area-handle-dot"]');
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(dot(1)).toHaveCSS("outline-style", "solid");
  await expect(dot(2)).toHaveCSS("outline-style", "none");
  expect((await dot(1).boundingBox())!.width).toBeGreaterThan((await dot(2).boundingBox())!.width);
  await button(page, "Clear").focus();
  await expect(button(page, "Clear")).toHaveCSS("outline-style", "solid");
});

for (const [look, query] of [["light", ""], ["dark", "&theme=dark"], ["right-to-left", "&dir=rtl"]] as const) {
  test(`axe finds nothing in ${look}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const check = async (name: string) => {
      await page.addScriptTag({ path: axePath });
      const found = await page.evaluate(async () => {
        const { violations } = await (window as unknown as { axe: { run: () => Promise<{ violations: { id: string; nodes: { html: string; failureSummary?: string }[] }[] }> } }).axe.run();
        return violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(({ html, failureSummary }) => `${html} ${failureSummary}`) }));
      });
      expect.soft(found, name).toEqual([]);
    };
    await open(page, query);
    await check("empty");
    await open(page, `drawn${query}`);
    await corner(page, 2).focus();
    await page.keyboard.press("Enter");
    await check("a corner chosen");
    await open(page, `drawn&disabled${query}`);
    await check("disabled");
  });
}
