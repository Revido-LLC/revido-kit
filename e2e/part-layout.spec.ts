import { expect, test, type Locator, type Page } from "./test";

/** Places, sizes and colors that only a browser can measure, on the page `fixture/part-layout.tsx`. */
const open = async (page: Page, name: string, query = "") => {
  await page.goto(`/part-layout.html?case=${name}${query}`);
  await page.locator("main").waitFor({ state: "attached" });
};
const tableRows = (page: Page, name: string) => page.locator(`table[aria-label="${name}"] tbody tr`);
const DIRECTIONS = ["ltr", "rtl"] as const;
/** The distance of the text in an element from the start edge of the page. */
const textStart = (at: Locator) => at.evaluate((element) => {
  const range = document.createRange();
  range.selectNodeContents(element);
  const box = range.getBoundingClientRect();
  return getComputedStyle(element).direction === "rtl" ? document.documentElement.clientWidth - box.right : box.left;
});

for (const dir of DIRECTIONS) test(`the points of a combo chart stand on their own columns, ${dir}`, async ({ page }) => {
  await open(page, "combo", `&dir=${dir}`);
  const off = await page.locator('[data-theme-name="default"]').evaluate((section) => {
    const center = (element: Element) => { const box = element.getBoundingClientRect(); return box.left + box.width / 2; };
    const bars = [...section.querySelectorAll('[data-slot="combo-chart-bar"][data-series="revenue"]')].map(center);
    return ["net", "target"].flatMap((id) => [...section.querySelectorAll(`[data-slot="combo-chart-dot"][data-series="${id}"]`)].map((dot, index) => Math.abs(center(dot) - bars[index]!)));
  });
  expect(off).toHaveLength(12);
  for (const distance of off) expect(distance).toBeLessThan(1);
});

test("a line of a combo chart has an edge in the color of the page, also on a bar of its own hue", async ({ page }) => {
  await open(page, "combo", "&theme=dark");
  const edge = await page.locator('[data-theme-name="lime"]').evaluate((section) => {
    const style = getComputedStyle(section.querySelector('[data-slot="combo-chart-line-edge"]')!);
    return { stroke: style.stroke, page: getComputedStyle(section).backgroundColor, width: parseFloat(style.strokeWidth) };
  });
  expect(edge.stroke).toBe(edge.page);
  // 2px on each side of a line of 2px.
  expect(edge.width).toBe(6);
});

for (const dir of DIRECTIONS) test(`a stacked chart in a narrow card shows its last bar and its totals, ${dir}`, async ({ page }) => {
  await open(page, "stacked", `&dir=${dir}`);
  for (const width of [260, 320, 480]) {
    const scroller = page.locator(`[data-width="${width}"] [data-slot="stacked-bar-chart-scroll"]`).first();
    const cut = await scroller.evaluate((element) => {
      element.scrollLeft = getComputedStyle(element).direction === "rtl" ? -9999 : 9999;
      const frame = element.getBoundingClientRect();
      const totals = [...element.querySelectorAll('[data-slot="stacked-bar-chart-total"]')].map((total) => total.getBoundingClientRect());
      const last = totals.at(-1)!;
      return { count: totals.length, last: last.left >= frame.left - 1 && last.right <= frame.right + 1, oneLine: totals.every((total) => total.height < 20),
        apart: totals.slice(1).every((total, index) => Math.max(total.left, totals[index]!.left) >= Math.min(total.right, totals[index]!.right) - 0.5) };
    });
    expect(cut, String(width)).toEqual({ count: 4, last: true, oneLine: true, apart: true });
    // The figure on the highest bar, and every figure of a lying chart, stay in the card.
    const outside = await page.locator(`[data-width="${width}"]`).evaluate((group) => {
      const figure = [...group.querySelectorAll('[data-slot="bar-chart-scroll"]')].flatMap((element) => [...element.querySelectorAll("[data-slot='bar-chart-value']")].map((value) => value.getBoundingClientRect().top - element.getBoundingClientRect().top));
      const lying = [...group.querySelectorAll('[data-slot="card"]')].filter((card) => !card.querySelector('[data-slot$="-scroll"]')).flatMap((card) => {
        const frame = card.getBoundingClientRect();
        return [...card.querySelectorAll("figure span, figure div")].filter((part) => part.childElementCount === 0 && part.textContent && part.getClientRects().length > 0 && !part.closest(".sr-only, table"))
          .filter((part) => part.getBoundingClientRect().left < frame.left || part.getBoundingClientRect().right > frame.right).map((part) => part.textContent);
      });
      return { figures: figure.length, cut: figure.filter((top) => top < -0.5), lying };
    });
    expect(outside, String(width)).toEqual({ figures: expect.any(Number), cut: [], lying: [] });
    expect(outside.figures, String(width)).toBeGreaterThan(0);
  }
});

