import { expect, test, type Page } from "./test";

/** Gaps, center lines and edges of small layouts, on the page `fixture/component-layout.tsx`. */
const phone = { hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } };
const open = (page: Page, name: string, query = "") => page.goto(`/component-layout.html?case=${name}${query}`);

test("cards in a kanban lane are 8px apart, in the lane or in a wrapper", async ({ page }) => {
  await open(page, "kanban");
  const gaps = (name: string) => page.getByRole("region", { name }).locator('[data-slot="kanban-card"]').evaluateAll((cards) => cards.slice(1).map((card, index) => card.getBoundingClientRect().top - cards[index]!.getBoundingClientRect().bottom));
  expect(await gaps("Direct")).toEqual([8, 8]);
  expect(await gaps("Wrapped")).toEqual([8, 8]);
});

for (const dir of ["ltr", "rtl"]) test(`a collapsible card keeps its count and chevron on the title's line, ${dir}`, async ({ page }) => {
  await open(page, "collapsible", `&dir=${dir}`);
  const cards = await page.locator('[data-slot="setup-checklist"], [data-slot="collapsible-card"]').evaluateAll((all) => all.map((card) => {
    const box = (selector: string) => card.querySelector(selector)!.getBoundingClientRect();
    const edge = card.getBoundingClientRect();
    const title = box('[data-slot="card-title"]');
    const line = title.top + parseFloat(getComputedStyle(card.querySelector('[data-slot="card-title"]')!).lineHeight) / 2;
    const chevron = box('[data-slot="card-action"] button');
    const summary = box('[data-slot="collapsible-card-summary"]');
    const isRtl = getComputedStyle(card).direction === "rtl";
    return { width: edge.width, slot: card.getAttribute("data-slot"), chevron: chevron.top + chevron.height / 2 - line, summary: summary.top + summary.height / 2 - line, toEnd: isRtl ? chevron.left - edge.left : edge.right - chevron.right, below: summary.top >= title.bottom };
  }));
  expect(cards).toHaveLength(6);
  for (const card of cards) {
    expect(Math.abs(card.chevron), JSON.stringify(card)).toBeLessThan(0.6);
    // The button reaches 8px past the inset, so its arrow stands on it.
    expect(card.toEnd).toBe(17);
    // Only a badge that leaves the title no room goes under it.
    if (card.width === 240 && card.slot === "collapsible-card") expect(card.below).toBe(true);
    else expect(Math.abs(card.summary), JSON.stringify(card)).toBeLessThan(0.6);
  }
});

test("a badge in a card's action slot is centered on the title and does not change the card", async ({ page }) => {
  await open(page, "cardaction");
  const found = await page.locator("[data-card]").evaluateAll((cards) => cards.map((card) => {
    const center = (selector: string) => { const box = card.querySelector(selector)!.getBoundingClientRect(); return box.top + box.height / 2; };
    return [(card as HTMLElement).dataset.card, center('[data-slot="card-action"] > *') - center('[data-slot="card-title"]'), card.getBoundingClientRect().height];
  }));
  expect(found).toEqual([["default-described", 0, 86], ["default-title", 0, 66], ["large-described", 0, 94], ["large-title", 0, 74], ["button", 0, 86]]);
});

/** The baseline of the text in an element, from its box and the metrics of its font. */
const baseline = (element: Element) => {
  const range = document.createRange();
  range.selectNodeContents(element);
  const box = range.getBoundingClientRect();
  const context = document.createElement("canvas").getContext("2d")!;
  const style = getComputedStyle(element);
  context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = context.measureText("x");
  return box.top + (box.height * up) / (up + down);
};

test("a status label stands on the line of the text beside it", async ({ page }) => {
  await open(page, "status");
  for (const row of ["label", "plain", "base"]) {
    const line = page.locator(`[data-row="${row}"]`);
    const text = await line.locator("[data-text]").evaluate(baseline);
    const status = await line.locator('[data-slot="status-label"] > .truncate, [data-slot="badge-label"]').evaluate(baseline);
    expect(Math.abs(status - text), row).toBeLessThan(0.8);
  }
});

