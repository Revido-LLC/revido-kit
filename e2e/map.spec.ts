import { createRequire } from "node:module";
import { expect, test, type Page } from "@playwright/test";

/**
 * The map, the pin picker and the list-and-map layout in a real browser, with a stand-in where Google's code would be (no request ever leaves
 * the page). It proves layout, targets, keyboard use and accessibility; roads and touch gestures need Google itself.
 */
const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const SIZES = [[320, 568], [568, 320], [390, 844], [844, 390], [768, 1024], [1024, 768], [1024, 1366], [1440, 900], [1440, 2560]] as const;
const STATES = ["ready", "loading", "missing-key", "refused-key", "failed", "offline"] as const;
type State = (typeof STATES)[number];
type FakeMap = { center: { lat: number; lng: number }; zoom: number; moves: unknown[] };

async function open(page: Page, state: State = "ready", query = "") {
  await page.unroute("**/maps.googleapis.com/**");
  await page.route("**/maps.googleapis.com/**", (route) => state === "failed" ? route.abort() : undefined);
  const start = state === "refused-key" ? "ready" : state === "failed" || state === "offline" ? "loading" : state;
  await page.goto(`/map.html?state=${start}${query}`);
  if (state === "refused-key") {
    await expect(page.locator('[data-slot="map-view"][data-status="ready"]')).toHaveCount(2);
    await page.evaluate(() => (window as unknown as { gm_authFailure: () => void }).gm_authFailure());
  }
  if (state === "offline") {
    await expect(page.locator('[data-slot="map-view"]')).toHaveCount(2);
    await page.evaluate(() => {
      Object.defineProperty(navigator, "onLine", { configurable: true, value: false });
      window.dispatchEvent(new Event("offline"));
    });
  }
  await expect(page.locator(`[data-slot="map-view"][data-status="${state}"]`)).toHaveCount(2);
  if (state === "ready") await expect(page.getByRole("button", { name: "Zoom in" })).toHaveCount(2);
}
const picker = (page: Page) => page.locator('[data-slot="map-pin-picker"]');
const pin = (page: Page) => picker(page).getByRole("button", { name: "Entrance" });
const point = async (page: Page) => JSON.parse(await page.locator('[data-test="point"]').innerText()) as { lat: number; lng: number } | null;
const pickerMap = (page: Page) => page.evaluate(() => {
  const { center, zoom, moves } = (window as unknown as { fakeMaps: () => FakeMap[] }).fakeMaps()[1]!;
  return { center, zoom, moves: moves.length };
});
const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const boxes = (page: Page) => page.evaluate(() => ["map", "picker"].flatMap((name) => {
  const holder = document.querySelector(`[data-test="${name}"]`)!;
  return [holder.firstElementChild!, holder.querySelector('[data-slot="map-view"]')!].map((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return { x, y: y + scrollY, width, height };
  });
}));