test("two property columns become one where they do not fit, and never overlap", async ({ page }) => {
  await open(page, "properties");
  const columns = await page.locator('[data-slot="property-grid"]').evaluateAll((grids) => grids.map((grid) => {
    const [first, second] = [...grid.querySelectorAll('[data-slot="property-field"]')].map((field) => field.getBoundingClientRect());
    const inside = [...grid.querySelectorAll("*")].every((part) => part.getBoundingClientRect().right <= grid.getBoundingClientRect().right + 0.5);
    return `${grid.closest("[data-width]")!.getAttribute("data-width")} ${grid.querySelector("[data-layout]")!.getAttribute("data-layout")}: ${first!.top === second!.top ? first!.right <= second!.left ? 2 : "overlap" : 1}${inside ? "" : " sticks out"}`;
  }));
  expect(columns).toEqual(["220 row: 1", "220 stacked: 2", "256 row: 1", "256 stacked: 2", "320 row: 1", "320 stacked: 2", "480 row: 2", "480 stacked: 2", "640 row: 2", "640 stacked: 2"]);
});

test("an avatar before the text of a row keeps its gap at every size", async ({ page }) => {
  await open(page, "leading");
  const gaps = await page.getByRole("row").evaluateAll((rows) => rows.map((row) => {
    const text = document.createTreeWalker(row, NodeFilter.SHOW_TEXT, (node) => node.textContent === "Ada Lovelace" ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP).nextNode()!;
    const range = document.createRange();
    range.selectNodeContents(text);
    return Math.round(range.getBoundingClientRect().left - row.querySelector('[data-slot="avatar"]')!.getBoundingClientRect().right);
  }));
  expect(gaps).toHaveLength(5);
  for (const gap of gaps) expect(gap).toBeGreaterThanOrEqual(8);
});

for (const dir of DIRECTIONS) test(`no avatar in a group covers the initial of the one before it, ${dir}`, async ({ page }) => {
  await open(page, "avatars", `&dir=${dir}`);
  const covered = await page.locator("[data-group]").evaluateAll((groups) => groups.flatMap((group) => {
    const avatars = [...group.querySelectorAll('[data-slot="avatar"]')].map((avatar) => avatar.getBoundingClientRect());
    return [...group.querySelectorAll('[data-slot="avatar-fallback"]')].slice(0, -1).flatMap((fallback, index) => {
      const range = document.createRange();
      range.selectNodeContents(fallback);
      const text = range.getBoundingClientRect();
      const next = avatars[index + 1];
      if (!next) return [];
      const over = next.left > avatars[index]!.left ? text.right - next.left : next.right - text.left;
      return over > 0.5 ? [`${(group as HTMLElement).dataset.group} ${fallback.textContent} ${over.toFixed(1)}px`] : [];
    });
  }));
  expect(covered).toEqual([]);
  await expect(page.locator("[data-group]")).toHaveCount(10);
});

for (const theme of ["light", "dark"]) test(`a kanban column is opaque, ${theme}`, async ({ page }) => {
  await open(page, "lane", `&theme=${theme}`);
  const alpha = await page.locator('[data-slot="kanban-column"]').evaluate((lane) => {
    const canvas = document.createElement("canvas").getContext("2d")!;
    canvas.fillStyle = getComputedStyle(lane).backgroundColor;
    canvas.fillRect(0, 0, 1, 1);
    return canvas.getImageData(0, 0, 1, 1).data[3];
  });
  expect(alpha).toBe(255);
});

test.describe("a table as a list", () => {
  /** What shows in the rows of a table: the dots between values, and where the actions are. */
  const rows = async (page: Page, name: string) => {
    await expect(tableRows(page, name)).toHaveCount(3);
    return tableRows(page, name).evaluateAll((all) => all.map((row) => {
    const visible = [...row.querySelectorAll("td,th")].filter((cell) => cell.getClientRects().length > 0);
    const box = (element: Element) => element.getBoundingClientRect();
    const title = box(row.querySelector('[data-narrow="title"] [data-slot="data-table-value"]')!);
    const button = box(row.querySelector("button")!);
    return {
      dots: visible.filter((cell) => getComputedStyle(cell, "::after").content.includes("·")).length,
      metas: visible.filter((cell) => cell.getAttribute("data-narrow") === "meta").length,
      besideTitle: Math.abs(title.top + title.height / 2 - button.top - button.height / 2) < 1,
      // A line of details between the title and the actions, never the other way around.
      belowDetails: visible.filter((cell) => cell.getAttribute("data-narrow") === "meta").every((cell) => box(cell).top <= button.top + 1),
    };
    }));
  };

  test("has a dot only between two values that show", async ({ page }) => {
    await open(page, "table");
    for (const name of ["Invoices 360", "Icon 360", "First 360"]) for (const row of await rows(page, name)) expect(row.dots, name).toBe(Math.max(0, row.metas - 1));
    await open(page, "dots");
    await expect(page.locator("[data-color]")).toBeVisible();
    await expect(page.locator('[data-slot="data-table-value"][data-empty]')).toHaveCount(1);
  });

  test("has one icon button beside the title, and buttons with text after the details", async ({ page }) => {
    await open(page, "table");
    for (const name of ["Icon 360", "First 360"]) for (const row of await rows(page, name)) expect(row.besideTitle, name).toBe(true);
    for (const row of await rows(page, "Invoices 360")) expect(row).toMatchObject({ besideTitle: false, belowDetails: true });
  });
});

