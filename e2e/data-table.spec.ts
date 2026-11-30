import { test, expect, type Page, type Locator } from "@playwright/test";

/**
 * jsdom cannot measure layout, and Tailwind drops a class it cannot resolve without a word, so the table's
 * promises are proven in a real render: business columns never wrap, money aligns to the inline end, low-priority
 * columns leave the layout (instead of wrapping) as the table's own container narrows, row actions appear on
 * hover and focus, and the elevated text stays AA in both themes.
 */
const STORY = (name: string) => `/table.html?only=${encodeURIComponent(name)}`;
/** Distinct text lines in a cell: client rects of its content, grouped by vertical centre (a dot beside a label shares a line). */
const lineTops = (cell: Locator) => cell.evaluate((td) => {
  const range = document.createRange();
  range.selectNodeContents(td);
  const centres = Array.from(range.getClientRects()).filter((rect) => rect.width > 0).map((rect) => rect.top + rect.height / 2).sort((a, b) => a - b);
  return centres.filter((centre, index) => index === 0 || centre - centres[index - 1]! > 6).length;
});

async function open(page: Page, name: string, width: number, theme = "light", extra = "") {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(`${STORY(name)}&theme=${theme}${extra}`);
  await expect(page.getByRole("grid", { name: "Invoices", exact: true })).toBeVisible();
}

for (const width of [1440, 950, 700, 390]) {
  test(`numbers, dates, money, status and identifiers never wrap at ${width}px`, async ({ page }) => {
    await open(page, "Business columns", width);
    const cells = page.locator('[data-slot="data-table"] td[data-kind]');
    const count = await cells.count();
    expect(count).toBeGreaterThan(0);
    for (let index = 0; index < count; index++) {
      const cell = cells.nth(index);
      const kind = await cell.getAttribute("data-kind");
      if (kind === "stack" || kind === "actions" || !(await cell.isVisible())) continue;
      expect(await lineTops(cell), `${kind} cell ${index} at ${width}px wraps`).toBe(1);
    }
    // Every body row has one height: nothing in a row forced a second line.
    const heights = await page.locator('[data-slot="data-table"] tbody tr').evaluateAll((rows) => rows.map((row) => Math.round(row.getBoundingClientRect().height)));
    expect(new Set(heights).size, `row heights ${heights}`).toBe(1);
  });
}

test("money is right-aligned to the inline end and tabular; the stack truncates with a title", async ({ page }) => {
  await open(page, "Business columns", 700);
  const money = page.locator('td[data-kind="money"]').first();
  const amount = await money.locator('[data-slot="amount"]').evaluate((el) => { const td = el.closest("td")!; const a = el.getBoundingClientRect(); const t = td.getBoundingClientRect(); return { gap: t.right - a.right, pad: parseFloat(getComputedStyle(td).paddingRight), tabular: getComputedStyle(el).fontVariantNumeric }; });
  expect(Math.abs(amount.gap - amount.pad)).toBeLessThanOrEqual(1);
  expect(amount.tabular).toContain("tabular-nums");
  const long = page.locator('[data-slot="data-table-stack-primary"]').nth(2);
  expect(await long.evaluate((el) => el.scrollWidth > el.clientWidth), "the long client name is truncated, not wrapped").toBe(true);
  await expect(long).toHaveAttribute("title", /Globex Logistics International/);
  await expect(page.locator('[data-slot="data-table-stack-secondary"]').nth(2)).toHaveAttribute("title", /Dispatch dashboard/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "the page does not scroll sideways").toBe(true);
});

test("low-priority columns leave the grid as the viewport narrows, never wrap", async ({ page }) => {
  const shown = async () => page.locator('[data-slot="data-table"] thead th').evaluateAll((cells) => cells.map((cell) => cell.textContent?.trim()));
  await open(page, "Business columns", 1100);
  expect(await shown()).toEqual(expect.arrayContaining(["Issued", "Due", "Total"]));
  // priority 4 leaves below lg (1024px), priority 3 below md (768px): the columns are removed, not squeezed.
  await open(page, "Business columns", 900);
  const mid = await shown();
  expect(mid).toContain("Due");
  expect(mid).not.toContain("Issued");
  await open(page, "Business columns", 700);
  const narrow = await shown();
  expect(narrow).not.toContain("Due");
  expect(narrow).not.toContain("Issued");
  expect(narrow).toEqual(expect.arrayContaining(["Number", "Client", "Status", "Total"]));
  // Footer spans are clamped to the visible columns: no phantom column is left behind.
  const table = page.locator('[data-slot="data-table-scroll"]');
  expect(await table.evaluate((el) => el.scrollWidth <= el.clientWidth + 1), "no sideways scroll at 700px").toBe(true);
});