test.describe("layout", () => {
  test.use({ hasTouch: true });

  for (const [width, height] of SIZES) {
    test(`${width} by ${height}: nothing scrolls sideways, every target is 48 px, trouble keeps the box`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page, "ready", "&placed");
      expect(await sideways(page)).toBe(0);
      const targets = await page.locator('main button, main [data-slot="map-marker"]').evaluateAll((all) => all.map((element) => {
        const { width, height } = element.getBoundingClientRect();
        return { name: element.getAttribute("aria-label") ?? element.textContent, width, height };
      }));
      expect(targets).toHaveLength(12);
      expect(targets.filter(({ width, height }) => width < 48 || height < 48)).toEqual([]);
      const actions = await picker(page).locator('[data-slot="map-pin-picker-actions"]').boundingBox();
      const frame = (await picker(page).boundingBox())!;
      expect(actions!.y + actions!.height).toBeLessThanOrEqual(frame.y + frame.height + 0.5);

      // A map taller than its frame would lose Google's logo and terms at the bottom.
      const cut = await page.locator('[data-slot="map-view"]').evaluateAll((all) => all.map((view) => view.firstElementChild!.getBoundingClientRect().height - view.getBoundingClientRect().height));
      expect(cut).toEqual([0, 0]);

      const ready = await boxes(page);
      for (const state of STATES.slice(1)) {
        await open(page, state, "&placed");
        expect(await boxes(page), state).toEqual(ready);
        expect(await sideways(page), state).toBe(0);
      }
    });
  }

  test("a change of the line below the map never resizes the map", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await open(page, "ready", "&lost");
    const empty = await boxes(page);
    await picker(page).getByRole("button", { name: "Use my location" }).click();
    await expect(page.getByRole("alert")).toBeVisible();
    expect(await boxes(page)).toEqual(empty);
    await picker(page).getByRole("button", { name: "Use the center of the map" }).click();
    await expect(pin(page)).toBeVisible();
    expect(await boxes(page)).toEqual(empty);
  });

  test("a tap puts the tip of the pin under the finger, also on the crosshair", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    const view = picker(page).locator('[data-slot="map-view"]');
    await view.scrollIntoViewIfNeeded();
    const box = (await view.boundingBox())!;
    const before = await pickerMap(page);
    for (const [x, y] of [[box.width / 2, box.height / 2], [90, 200]] as const) {
      await page.touchscreen.tap(box.x + x, box.y + y);
      await expect.poll(async () => {
        const at = await pin(page).boundingBox();
        return at && { x: Math.round(at.x + at.width / 2 - box.x), y: Math.round(at.y + at.height - box.y) };
      }).toEqual({ x: Math.round(x), y: Math.round(y) });
    }
    expect(await pickerMap(page)).toEqual(before);
  });
});

test("the number is painted on top of the pin", async ({ page }) => {
  await open(page);
  const top = await page.getByRole("button", { name: "2. Flower" }).evaluate((marker) => {
    const { x, y, width, height } = [...marker.querySelectorAll("span")].find((span) => span.textContent === "2" && !span.querySelector("svg"))!.getBoundingClientRect();
    return document.elementFromPoint(x + width / 2, y + height / 2)!.textContent;
  });
  expect(top).toBe("2");
});

// A chosen pin with its name is about 86 px high, and grows with the reader's text size.
for (const [size, scale] of [["normal", 1], ["200%", 2]] as const) test(`the name of a chosen marker stays inside the fitted map at ${size} text`, async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, "ready", scale === 1 ? "" : "&large");
  const map = (await page.locator('[data-test="map"]').boundingBox())!;
  const name = (await page.getByRole("button", { name: "1. Bakery" }).getByText("Bakery", { exact: true }).boundingBox())!;
  expect(name.y).toBeGreaterThanOrEqual(map.y);
});

test("200% text on a small phone still zooms in as far as normal text does", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const zoom = () => page.evaluate(() => (window as unknown as { fakeMaps: () => FakeMap[] }).fakeMaps()[0]!.zoom);
  await open(page);
  const normal = await zoom();
  await open(page, "ready", "&large");
  expect(await zoom()).toBe(normal);
});

test("the retry button is a 48 px target", async ({ page }) => {
  await open(page, "failed");
  const sizes = await page.getByRole("button", { name: "Retry" }).evaluateAll((all) => all.map((button) => button.getBoundingClientRect().height));
  expect(sizes).toHaveLength(2);
  expect(Math.min(...sizes)).toBeGreaterThanOrEqual(48);
});

test("200% text on a small phone: nothing scrolls sideways or leaves the picker", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  for (const state of STATES) {
    await open(page, state, "&placed&large");
    expect(await sideways(page), state).toBe(0);
    const actions = (await picker(page).locator('[data-slot="map-pin-picker-actions"]').boundingBox())!, frame = (await picker(page).boundingBox())!;
    expect(actions.y + actions.height, state).toBeLessThanOrEqual(frame.y + frame.height + 0.5);
    const wide = await picker(page).getByRole("button").evaluateAll((all) => all.filter((button) => button.scrollWidth > button.clientWidth + 1).map((button) => button.textContent));
    expect(wide, state).toEqual([]);
  }
});

