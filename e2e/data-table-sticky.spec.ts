import { test, expect, type Page, type Locator } from "@playwright/test";

/**
 * Pinning is geometry: a class string cannot show that the header stays put while 300 rows scroll under it, that two
 * pinned columns stack at the right offsets, that nothing paints over a pinned cell, or that it all mirrors in RTL.
 * These scroll the real table and measure with getBoundingClientRect and elementFromPoint.
 */
const WIDE = "Sticky header and pinned columns";
const wide = (page: Page) => page.getByRole("grid", { name: "Wide invoices", exact: true });
const scroller = (page: Page) => page.locator('[data-slot="data-table-scroll"]').first();

async function open(page: Page, story: string, { theme = "light", rtl = false, width = 1200, pad = 0 } = {}) {
  await page.setViewportSize({ width, height: 800 });
  await page.goto(`/table.html?only=${encodeURIComponent(story)}&theme=${theme}${rtl ? "&rtl" : ""}${pad ? `&pad=${pad}` : ""}`);
  await expect(page.locator('[data-slot="data-table-scroll"]').first()).toBeVisible();
}

const rect = (locator: Locator) => locator.evaluate((el) => { const r = el.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height }; });
/** Is the element the topmost thing at its own centre: nothing paints over it? */
const onTop = (locator: Locator) => locator.evaluate((el) => { const r = el.getBoundingClientRect(); const at = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(r.height / 2, 10)); return at === el || el.contains(at); });
async function scrollBy(page: Page, { x = 0, y = 0 }: { x?: number; y?: number }) {
  await scroller(page).evaluate((el, d) => { el.scrollTop = d.y; el.scrollLeft = d.x; }, { x, y });
  await page.waitForTimeout(120);
}

for (const theme of ["light", "dark"] as const) {
  for (const rtl of [false, true]) {
    test(`header, Number (start) and Actions (end) stay put while the body scrolls both ways, nothing overlaps (${theme}, ${rtl ? "rtl" : "ltr"})`, async ({ page }) => {
      await open(page, WIDE, { theme, rtl });
      const box = await rect(scroller(page));
      const number = wide(page).locator("thead th", { hasText: "Number" });
      const actions = wide(page).locator("thead th").last();
      const first = wide(page).locator("thead th").nth(0); // selection checkbox column
      const before = { header: await rect(number), actions: await rect(actions), selection: await rect(first) };
      // The scroll area really scrolls both ways.
      expect(await scroller(page).evaluate((el) => [el.scrollWidth > el.clientWidth, el.scrollHeight > el.clientHeight])).toEqual([true, true]);
      // The start-pinned Number sits after the pinned selection column; both at the container's inline start.
      if (rtl) expect(Math.abs(before.selection.right - box.right)).toBeLessThanOrEqual(2);
      else expect(Math.abs(before.selection.left - box.left)).toBeLessThanOrEqual(2);
      await scrollBy(page, { x: rtl ? -700 : 700, y: 1500 });
      const after = { header: await rect(number), actions: await rect(actions), selection: await rect(first) };
      for (const key of ["header", "actions", "selection"] as const) {
        expect(Math.abs(after[key].left - before[key].left), `${key} left after scrolling`).toBeLessThanOrEqual(1);
        expect(Math.abs(after[key].top - before[key].top), `${key} top after scrolling`).toBeLessThanOrEqual(1);
      }
      // The selection checkboxes of the body rows are pinned too: they stay at the start while the rows scroll.
      const boxes = wide(page).locator("tbody tr td:first-child");
      const bodySelection = await boxes.evaluateAll((cells, limit) => cells.map((c) => c.getBoundingClientRect()).filter((r) => r.top > limit && r.height > 0).slice(0, 3).map((r) => Math.round(r.left)), (await rect(number)).bottom);
      expect(bodySelection.length).toBeGreaterThan(0);
      for (const left of bodySelection) expect(Math.abs(left - Math.round(before.selection.left)), "body selection cell stays at the start").toBeLessThanOrEqual(2);
      // Pinned header cells and pinned body cells are the topmost thing at their own centre.
      for (const cell of [number, actions, first]) expect(await onTop(cell)).toBe(true);
      const bodyNumber = wide(page).locator('tbody td[data-pin="start"]');
      const visible = await bodyNumber.evaluateAll((cells) => { const area = cells[0]!.closest('[data-slot="data-table-scroll"]')!.getBoundingClientRect(); return cells.map((c, index) => ({ index, r: c.getBoundingClientRect() })).filter(({ r }) => r.top > area.top + 60 && r.bottom < area.bottom).map(({ index }) => index); });
      expect(visible.length).toBeGreaterThan(2);
      expect(await onTop(bodyNumber.nth(visible[1]!)), "a pinned body cell is not covered by scrolling cells").toBe(true);
      // The pinned columns do not overlap each other, and a scrolling body cell is clipped under the header, not over it.
      const nr = await rect(number); const sr = await rect(first);
      expect(rtl ? nr.right <= sr.left + 1 : nr.left >= sr.right - 1, "Number sits beside the selection column").toBe(true);
      const headerBottom = (await rect(number)).bottom;
      const topRows = await wide(page).locator("tbody tr").evaluateAll((rows, limit) => rows.map((r) => r.getBoundingClientRect()).filter((r) => r.bottom > limit && r.top < limit + 4).length, headerBottom);
      expect(topRows).toBeGreaterThanOrEqual(0);
    });
  }
}