for (const kind of ["mouse", "keyboard"] as const) {
  test(`elevated row actions fade in on ${kind === "mouse" ? "row hover" : "focus-within"} and are otherwise hidden`, async ({ page }) => {
    await open(page, "Elevated appearance", 1200);
    const table = page.getByRole("grid", { name: "Invoices", exact: true });
    const actions = table.locator('[data-slot="data-table-actions"]').first();
    const opacity = () => actions.evaluate((el) => Number(getComputedStyle(el).opacity));
    await page.mouse.move(2, 2);
    expect(await opacity()).toBe(0);
    if (kind === "mouse") await table.locator("tbody tr").first().hover();
    else await actions.getByRole("button").first().focus();
    await expect.poll(opacity).toBe(1);
    // Revealed controls keep their names and the tooltip text.
    await expect(actions.getByRole("button", { name: "Download INV-2026-0142" })).toBeVisible();
    await expect(actions.getByRole("button", { name: "More actions for INV-2026-0142" })).toBeVisible();
  });
}

test("the default look keeps row actions visible, and touch devices see elevated ones", async ({ page, browser }) => {
  await open(page, "Business columns", 1200);
  expect(await page.locator('[data-slot="data-table-actions"]').first().evaluate((el) => Number(getComputedStyle(el).opacity))).toBe(1);
  const touch = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 900, height: 900 } });
  const mobile = await touch.newPage();
  await mobile.goto(`${STORY("Elevated appearance")}`);
  await expect(mobile.getByRole("grid", { name: "Invoices", exact: true })).toBeVisible();
  expect(await mobile.locator('[data-slot="data-table-actions"]').first().evaluate((el) => Number(getComputedStyle(el).opacity))).toBe(1);
  await touch.close();
});

test("the overflow menu is not clipped by the table's scroll area", async ({ page }) => {
  await open(page, "Elevated appearance", 1200);
  const table = page.getByRole("grid", { name: "Invoices", exact: true });
  await table.locator("tbody tr").first().hover();
  await table.getByRole("button", { name: "More actions for INV-2026-0142" }).click();
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  const box = (await menu.boundingBox())!;
  expect(box.width).toBeGreaterThan(80);
  expect(box.x + box.width).toBeLessThanOrEqual(1200);
  await expect(menu.getByRole("menuitem", { name: "Void INV-2026-0142" })).toBeVisible();
});

test("elevated rows: hover tint, accent edge on selection, hairlines without cell borders", async ({ page }) => {
  await open(page, "Elevated appearance", 1200);
  const table = page.getByRole("grid", { name: "Team members (elevated)", exact: true });
  const row = table.locator("tbody tr[data-slot], tbody tr").filter({ hasText: "Grace Hopper" }).first();
  const first = row.locator("td").first();
  const edge = () => first.evaluate((td) => ({ width: getComputedStyle(td).borderInlineStartWidth, color: getComputedStyle(td).borderInlineStartColor }));
  const transparent = (await edge()).color;
  await row.hover();
  await expect.poll(() => row.evaluate((tr) => getComputedStyle(tr).backgroundColor)).not.toBe("rgba(0, 0, 0, 0)");
  await page.mouse.move(2, 2);
  await row.locator('[role="checkbox"], input[type="checkbox"], label').first().click();
  expect((await edge()).color, "selected row gets a visible start-edge accent").not.toBe(transparent);
  expect((await edge()).width, "the edge width is reserved when not selected too").toBe("2px");
  // Hairlines only: a body cell has a bottom border but no side borders beyond the reserved accent edge.
  const sides = await row.locator("td").nth(2).evaluate((td) => { const s = getComputedStyle(td); return [s.borderInlineStartWidth, s.borderInlineEndWidth, s.borderBottomWidth]; });
  expect(sides).toEqual(["0px", "0px", "1px"]);
});