test("forced colours keep the number readable on the pin and the focus visible", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await open(page);
  const marker = page.getByRole("button", { name: "2. Flower" });
  const look = await marker.locator('[data-slot="map-marker-pin"]').evaluate((element) => ({ pin: getComputedStyle(element.querySelector("svg")!).color, number: getComputedStyle(element.querySelector("svg + span")!).color }));
  const colours = await page.evaluate(({ pin, number }) => [pin, number].map((colour) => {
    const context = document.createElement("canvas").getContext("2d")!;
    context.fillStyle = colour;
    context.fillRect(0, 0, 1, 1);
    const [red, green, blue] = [...context.getImageData(0, 0, 1, 1).data].map((part) => (part / 255) ** 2.2);
    return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue! + 0.05;
  }), look);
  expect(Math.max(...colours) / Math.min(...colours)).toBeGreaterThanOrEqual(4.5);
  await page.keyboard.press("Tab");
  await marker.focus();
  expect(await marker.locator('[data-slot="map-marker-pin"]').evaluate((element) => getComputedStyle(element).boxShadow)).not.toBe("none");
});

test.describe("list and map", () => {
  const side = (page: Page, name: "list" | "map") => page.locator(`[data-slot="map-split-${name}"]`);
  const splitMaps = (page: Page) => page.evaluate(() => (window as unknown as { fakeMaps: () => FakeMap[] }).fakeMaps().map(({ center, zoom }) => ({ center, zoom })));
  const openSplit = (page: Page, query = "") => page.goto(`/map.html?state=ready&page=split${query}`);

  for (const [width, height] of SIZES) test(`${width} by ${height}: fits, with 48 px choices`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openSplit(page);
    await expect(side(page, "list")).toBeVisible();
    expect(await sideways(page)).toBe(0);
    if (width >= 1024) {
      await expect(side(page, "map")).toBeVisible();
      await expect(page.getByRole("radio")).toHaveCount(0);
      return;
    }
    for (const choice of await page.getByRole("radio").all()) expect((await choice.boundingBox())!.height).toBeGreaterThanOrEqual(48);
    expect(await splitMaps(page)).toEqual([]);
    await page.getByRole("radio", { name: "Map" }).click();
    await expect(page.getByRole("button", { name: "Zoom in" })).toBeVisible();
    await expect(side(page, "list")).toBeHidden();
    expect(await sideways(page)).toBe(0);
  });

  test("the map shows the places that changed while it was hidden", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openSplit(page);
    await page.getByRole("radio", { name: "Map" }).click();
    await expect(page.getByRole("button", { name: "Zoom in" })).toBeVisible();
    const before = (await splitMaps(page))[0]!;
    // One press hides the map and changes its places in the same moment.
    await page.getByRole("button", { name: "Other day" }).click();
    await expect(side(page, "map")).toBeHidden();
    await page.getByRole("radio", { name: "Map" }).click();
    await expect.poll(async () => (await splitMaps(page))[0]!.center.lat).toBeCloseTo(before.center.lat - 1, 1);
    const after = await splitMaps(page);
    expect(after).toHaveLength(1);
    expect(after[0]!.zoom).toBe(before.zoom);
  });

  test("a row that opens the map hands the focus to the switch, and to nothing where both sides show", async ({ page }) => {
    for (const [width, name] of [[390, "Map"], [1024, null]] as const) {
      await page.setViewportSize({ width, height: 800 });
      await openSplit(page);
      const row = page.getByRole("button", { name: "Show on map" });
      await row.focus();
      await page.keyboard.press("Enter");
      await expect(name ? page.getByRole("radio", { name }) : row).toBeFocused();
    }
  });

  test("200% text at 320 px keeps both choices inside the page, also right-to-left", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    for (const query of ["&large", "&large&dir=rtl"]) {
      await openSplit(page, query);
      await expect(page.getByRole("radio")).toHaveCount(2);
      expect(await sideways(page)).toBe(0);
      for (const choice of await page.getByRole("radio").all()) {
        const { x, width } = (await choice.boundingBox())!;
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x + width).toBeLessThanOrEqual(320);
        const cut = await choice.evaluate((element) => [...element.querySelectorAll("*")].filter((part) => !part.closest("svg") && part.scrollWidth > part.clientWidth + 1 && getComputedStyle(part).display !== "inline").map((part) => part.textContent));
        expect(cut, query).toEqual([]);
      }
    }
  });
});