test.describe("on a phone", () => {
  test.use(phone);

  test("a status label in a stacked table row stands on the line of the other values", async ({ page }) => {
    await open(page, "status");
    for (const [label, beside] of [["In progress", "Ada Lovelace"], ["Overdue", "Bo Smith"]] as const) {
      const [status, text] = [await page.locator("table").getByText(label).evaluate(baseline), await page.locator("table").getByText(beside).evaluate(baseline)];
      expect(Math.abs(status - text), label).toBeLessThan(0.8);
    }
  });

  for (const dir of ["ltr", "rtl"]) test(`a chart that is too wide fades where there is more, ${dir}`, async ({ page }) => {
    await open(page, "chart", `&dir=${dir}`);
    const faded = (count: number, at: number) => page.locator(`[data-count="${count}"] [data-slot="combo-chart-scroll"]`).evaluate(async (scroller, part) => {
      const isRtl = getComputedStyle(scroller).direction === "rtl";
      scroller.scrollLeft = (isRtl ? -1 : 1) * part * (scroller.scrollWidth - scroller.clientWidth);
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const [, side, first, last] = /to (\w+).*?\) (\d+)px, rgb\(0, 0, 0\) (?:calc\()?100%(?: - (\d+)px)?/.exec(getComputedStyle(scroller).maskImage)!;
      const sizes = [Number(first), Number(last ?? 0)];
      return side === "right" ? { left: sizes[0], right: sizes[1] } : { left: sizes[1], right: sizes[0] };
    }, at);
    const [start, end] = dir === "rtl" ? ["right", "left"] as const : ["left", "right"] as const;
    expect(await faded(4, 0)).toEqual({ left: 0, right: 0 });
    expect(await faded(6, 0)).toEqual({ [start]: 0, [end]: 24 });
    expect(await faded(12, 0.5)).toEqual({ left: 24, right: 24 });
    expect(await faded(12, 1)).toEqual({ [start]: 24, [end]: 0 });
  });

  test("the large grip can be grabbed 20px beside it, and drags", async ({ page }) => {
    await open(page, "resizable");
    const handle = page.getByRole("separator", { name: "grip horizontal" });
    const client = await page.context().newCDPSession(page);
    for (const offset of [0, 20, -20]) {
      const before = (await handle.boundingBox())!;
      const x = before.x + before.width / 2, y = before.y + before.height / 2;
      const touch = (type: "touchStart" | "touchMove" | "touchEnd", to?: number) => client.send("Input.dispatchTouchEvent", { type, touchPoints: to === undefined ? [] : [{ x: to, y }] });
      await touch("touchStart", x + offset);
      for (const step of [10, 20, 40]) await touch("touchMove", x + offset + step);
      await touch("touchEnd");
      await expect.poll(async () => Math.round((await handle.boundingBox())!.x - before.x), { message: `${offset}px from the middle` }).toBeGreaterThan(30);
    }
  });
});

test("a menu in a popover looks like a menu and works with the keyboard", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const surface = async (name: string, slot: string) => {
    await open(page, name);
    await page.getByRole("button", { name: "Actions" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("menuitem", { name: "Edit" })).toBeFocused();
    const box = page.locator(`[data-slot="${slot}"]`);
    // It opens with a scale, so measure once that is over.
    await box.evaluate((element) => Promise.all(element.getAnimations().map((animation) => animation.finished)));
    return box.boundingBox();
  };
  expect(await surface("menu-plain", "menu-popover")).toEqual(await surface("menu", "popover"));
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.locator("output")).toHaveText("copy");
  await expect(page.getByRole("button", { name: "Actions" })).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("a submenu of a menu in a popover opens with the mouse and stays open", async ({ page }) => {
  await open(page, "menu-dialog");
  await page.getByRole("button", { name: "Actions" }).click();
  await page.getByRole("menuitem", { name: "Move to" }).click();
  const archive = page.getByRole("menuitem", { name: "Archive" });
  await expect(archive).toBeVisible();
  await page.waitForTimeout(400);
  await archive.click();
  await expect(page.getByRole("menu")).toHaveCount(0);
});

test("a palette is as wide as asked, with its preview only on wide screens", async ({ page }) => {
  const width = async (name: string) => { await open(page, name); return (await page.getByRole("dialog").boundingBox())!.width; };
  expect([await width("palette"), await width("palette-lg"), await width("palette-preview")]).toEqual([520, 640, 800]);
  await page.keyboard.press("ArrowDown");
  const preview = page.locator('[data-slot="command-preview"]');
  await expect(preview).toContainText("About Clients");
  const [list, beside] = [(await page.getByRole("listbox").boundingBox())!, (await preview.boundingBox())!];
  expect(beside.x).toBeGreaterThanOrEqual(list.x + list.width);
  expect(beside.y).toBe(list.y);
  await preview.getByRole("button", { name: "Pin" }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveTitle("pressed");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(preview).toBeHidden();
});