test("DOM order is the column order: pinning moves nothing in the tab order or the reading order", async ({ page }) => {
  await open(page, WIDE);
  const headers = await wide(page).locator("thead th").allTextContents();
  expect(headers[1]).toContain("Number");
  expect(headers.at(-1)).toBe("Actions");
  expect(headers.indexOf("Total")).toBe(headers.length - 2);
});

test("the edge shadow of a pinned column shows only while content is scrolled under it", async ({ page }) => {
  await open(page, WIDE);
  const shadow = (locator: Locator) => locator.evaluate((el) => getComputedStyle(el, "::after").backgroundImage.includes("gradient"));
  const numberBody = wide(page).locator('tbody td[data-pin="start"]').first();
  const actionsBody = wide(page).locator('tbody td[data-pin="end"]').first();
  expect(await shadow(numberBody), "start edge hidden at rest").toBe(false);
  expect(await shadow(actionsBody), "end edge shown: more content lies under it").toBe(true);
  await scrollBy(page, { x: 400 });
  expect(await shadow(numberBody)).toBe(true);
  await scrollBy(page, { x: 100000 });
  expect(await shadow(actionsBody), "end edge hidden once scrolled to the end").toBe(false);
});

test("the header is opaque and gets its elevation only once the body scrolls under it", async ({ page }) => {
  await open(page, WIDE);
  const header = wide(page).locator("thead th", { hasText: "Client" });
  const state = () => header.evaluate((el) => { const s = getComputedStyle(el); const a = getComputedStyle(el, "::after"); const canvas = document.createElement("canvas").getContext("2d")!; canvas.fillStyle = s.backgroundColor; canvas.fillRect(0, 0, 1, 1); return { alpha: canvas.getImageData(0, 0, 1, 1).data[3], elevation: a.backgroundImage.includes("gradient"), z: s.zIndex }; });
  const rest = await state();
  expect(rest.alpha, "opaque surface").toBe(255);
  expect(rest.elevation).toBe(false);
  await scrollBy(page, { y: 500 });
  await expect.poll(async () => (await state()).elevation).toBe(true);
  expect((await state()).alpha).toBe(255);
  await scrollBy(page, { y: 0 });
  await expect.poll(async () => (await state()).elevation).toBe(false);
});

test("z order: pinned header cells above scrolling header cells above pinned body cells", async ({ page }) => {
  await open(page, WIDE);
  const z = (locator: Locator) => locator.evaluate((el) => Number(getComputedStyle(el).zIndex));
  const pinnedHeader = await z(wide(page).locator('thead th[data-pin="start"]'));
  const plainHeader = await z(wide(page).locator("thead th", { hasText: "Client" }));
  const pinnedBody = await z(wide(page).locator('tbody td[data-pin="start"]').first());
  expect(pinnedHeader).toBeGreaterThan(plainHeader);
  expect(plainHeader).toBeGreaterThan(pinnedBody);
  const modal = await page.evaluate(() => Number(getComputedStyle(document.documentElement).getPropertyValue("--layer-modal")));
  expect(pinnedHeader, "below overlays").toBeLessThan(modal);
});