test.describe("keyboard", () => {
  test("markers are reached with Tab and chosen with Enter and Space", async ({ page }) => {
    await open(page);
    const stop = (name: string) => page.getByRole("button", { name });
    await expect(stop("1. Bakery")).toHaveAttribute("aria-pressed", "true");
    for (let presses = 0; presses < 10 && !await stop("2. Flower").evaluate((element) => element === document.activeElement); presses++) await page.keyboard.press("Tab");
    await expect(stop("2. Flower")).toBeFocused();
    expect(await stop("2. Flower").locator('[data-slot="map-marker-pin"]').evaluate((element) => getComputedStyle(element).boxShadow)).not.toBe("none");
    await page.keyboard.press("Enter");
    await expect(stop("2. Flower")).toHaveAttribute("aria-pressed", "true");
    await expect(stop("1. Bakery")).toHaveAttribute("aria-pressed", "false");
    await page.keyboard.press("Tab");
    await expect(stop("3. Book store")).toBeFocused();
    await page.keyboard.press("Space");
    await expect(stop("3. Book store")).toHaveAttribute("aria-pressed", "true");
  });

  test("a point is placed, moved and centered without a pointer", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 500 });
    await open(page);
    const center = picker(page).getByRole("button", { name: "Use the center of the map" });
    await center.focus();
    await page.keyboard.press("Enter");
    await expect(pin(page)).toBeVisible();
    await expect(center).toBeFocused();
    for (let presses = 0; presses < 10 && !await pin(page).evaluate((element) => element === document.activeElement); presses++) await page.keyboard.press("Shift+Tab");
    await expect(pin(page)).toBeFocused();

    const still = await pickerMap(page);
    const start = (await pin(page).boundingBox())!;
    const scroll = await page.evaluate(() => scrollY);
    for (const key of ["ArrowRight", "ArrowDown", "Shift+ArrowRight", "ArrowUp", "ArrowUp"]) await page.keyboard.press(key);
    await expect.poll(async () => Math.round((await pin(page).boundingBox())!.x - start.x)).toBe(60);
    expect(Math.round((await pin(page).boundingBox())!.y - start.y)).toBe(-10);
    expect(await page.evaluate(() => scrollY)).toBe(scroll);
    expect(await pickerMap(page)).toEqual(still);
    await expect(pin(page)).toBeFocused();

    await page.keyboard.press("Enter");
    expect((await pickerMap(page)).center).toEqual(await point(page));
    expect((await pickerMap(page)).zoom).toBe(still.zoom);
  });

  test("arrows keep their direction on the screen in right-to-left text", async ({ page }) => {
    await open(page, "ready", "&placed&dir=rtl");
    const before = (await point(page))!;
    await pin(page).focus();
    await page.keyboard.press("ArrowLeft");
    await expect.poll(async () => (await point(page))!.lng).toBeLessThan(before.lng);
  });
});

for (const [look, query] of [["light", ""], ["dark", "&theme=dark"], ["right-to-left", "&dir=rtl"]] as const) {
  test(`axe finds nothing in ${look}`, async ({ page }) => {
    // One pass for each state of the map.
    test.slow();
    await page.setViewportSize({ width: 390, height: 844 });
    const check = async (name: string) => {
      await page.addScriptTag({ path: axePath });
      const found = await page.evaluate(async () => {
        const { violations } = await (window as unknown as { axe: { run: () => Promise<{ violations: { id: string; nodes: { html: string; failureSummary?: string }[] }[] }> } }).axe.run();
        return violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(({ html, failureSummary }) => `${html} ${failureSummary}`) }));
      });
      expect.soft(found, name).toEqual([]);
    };
    for (const state of STATES) {
      await open(page, state, query);
      await check(state);
    }
    await open(page, "ready", `${query}&placed&disabled`);
    await check("disabled");
    await open(page, "ready", `${query}&placed&lost`);
    await picker(page).getByRole("button", { name: "Use my location" }).click();
    await expect(page.getByRole("alert")).toBeVisible();
    await check("location not found");
  });
}
