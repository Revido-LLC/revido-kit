import { test, expect, type Page } from "./test";

/** Where the text (or the frame) of every marked part starts, in CSS pixels. */
const edges = (page: Page, attribute: string) => page.locator(`[${attribute}]`).evaluateAll((nodes, name) => Object.fromEntries(nodes.map((node) => [node.getAttribute(name)!, Math.round(node.getBoundingClientRect().x)])), attribute);

/** Space is added once: by the container, never again by a section inside it, however the app wraps that section. */
for (const width of [390, 1280]) {
  test(`everything in a record starts on one edge at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/record-phone.html?part=gutters");
    await page.waitForSelector('[data-edge="footer"]');
    const found = await edges(page, "data-edge");
    expect(Object.keys(found).sort()).toEqual(["banner", "callout", "card", "comments", "contents", "footer", "nested", "plain", "section", "title", "wrapped"]);
    expect(new Set(Object.values(found)), JSON.stringify(found)).toEqual(new Set([width < 480 ? 16 : 24]));
    // Nothing reaches past the end of the column either.
    const ends = await page.locator('[data-edge="card"], [data-edge="callout"]').evaluateAll((nodes) => nodes.map((node) => Math.round(innerWidth - node.getBoundingClientRect().right)));
    expect(new Set(ends)).toEqual(new Set([width < 480 ? 16 : 24]));
  });

  test(`everything in the rail starts on one edge at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/record-phone.html?part=gutters&rail");
    await page.waitForSelector('[data-rail="plain"]');
    const found = await edges(page, "data-rail");
    expect(new Set(Object.values(found)).size, JSON.stringify(found)).toBe(1);
  });

  for (const place of ["dialog", "sheet", "card", "padded", "page"]) {
    test(`sections in a ${place} add no second inset at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/record-phone.html?part=gutters&in=${place}`);
      await page.waitForSelector('[data-edge="nested"]');
      const found = await edges(page, "data-edge");
      expect(new Set(Object.values(found)).size, JSON.stringify(found)).toBe(1);
    });
  }

  test(`a table or list on a card has one frame and one edge at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/record-phone.html?part=flush");
    await page.waitForSelector('[data-case="divided"] [data-edge="row"]');
    const inset = width < 768 ? 16 : 24;
    for (const name of ["rows", "list", "divided"]) {
      const [card, title, row] = await Promise.all([page.locator(`[data-case="${name}"]`), page.locator(`[data-case="${name}"] [data-edge="title"]`), page.locator(`[data-case="${name}"] [data-edge="row"]`)].map(async (part) => Math.round((await part.boundingBox())!.x)));
      expect([title! - card!, row! - card!], name).toEqual([inset + 1, inset + 1]);
    }
    const frame = (name: string) => page.locator(`[data-case="${name}"] [data-slot="data-table"]`).evaluate((node) => { const style = getComputedStyle(node); return [style.borderTopWidth, style.borderInlineStartWidth, /[1-9]\d*px/.test(style.boxShadow)]; });
    expect(await frame("table")).toEqual(["0px", "0px", false]);
    expect(await frame("padded-table")).toEqual(["1px", "1px", true]);
    expect(await frame("padded-card")).toEqual(["1px", "1px", true]);
    // The header is a bar with a line only above a table that shares the frame of the card.
    const line = (name: string) => page.locator(`[data-case="${name}"] > [data-slot="card-header"]`).evaluate((node) => getComputedStyle(node).borderBottomWidth);
    expect([await line("table"), await line("padded-table"), await line("padded-card")]).toEqual(["1px", "0px", "0px"]);
    // Only the nearest card counts, and a table inside a list keeps its columns.
    expect(await frame("inner-table")).toEqual(["0px", "0px", false]);
    expect(await page.locator('[data-case="nested-table"] tbody td, [data-case="nested-table"] tbody th').first().evaluate((cell) => getComputedStyle(cell).display)).toBe("table-cell");
    const name = await page.locator('[data-case="table"] [data-slot="link"]').first().boundingBox();
    const title = await page.locator('[data-case="table"] [data-edge="title"]').boundingBox();
    expect(Math.round(name!.x)).toBe(Math.round(title!.x));
    // Blocks of a tab are spaced, and a page content inside another adds no second inset.
    const [first, second] = await page.locator('[data-slot="tab-panel"] [data-slot="card"]').evaluateAll((nodes) => nodes.map((node) => { const { x, top, bottom } = node.getBoundingClientRect(); return { x, top, bottom }; }));
    expect(second!.x).toBe(first!.x);
    expect(Math.round(second!.top - first!.bottom)).toBe(16);
  });

  test(`rows, tables and buttons give two lines room at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1400 });
    await page.goto("/record-phone.html?part=fits");
    await page.waitForSelector('[data-case="content-button"] button');
    // The text of a list stays under the title of its padded card, and the fill reaches 12px further.
    for (const name of ["content", "padded"]) {
      const found = await page.locator(`[data-case="${name}"]`).evaluate((card) => {
        const x = (part: string) => Math.round(card.querySelector(part)!.getBoundingClientRect().x);
        return { title: x('[data-edge="title"]'), list: x('[data-edge="list"]'), rows: x('[data-edge="rows"]'), fill: x('[data-slot="list-row"]'), button: x('[data-slot="list-rows"] button') };
      });
      expect(found, name).toEqual({ title: found.title, list: found.title, rows: found.title, fill: found.title - 12, button: found.title - 12 });
    }
    // A plain table fills its card, with its first column under the title.
    const table = await page.locator('[data-case="plain-table"]').evaluate((card) => {
      const x = (part: string) => Math.round(card.querySelector(part)!.getBoundingClientRect().x);
      return { free: Math.round(card.clientWidth - card.querySelector("table")!.getBoundingClientRect().width), column: x('[data-edge="column"]') - x('[data-edge="title"]') };
    });
    expect(table).toEqual({ free: 0, column: 0 });
    // Two lines keep off the lines of their row; one line stays as high as before.
    const room = await page.locator('[data-case="two-lines"] tbody tr').first().evaluate((row) => { const text = row.querySelector("td > div, th > div")!.getBoundingClientRect(); const box = row.getBoundingClientRect(); return Math.min(text.top - box.top, box.bottom - text.bottom); });
    expect(room).toBeGreaterThanOrEqual(4);
    expect(await page.locator('[data-case="one-line"] tbody tr').first().evaluate((row) => Math.round(row.getBoundingClientRect().height))).toBe(48);
    // A button that may grow is as high as any other while it holds one line.
    const heights = await page.locator('[data-case="buttons"] button').evaluateAll((nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().height)));
    expect(heights).toEqual([24, 24, 28, 28, 32, 32, 40, 40]);
    expect(await page.locator('[data-case="content-button"] button').evaluate((node) => node.scrollHeight <= node.clientHeight && node.clientHeight > 40)).toBe(true);
  });
}