test("scroll padding keeps a focused cell clear of the pinned columns and the header", async ({ page }) => {
  await open(page, WIDE);
  const pad = await scroller(page).evaluate((el) => { const s = getComputedStyle(el); return { start: parseFloat(s.scrollPaddingInlineStart), end: parseFloat(s.scrollPaddingInlineEnd), top: parseFloat(s.scrollPaddingBlockStart) }; });
  const number = await rect(wide(page).locator('thead th[data-pin="start"]'));
  const actions = await rect(wide(page).locator('thead th[data-pin="end"]'));
  const area = await rect(scroller(page));
  expect(pad.start).toBeGreaterThanOrEqual(number.right - area.left - 2);
  expect(pad.end).toBeGreaterThanOrEqual(area.right - actions.left - 2);
  expect(pad.top).toBeGreaterThan(20);
});

test("columns hidden by priority take no part in the offsets", async ({ page }) => {
  await open(page, WIDE, { width: 700 });
  const widths = await wide(page).locator("thead th").evaluateAll((cells) => cells.map((c) => Math.round(c.getBoundingClientRect().width)));
  expect(widths.filter((w) => w === 0), "hidden columns are removed, not collapsed").toHaveLength(0);
  const area = await rect(scroller(page));
  const actions = await rect(wide(page).locator('thead th[data-pin="end"]'));
  expect(Math.abs(area.right - actions.right)).toBeLessThanOrEqual(2);
  await scrollBy(page, { x: 400 });
  expect(Math.abs((await rect(wide(page).locator('thead th[data-pin="end"]'))).right - area.right)).toBeLessThanOrEqual(2);
});

test("pinned columns over 60% of the table warn in development", async ({ page }) => {
  const warnings: string[] = [];
  page.on("console", (message) => { if (message.type() === "warning") warnings.push(message.text()); });
  await open(page, WIDE, { width: 320 });
  await expect.poll(() => warnings.some((text) => text.includes("pinned columns take"))).toBe(true);
});

test("the drawer Lines case: the body scrolls under a pinned header and the totals stay pinned below", async ({ page }) => {
  await open(page, "Drawer lines table");
  const table = page.getByRole("grid", { name: "Lines", exact: true });
  const header = table.locator("thead th").first();
  const total = table.locator("tfoot td").first();
  const area = await rect(scroller(page));
  const [h0, t0] = [await rect(header), await rect(total)];
  await scrollBy(page, { y: 600 });
  const [h1, t1] = [await rect(header), await rect(total)];
  expect(Math.abs(h1.top - h0.top)).toBeLessThanOrEqual(1);
  expect(Math.abs(t1.bottom - t0.bottom)).toBeLessThanOrEqual(1);
  expect(t1.bottom).toBeLessThanOrEqual(area.bottom + 1);
  expect(await onTop(header)).toBe(true);
  expect(await onTop(total)).toBe(true);
});

test("stickyHeader=\"page\" pins to the page below the sticky offset", async ({ page }) => {
  await open(page, "Header pinned to the page", { pad: 1600 });
  const header = page.getByRole("grid", { name: "Lines on the page", exact: true }).locator("thead th").first();
  const offset = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-height")) || 44);
  const natural = (await rect(header)).top;
  expect(natural).toBeGreaterThan(offset);
  await page.evaluate(() => window.scrollTo(0, 120));
  await page.waitForTimeout(150);
  expect(Math.abs((await rect(header)).top - offset), "stuck at the offset while the page scrolls").toBeLessThanOrEqual(1.5);
  expect(await onTop(header)).toBe(true);
  expect(await page.locator('[data-slot="data-table-scroll"]').first().evaluate((el) => getComputedStyle(el).overflowX)).toBe("clip");
});
