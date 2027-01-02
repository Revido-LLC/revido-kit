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

test("a kanban lane leaves room for the next one in a narrow board only", async ({ page }) => {
  await open(page, "lanes");
  const widths = await page.locator("[data-lanes]").evaluateAll((all) => Object.fromEntries(all.map((part) =>
    [(part as HTMLElement).dataset.lanes, [...new Set(Array.from(part.querySelectorAll('[data-slot="kanban-column"]'), (lane) => lane.getBoundingClientRect().width))]])));
  // 300px, without 24px of padding at both sides and 32px for the next lane.
  expect(widths).toEqual({ wide: [320], narrow: [220], single: [320], own: [280], track: [320], inline: [320] });
});

test("a page bar is 44px high in one row, and has room around both rows when it wraps", async ({ page }) => {
  await open(page, "bar");
  await expect(page.getByRole("button", { name: "New project" })).toHaveCount(2);
  const room = (name: string) => page.locator(`[data-bar="${name}"] [data-slot="page-bar"]`).evaluate((bar) => {
    const inside = bar.firstElementChild!.getBoundingClientRect();
    const title = bar.querySelector("h2")!.getBoundingClientRect();
    const buttons = Array.from(bar.querySelectorAll("button"), (button) => button.getBoundingClientRect());
    const [top, bottom] = [Math.min(...buttons.map((box) => box.top)), Math.max(...buttons.map((box) => box.bottom))];
    return { height: inside.height, above: title.top - inside.top, between: top - title.bottom, below: inside.bottom - bottom };
  });
  expect((await room("one")).height).toBe(44);
  const two = await room("two");
  for (const space of [two.above, two.between, two.below]) expect(space).toBeGreaterThanOrEqual(8);
  expect(two.height).toBeLessThanOrEqual(80);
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

test.describe("on a phone", () => {
  test.use(phone);

  test("a page action answers over 44px, and its row takes no more room", async ({ page }) => {
    await open(page, "header");
    const button = page.getByRole("button", { name: "New project" });
    await expect(button).toBeVisible();
    const found = await button.evaluate((button) => {
      const box = button.getBoundingClientRect(), x = box.left + box.width / 2;
      const hits = (y: number) => button.contains(document.elementFromPoint(x, y)) || document.elementFromPoint(x, y) === button;
      const header = button.closest('[data-slot="page-header"]')!.getBoundingClientRect();
      const reach = (44 - box.height) / 2 - 1;
      return { above: hits(box.top - reach), below: hits(box.bottom + reach), under: header.bottom - box.bottom };
    });
    expect(found).toEqual({ above: true, below: true, under: 8 });
  });

  for (const name of ["drawer", "sheet"]) for (const flush of [false, true]) test(`a ${name} ${flush ? "with --drawer-flush goes from edge to edge" : "floats"}`, async ({ page }) => {
    await open(page, name, flush ? "&flush=1" : "");
    const panel = page.locator('[data-slot="peek"], [data-slot="sheet-panel"]');
    const look = () => panel.evaluate((panel) => { const box = panel.getBoundingClientRect(), style = getComputedStyle(panel); return [box.top, window.innerWidth - box.right, window.innerHeight - box.bottom, parseFloat(style.borderTopLeftRadius) > 0, style.borderTopWidth]; });
    await expect.poll(look).toEqual(flush ? [0, 0, 0, false, "0px"] : [12, 12, 12, true, "1px"]);
    if (name === "drawer") expect((await panel.boundingBox())!.width).toBe(flush ? 390 : 366);
  });

  test("an inset of 0px keeps the corners, a class keeps its padding, and a bottom sheet is never flush", async ({ page }) => {
    const style = () => page.locator('[data-slot="sheet-panel"]').evaluate((panel) => { const style = getComputedStyle(panel); return [panel.getBoundingClientRect().top, parseFloat(style.borderTopLeftRadius) > 0, style.borderTopWidth, style.paddingTop, style.paddingBottom]; });
    await open(page, "sheet", "&edge=1&padded=1");
    await expect.poll(style).toEqual([0, true, "1px", "24px", "24px"]);
    await open(page, "sheet", "&flush=1&padded=1");
    await expect.poll(style).toEqual([0, false, "0px", "24px", "24px"]);
    await open(page, "bottom", "&flush=1");
    await expect.poll(async () => (await style()).slice(1, 3)).toEqual([true, "1px"]);
  });

  test("a calendar fills its place", async ({ page }) => {
    await open(page, "calendar");
    const grid = page.getByRole("grid");
    await expect(grid).toBeVisible();
    expect((await grid.boundingBox())!.width).toBe((await page.getByTestId("place").boundingBox())!.width);
  });

  test("the label of a group stands closer to its options than they do to each other, and not on them", async ({ page }) => {
    await open(page, "groups");
    for (const [role, first, second] of [["radiogroup", "Small", "Large"], ["group", "Monday", "Tuesday"]] as const) {
      const group = page.getByRole(role);
      const box = async (text: string) => (await group.getByText(text, { exact: true }).boundingBox())!;
      const [label, one, two] = [await box(role === "radiogroup" ? "Plan" : "Days"), await box(first), await box(second)];
      const toFirst = one.y - label.y - label.height, between = two.y - one.y - one.height;
      expect(toFirst).toBeGreaterThanOrEqual(14);
      expect(between - toFirst).toBeGreaterThan(4);
    }
  });

  test("a sign-in page can start at the top, with its footer at the bottom", async ({ page }) => {
    await open(page, "signin");
    expect((await page.getByRole("heading", { name: "Sign in" }).boundingBox())!.y).toBeLessThan(80);
    const footer = (await page.locator('[data-slot="auth-layout-footer"]').boundingBox())!;
    const layout = (await page.locator('[data-slot="auth-layout"]').boundingBox())!;
    expect(layout.height).toBe(844);
    expect(footer.y + footer.height).toBeCloseTo(layout.y + layout.height - 16, 0);
  });
});