test("the elevated table sits as one card: radius, border and soft shadow", async ({ page }) => {
  await open(page, "Elevated appearance", 1200);
  const frame = await page.getByRole("grid", { name: "Invoices", exact: true }).evaluate((grid) => { const s = getComputedStyle(grid.closest('[data-slot="data-table-scroll"]')!); return { radius: parseFloat(s.borderTopLeftRadius), border: s.borderTopWidth, shadow: s.boxShadow }; });
  expect(frame.radius).toBeGreaterThan(0);
  expect(frame.border).toBe("1px");
  expect(frame.shadow).not.toBe("none");
});

// --- contrast ---------------------------------------------------------------------------------------------------

const lum = ([r, g, b]: number[]) => { const f = (v: number) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r!) + 0.7152 * f(g!) + 0.0722 * f(b!); };
const ratio = (a: number[], b: number[]) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi! + 0.05) / (lo! + 0.05); };
async function pixel(page: Page, x: number, y: number): Promise<number[]> {
  const png = await page.screenshot({ clip: { x: Math.floor(x), y: Math.floor(y), width: 1, height: 1 } });
  return page.evaluate(async (base64) => {
    const image = new Image(); image.src = `data:image/png;base64,${base64}`; await image.decode();
    const ctx = document.createElement("canvas").getContext("2d")!; ctx.canvas.width = 1; ctx.canvas.height = 1; ctx.drawImage(image, 0, 0);
    return Array.from(ctx.getImageData(0, 0, 1, 1).data.slice(0, 3));
  }, png.toString("base64"));
}
const textColor = (el: Locator) => el.evaluate((node) => { const ctx = document.createElement("canvas").getContext("2d")!; ctx.fillStyle = getComputedStyle(node).color; ctx.fillRect(0, 0, 1, 1); return Array.from(ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)); });

for (const theme of ["light", "dark"] as const) {
  test(`elevated table text is at least AA (4.5:1) against its surface (${theme})`, async ({ page }, info) => {
    await open(page, "Elevated appearance", 1200, theme);
    const table = page.getByRole("grid", { name: "Invoices", exact: true });
    const row = table.locator("tbody tr").nth(1);
    const probes: [string, Locator, "cell" | "self"][] = [
      ["column header", table.locator("thead th").nth(1), "cell"],
      ["identifier", row.locator('td[data-kind="identifier"] span').first(), "cell"],
      ["stack primary", row.locator('[data-slot="data-table-stack-primary"]'), "cell"],
      ["stack secondary", row.locator('[data-slot="data-table-stack-secondary"]'), "cell"],
      ["date", row.locator("time").first(), "cell"],
      ["money", row.locator('[data-slot="amount"]'), "cell"],
      ...(["Paid", "Overdue", "Sent", "Draft"] as const).map((label): [string, Locator, "cell" | "self"] => [`status ${label}`, table.locator('[data-slot="data-table-status"]').filter({ hasText: label }).first(), "self"]),
      ["footer", table.locator("tfoot td").first(), "cell"],
    ];
    const results: Record<string, number> = {};
    for (const [name, locator, where] of probes) {
      const text = await textColor(locator);
      const box = (await (where === "self" ? locator : locator.locator("xpath=ancestor-or-self::*[self::td or self::th][1]")).boundingBox())!;
      const target = (await locator.boundingBox())!;
      // Sample the surface just above the text (inside a badge: its own fill), never on a glyph.
      const surface = await pixel(page, where === "self" ? target.x + target.width / 2 : target.x + 1, where === "self" ? target.y + 1.5 : box.y + 3);
      results[name] = Math.round(ratio(text, surface) * 100) / 100;
    }
    info.annotations.push({ type: `contrast-${theme}`, description: JSON.stringify(results) });
    console.log(`contrast ${theme}: ${JSON.stringify(results)}`);
    for (const [name, value] of Object.entries(results)) expect(value, `${name} in ${theme}: ${JSON.stringify(results)}`).toBeGreaterThanOrEqual(4.5);
  });
}