test("verticalAlign top puts the first lines of a row on one line, and leaves a row of one line as it is", async ({ page }) => {
  await open(page, "top");
  const measure = (name: string) => tableRows(page, name).evaluateAll((all) => all.map((row) => {
    const top = row.getBoundingClientRect().top;
    const line = (selector: string) => { const range = document.createRange(); range.selectNodeContents(row.querySelector(selector)!); const box = range.getClientRects()[0]!; return box.top + box.height / 2 - top; };
    const middle = (selector: string) => { const box = row.querySelector(selector)!.getBoundingClientRect(); return box.top + box.height / 2 - top; };
    return { height: row.getBoundingClientRect().height, parts: [line("td:nth-of-type(2) span, th span"), line(".whitespace-pre-line"), middle('[data-slot="badge"]'), middle("button"), middle("label > span:last-of-type")] };
  }));
  const [top, center] = [await measure("top"), await measure("middle")];
  expect(top).toHaveLength(3);
  for (const { parts } of top) for (const part of parts) expect(Math.abs(part - parts[0]!), JSON.stringify(parts)).toBeLessThanOrEqual(1);
  expect(top.slice(1).map(({ height }) => height)).toEqual(center.slice(1).map(({ height }) => height));
  top[1]!.parts.forEach((part, index) => expect(Math.abs(part - center[1]!.parts[index]!)).toBeLessThanOrEqual(1));
});

for (const dir of DIRECTIONS) test(`an editable title stands where the text around it does, ${dir}`, async ({ page }) => {
  await open(page, "title", `&dir=${dir}`);
  const found = await page.locator("[data-align]").evaluateAll((all) => all.map((box) => {
    const title = box.querySelector("button, textarea, input")!;
    return [(box as HTMLElement).dataset.align!.replace("text-", "").split("-")[0], getComputedStyle(title).textAlign];
  }));
  expect(found).toHaveLength(6);
  for (const [asked, got] of found) expect(got).toBe(asked);
});

for (const dir of DIRECTIONS) test(`the first breadcrumb starts where the page does, ${dir}`, async ({ page }) => {
  await open(page, "breadcrumbs", `&dir=${dir}`);
  for (const size of ["default", "medium", "large"]) {
    const section = page.locator(`[data-size-case="${size}"]`);
    const start = await textStart(section.locator("[data-text]"));
    expect(Math.abs(await textStart(section.getByRole("link", { name: "Clients" }).first()) - start), size).toBeLessThan(1);
  }
  const bar = page.locator('[data-slot="page-bar"]');
  expect(Math.abs(await textStart(bar.getByRole("link", { name: "Clients" })) - await textStart(page.locator("[data-page-text]")))).toBeLessThan(1);
});

test("everything in a card's action slot is centered on the title", async ({ page }) => {
  await open(page, "cardaction");
  const off = await page.locator('[data-card]:has([data-slot="card-action"])').evaluateAll((cards) => cards.map((card) => {
    const center = (selector: string) => { const box = card.querySelector(selector)!.getBoundingClientRect(); return box.top + box.height / 2; };
    return [(card as HTMLElement).dataset.card, Math.round(2 * (center('[data-slot="card-action"] > *') - center('[data-slot="card-title"]'))) / 2];
  }));
  expect(off).toHaveLength(16);
  expect(off.filter(([, distance]) => distance !== 0)).toEqual([]);
});

test.describe("fades without scroll timelines", () => {
  test.beforeEach(({ page }) => page.addInitScript(() => {
    const supports = CSS.supports.bind(CSS);
    CSS.supports = ((...query: [string]) => !query.join().includes("animation-timeline") && supports(...query)) as typeof CSS.supports;
  }));

  for (const dir of DIRECTIONS) test(`show which side of a chart hides more, ${dir}`, async ({ page }) => {
    await open(page, "stacked", `&dir=${dir}`);
    await page.addStyleTag({ content: "*{animation:none!important}" });
    const scroller = page.locator('[data-width="260"] [data-slot="stacked-bar-chart-scroll"]').first();
    const fades = () => scroller.evaluate((element) => ["start", "end"].map((edge) => parseFloat(element.style.getPropertyValue(`--kit-fade-${edge}`).replace("min(", ""))));
    await expect.poll(fades).toEqual([0, expect.any(Number)]);
    expect((await fades())[1]).toBeGreaterThan(1);
    expect(await scroller.evaluate((element) => getComputedStyle(element).maskImage)).toContain(dir === "rtl" ? "to left" : "to right");
    await scroller.evaluate((element, sign) => { element.scrollLeft = 9999 * sign; }, dir === "rtl" ? -1 : 1);
    await expect.poll(async () => (await fades())[1]).toBe(0);
    expect((await fades())[0]).toBeGreaterThan(1);
    // A chart that fits has none.
    expect(await page.locator('[data-width="480"] [data-slot="stacked-bar-chart-scroll"]').first().evaluate((element) => [element.scrollWidth - element.clientWidth, element.style.getPropertyValue("--kit-fade-end")])).toEqual([0, "0px"]);
  });
});
