import { expect, test, type Locator, type Page } from "./test";

/** Parts of the Kit inside one part of a page: a scrolling box, a right-to-left section, a narrow column. */
const open = (page: Page, query: string) => page.goto(`/part-of-page.html?${query}`);
const box = async (locator: Locator) => (await locator.boundingBox())!;

/* ---- A list stays open while its field scrolls into view ---- */

for (const label of ["One", "Many"]) for (const scroll of ["", "&smooth"]) {
  test(`the list of a field that focus scrolls into view stays open and beside it: ${label}${scroll}`, async ({ page }) => {
    await open(page, `part=combobox&focus${scroll}`);
    const scroller = page.getByTestId("scroller");
    await page.getByRole("combobox", { name: label }).focus();
    await expect.poll(() => scroller.evaluate((element) => element.scrollTop)).toBeGreaterThan(200);
    const gap = () => page.evaluate(() => {
      const list = document.querySelector("[role=listbox]")?.closest(".z-popover")?.getBoundingClientRect();
      const field = document.activeElement!.closest("[role=group]")!.getBoundingClientRect();
      return list && Math.round(list.top > field.top ? list.top - field.bottom : field.top - list.bottom);
    });
    await expect.poll(gap).toBe(4);
    await page.waitForTimeout(300);
    expect(await gap()).toBe(4);
    // The person's own scrolling still closes it.
    const place = await box(scroller);
    await page.mouse.move(place.x + 10, place.y + 10);
    await page.mouse.wheel(0, 40);
    await expect(page.getByRole("listbox")).toBeHidden();
  });
}

/* ---- Layers read in the direction of the part they open from ---- */

for (const [dir, local] of [["ltr", "rtl"], ["rtl", "ltr"]] as const) {
  test(`layers opened from a ${local} part of a ${dir} page follow that part`, async ({ page }) => {
    await open(page, `part=overlays&dir=${dir}&local=${local}`);
    /** Distance between the edges where the text of the part starts, and between those where it ends. */
    const edges = async (trigger: Locator, layer: Locator) => {
      await expect(layer).toHaveCSS("direction", local);
      await page.waitForTimeout(100);
      const from = await box(trigger), to = await box(layer);
      const left = Math.round(to.x - from.x), right = Math.round(from.x + from.width - to.x - to.width);
      return local === "ltr" ? { start: left, end: right } : { start: right, end: left };
    };
    for (const [name, slot] of [["Popover", "popover"], ["Menu", "menu-popover"]] as const) {
      const trigger = page.getByRole("button", { name, exact: true });
      await trigger.click();
      expect((await edges(trigger, page.locator(`[data-slot=${slot}]`))).start).toBe(0);
      if (name === "Menu") {
        await page.getByRole("menuitem", { name: "More" }).hover();
        await expect(page.getByRole("menuitem", { name: "Inner" })).toBeVisible();
        const menus = page.locator("[data-slot=menu-popover]");
        // The submenu opens on the side where the text ends.
        expect((await edges(menus.first(), menus.last())).start).toBeGreaterThan(100);
        await page.keyboard.press("Escape");
      }
      await page.keyboard.press("Escape");
      await expect(page.locator(`[data-slot=${slot}]`)).toHaveCount(0);
    }
    await page.getByRole("button", { name: /Select/ }).click();
    await expect(page.getByRole("listbox")).toHaveCSS("direction", local);
    await page.keyboard.press("Escape");
    for (const name of ["Dialog", "Sheet"]) {
      await page.getByRole("button", { name, exact: true }).click();
      await expect(page.getByRole("dialog")).toHaveCSS("direction", local);
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
    }
    const button = page.getByRole("button", { name: "Tooltip" });
    const at = await box(button);
    await page.mouse.move(at.x - 20, at.y + 5);
    await page.mouse.move(at.x + 20, at.y + 10, { steps: 6 });
    const hint = await edges(button, page.getByRole("tooltip"));
    expect(hint.start).toBe(Math.round(at.width) + 6);
  });
}

/* ---- Color picker ---- */

/** How far a press on and around the middle of an element still reaches it, as [width, height]. */
const reach = (locator: Locator) => locator.evaluateAll((elements) => elements.map((element) => {
  const { x, y, width, height } = element.getBoundingClientRect();
  const count = (dx: number, dy: number) => {
    let steps = 0;
    while (steps < 60 && element.contains(document.elementFromPoint(x + width / 2 + dx * (steps + 1), y + height / 2 + dy * (steps + 1)))) steps += 1;
    return steps;
  };
  return [count(-1, 0) + count(1, 0) + 1, count(0, -1) + count(0, 1) + 1];
}));

for (const dir of ["ltr", "rtl"]) test(`the hue slider in the page follows a drag: ${dir}`, async ({ page }) => {
  await open(page, `part=color&inline&dir=${dir}`);
  const slider = page.getByRole("slider").last();
  const track = await box(page.getByRole("group").first().locator("[style*=gradient]").last());
  await page.mouse.move(track.x + track.width * 0.25, track.y + track.height / 2);
  await page.mouse.down();
  const near = Number(await slider.inputValue());
  await page.mouse.move(track.x + track.width * 0.75, track.y + track.height / 2, { steps: 4 });
  await page.mouse.up();
  const far = Number(await slider.inputValue());
  expect([near, far].map((hue) => Math.round(hue / 90))).toEqual(dir === "ltr" ? [1, 3] : [3, 1]);
  expect(await page.getByRole("textbox").inputValue()).not.toBe("#4460E6");
});

test.describe("color picker on touch screens", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 } });
  for (const inline of ["", "&inline"]) test(`each preset has 44px of its own${inline}`, async ({ page }) => {
    await open(page, `part=color${inline}`);
    if (!inline) await page.getByRole("button", { name: "Brand" }).tap();
    await expect(page.getByRole("option")).toHaveCount(6);
    await page.waitForTimeout(100);
    for (const [width, height] of await reach(page.getByRole("option"))) {
      expect(width).toBeGreaterThanOrEqual(43);
      expect(height).toBeGreaterThanOrEqual(43);
    }
  });
});

/* ---- Switch ---- */

for (const dir of ["ltr", "rtl"]) test(`a switch starts where the fields above it start, and its help where its label does: ${dir}`, async ({ page }) => {
  await open(page, `part=switch&dir=${dir}`);
  const starts = await page.evaluate((rtl) => {
    const start = (rect: DOMRect) => Math.round(rtl ? rect.right : rect.left);
    const text = (element: Element) => {
      const range = document.createRange();
      range.selectNodeContents([...element.childNodes].find((node) => node.nodeType === Node.TEXT_NODE)!);
      return start(range.getBoundingClientRect());
    };
    return {
      field: start(document.querySelector("input[type=text]")!.getBoundingClientRect()),
      tracks: [...document.querySelectorAll("[data-slot=switch-track]")].slice(0, 3).map((track) => start(track.getBoundingClientRect())),
      labels: [...document.querySelectorAll("[data-slot=switch]")].slice(1, 3).map(text),
      help: [...document.querySelectorAll("[slot=description]")].map(text),
    };
  }, dir === "rtl");
  expect(starts.tracks).toEqual([starts.field, starts.field, starts.field]);
  expect(starts.help).toHaveLength(2);
  expect(starts.help).toEqual(starts.labels);
});

test.describe("switch on touch screens", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 } });
  test("a switch without a label has 44px to press", async ({ page }) => {
    await open(page, "part=switch");
    for (const size of ["sm", "md", "lg"]) {
      // Alone, so that the area of the next one does not count.
      const target = page.locator("[data-slot=switch]", { has: page.getByRole("switch", { name: `Bare ${size}` }) });
      const at = await box(target);
      await page.touchscreen.tap(at.x + at.width / 2, at.y + at.height / 2 - 21);
      await expect(page.getByRole("switch", { name: `Bare ${size}` })).toBeChecked();
    }
  });
});

test.describe("options and boxes on touch screens", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 } });
  /** The height that presses a control, and whether every point of each drawn control presses that control. */
  const press = (page: Page, names: string[]) => page.evaluate((names) => names.map((name) => {
    const input = [...document.querySelectorAll<HTMLInputElement>("input")].find((each) => (each.getAttribute("aria-label") ?? each.closest("label")?.textContent) === name)!;
    const label = input.closest("label")!;
    label.scrollIntoView({ block: "center" });
    const box = label.getBoundingClientRect(), x = box.left + 8, middle = box.top + box.height / 2;
    const isHit = (y: number) => label.contains(document.elementFromPoint(x, y));
    let top = middle, bottom = middle;
    while (isHit(top - 0.5)) top -= 0.5;
    while (isHit(bottom + 0.5)) bottom += 0.5;
    return { height: Math.round(bottom - top), ownsItself: top <= box.top + 1 && bottom >= box.bottom - 1 };
  }), names);

  test("a switch and the options of a labelled group have 44px, and nothing covers a neighbour", async ({ page }) => {
    await open(page, "part=choices");
    const roomy = await press(page, ["Roomy a", "Roomy c", "Switch a"]);
    for (const each of roomy) { expect(each.height).toBeGreaterThanOrEqual(38); expect(each.ownsItself).toBe(true); }
    expect(roomy[0]!.height).toBeGreaterThanOrEqual(43);
    for (const each of await press(page, ["Plain a", "Plain b", "Plain c"])) { expect(each.height).toBeGreaterThanOrEqual(27); expect(each.ownsItself).toBe(true); }
    for (const each of await press(page, ["Bare a", "Bare b", "Bare c"])) { expect(each.height).toBeGreaterThanOrEqual(24); expect(each.ownsItself).toBe(true); }
  });
  test("a link in a description keeps its own press", async ({ page }) => {
    await open(page, "part=choices");
    for (const name of ["Help", "More"]) await page.getByRole("link", { name }).tap();
    await expect(page).toHaveURL(/#more$/);
    await expect(page.getByRole("radio", { name: "Roomy b" })).not.toBeChecked();
    await expect(page.getByRole("switch", { name: "Switch b" })).not.toBeChecked();
  });
});

/* ---- Sidebar ---- */

for (const theme of ["light", "dark"]) test(`a quiet count stays quiet on the current row: ${theme}`, async ({ page }) => {
  await open(page, `part=sidebar&theme=${theme}`);
  const looks = await page.locator("[data-slot=count-chip]").evaluateAll((chips) => chips.map((chip) => [getComputedStyle(chip).backgroundColor, getComputedStyle(chip).color]));
  expect(looks).toHaveLength(2);
  expect(looks[0]).toEqual(looks[1]);
});

/* ---- Segmented control ---- */

for (const dir of ["ltr", "rtl"]) for (const value of ["Overview", "Activity", "Documents", "Invoices", "Messages", "Settings"]) {
  test(`a scrolling segmented control shows its selected option clear of the fades: ${dir} ${value}`, async ({ page }) => {
    await open(page, `part=segments&dir=${dir}&value=${value}`);
    const track = page.locator("[data-slot=segmented-control]");
    await expect(track).toHaveAttribute("data-overflow");
    const room = await track.evaluate((element) => {
      const outer = element.getBoundingClientRect(), inner = element.querySelector("[data-selected=true]")!.getBoundingClientRect();
      const before = inner.left - outer.left, after = outer.right - inner.right;
      return getComputedStyle(element).direction === "rtl" ? { start: after, end: before } : { start: before, end: after };
    });
    // 24px of fade, at an edge that hides more; the first and last option lie at the edge itself.
    expect(room.start).toBeGreaterThanOrEqual(value === "Overview" ? 0 : 23);
    expect(room.end).toBeGreaterThanOrEqual(value === "Settings" ? 0 : 23);
  });
}

for (const dir of ["ltr", "rtl"]) test(`the selected segment stays in sight when a late font makes the options wider: ${dir}`, async ({ page }) => {
  await open(page, `part=segments&dir=${dir}&value=Messages`);
  const track = page.locator("[data-slot=segmented-control]");
  await expect(track).toHaveAttribute("data-overflow");
  const hidden = () => track.evaluate((element) => {
    const outer = element.getBoundingClientRect(), inner = element.querySelector("[data-selected=true]")!.getBoundingClientRect();
    return Math.max(0, outer.left - inner.left, inner.right - outer.right);
  });
  await expect.poll(hidden).toBe(0);
  await page.addStyleTag({ content: "[data-slot=segmented-control-option] { letter-spacing: 2px }" });
  await expect.poll(hidden).toBe(0);
  // Somebody who scrolled to look at the other options is left there.
  await track.evaluate((element) => { element.scrollLeft = 0; });
  await page.addStyleTag({ content: "[data-slot=segmented-control-option] { letter-spacing: 4px }" });
  await page.waitForTimeout(300);
  expect(await track.evaluate((element) => element.scrollLeft)).toBe(0);
});

test.describe("segmented control before scripts run", () => {
  test.use({ viewport: { width: 320, height: 400 } });
  const width = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth);

  test("does not push a narrow page wider, and can be scrolled", async ({ page }) => {
    await open(page, "part=segments&server&plain");
    expect(await width(page)).toBe(320);
    const track = page.locator("[data-slot=segmented-control]");
    expect(await track.evaluate((element) => { element.scrollLeft = 100; return element.scrollLeft; })).toBe(100);
  });

  for (const query of ["plain", "row", "value=Overview"]) test(`keeps its size when scripts arrive: ${query}`, async ({ page }) => {
    for (const size of [320, 900]) {
      await page.setViewportSize({ width: size, height: 400 });
      await open(page, `part=segments&server&${query}`);
      const track = page.locator("[data-slot=segmented-control]");
      const before = await box(track);
      await page.evaluate(() => window.hydrate());
      await expect(track).toHaveAttribute("data-pill");
      expect(await box(track)).toEqual(before);
      if (size === 900 && query !== "value=Overview") await expect(track).not.toHaveAttribute("data-overflow");
    }
  });
});

/* ---- Overlays drawn open in the page ---- */

test("inline overlays cover nothing, take no focus and keep working", async ({ page }) => {
  await open(page, "part=inline");
  const said = page.locator("output");
  expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
  const surfaces = page.locator("[data-slot=popover], [data-slot=menu-popover], [data-slot=dialog], [data-slot=sheet-panel]");
  await expect(surfaces).toHaveCount(4);
  const boxes = await surfaces.evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().toJSON() as DOMRect));
  // One under the other, in the order of the page.
  for (const [index, rect] of boxes.entries()) if (index) expect(rect.top).toBeGreaterThanOrEqual(boxes[index - 1]!.bottom);
  for (const name of ["Before", "After"]) {
    await page.getByRole("button", { name }).click();
    await expect(said).toHaveText(name.toLowerCase());
  }
  for (const [name, source] of [["Done", "popover"], ["Cancel", "dialog"], ["Close", "sheet"]] as const) {
    await page.getByRole("button", { name }).click();
    await expect(said).toHaveText(source);
  }
  await page.getByRole("menuitem", { name: "More" }).click();
  await expect(page.getByRole("menuitem", { name: "Inner" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("menuitem", { name: "First" }).click();
  await expect(said).toHaveText("menu");
  await expect(surfaces).toHaveCount(4);
});

/* ---- An app in a part of a page ---- */

/** What the app shows, and where its parts are. */
const layout = async (page: Page) => page.evaluate(() => {
  const shown = (selector: string) => { const element = document.querySelector<HTMLElement>(selector); return !!element && element.getBoundingClientRect().width > 1; };
  const column = document.querySelector("[data-testid=column]")!.getBoundingClientRect();
  const filter = [...document.querySelectorAll("button")].find((button) => button.textContent?.includes("Filter"))!;
  const content = document.querySelector("[data-slot=page-content]")!;
  return {
    back: shown("[data-slot=page-bar] a[aria-label]"),
    trail: shown("[data-slot=page-bar] nav"),
    actions: shown("[data-slot=page-bar-actions] button"),
    label: filter.querySelector("span:not([data-slot])")!.getBoundingClientRect().width > 1,
    barInset: parseFloat(getComputedStyle(document.querySelector("[data-slot=page-bar] > div")!).paddingInlineStart),
    contentInset: parseFloat(getComputedStyle(content).paddingInlineStart),
    fits: [...document.querySelectorAll("[data-slot=page-bar] button, [data-slot=page-bar] a")].every((element) => element.getBoundingClientRect().right <= column.right + 1),
  };
});
const PHONE = { back: true, trail: false, actions: false, label: false, barInset: 16, contentInset: 16, fits: true };
const TABLET = { ...PHONE, label: true };
const DESKTOP = { back: false, trail: true, actions: true, label: true, barInset: 24, contentInset: 24, fits: true };

for (const dir of ["ltr", "rtl"]) test.describe(`an app in a column: ${dir}`, () => {
  for (const [width, expected] of [[360, PHONE], [700, TABLET], [800, DESKTOP]] as const) {
    test(`in a KitViewportScope of ${width}px it follows the column`, async ({ page }) => {
      for (const window of [1280, 390]) {
        await page.setViewportSize({ width: window, height: 700 });
        await open(page, `part=column&dir=${dir}&scope&width=${width}`);
        await expect.poll(() => layout(page)).toEqual(expected);
      }
    });
    test(`without a scope it follows a window of ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 700 });
      await open(page, `part=column&dir=${dir}&width=${width}`);
      await expect.poll(() => layout(page)).toEqual(expected);
    });
  }
});

/* ---- Submenu keys and the image viewer go the way the part reads ---- */

for (const [dir, local] of [["ltr", "ltr"], ["rtl", "rtl"], ["ltr", "rtl"], ["rtl", "ltr"]] as const) {
  const forward = local === "ltr" ? "ArrowRight" : "ArrowLeft", back = local === "ltr" ? "ArrowLeft" : "ArrowRight";

  test(`the arrow that points to a submenu opens it: ${local} part of a ${dir} page`, async ({ page }) => {
    await open(page, `part=overlays&dir=${dir}&local=${local}`);
    await page.getByRole("button", { name: "Menu", exact: true }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("menuitem", { name: "First" })).toBeFocused();
    await page.keyboard.press("ArrowDown");
    const more = page.getByRole("menuitem", { name: "More" }), inner = page.getByRole("menuitem", { name: "Inner" });
    await expect(more).toBeFocused();
    await expect(more.locator("svg")).toHaveCSS("rotate", local === "rtl" ? "180deg" : /^(0deg|none)$/);
    await page.keyboard.press(back);
    await page.waitForTimeout(100);
    await expect(inner).toHaveCount(0);
    await expect(more).toBeFocused();
    await page.keyboard.press(forward);
    await expect(inner).toBeFocused();
    await page.keyboard.press(back);
    await expect(inner).toHaveCount(0);
    await expect(more).toBeFocused();
  });

  test(`the image viewer reads as the part it opens from: ${local} part of a ${dir} page`, async ({ page }) => {
    await open(page, `part=images&dir=${dir}&local=${local}`);
    await page.getByRole("button", { name: "Photos" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toHaveCSS("direction", local);
    const next = page.getByRole("button", { name: "Next", exact: true }), previous = page.getByRole("button", { name: "Previous", exact: true });
    const isNextRight = (await box(next)).x > (await box(previous)).x;
    expect(isNextRight).toBe(local === "ltr");
    await expect(next.locator("svg")).toHaveCSS("rotate", local === "rtl" ? "180deg" : /^(0deg|none)$/);
    await page.keyboard.press(forward);
    await expect(dialog.getByRole("img", { name: "Two" })).toBeVisible();
    await page.keyboard.press(back);
    await expect(dialog.getByRole("img", { name: "One" })).toBeVisible();
  });
}

/* ---- The frame of an app, its navigation and its panels stay in a viewport scope ---- */

test.describe("an app in a region", () => {
  test.use({ viewport: { width: 1280, height: 800 } });
  const inside = (outer: { x: number; y: number; width: number; height: number }, inner: typeof outer) => {
    expect(inner.x).toBeGreaterThanOrEqual(outer.x - 1);
    expect(inner.y).toBeGreaterThanOrEqual(outer.y - 1);
    expect(inner.x + inner.width).toBeLessThanOrEqual(outer.x + outer.width + 1);
    expect(inner.y + inner.height).toBeLessThanOrEqual(outer.y + outer.height + 1);
  };

  for (const dir of ["ltr", "rtl"]) test(`narrow: the navigation opens as a sheet inside it, ${dir}`, async ({ page }) => {
    await open(page, `part=app&scope&width=390&dir=${dir}`);
    await expect(page.locator("[data-slot=sidebar]")).toBeHidden();
    await page.getByRole("button", { name: "Open navigation" }).click();
    const panel = page.locator("[data-slot=sheet-panel]");
    await expect(panel.getByText("Orders")).toBeVisible();
    await page.waitForTimeout(600);
    const region = await box(page.getByTestId("region"));
    inside(region, await box(panel));
    inside(region, await box(page.locator("[data-slot=sheet-overlay]")));
    // The layer is on top and takes the pointer; a press beside the panel closes it.
    const place = await box(panel);
    const startsLeft = place.x - region.x < 30;
    await page.mouse.click(startsLeft ? region.x + region.width - 5 : region.x + 5, region.y + region.height / 2);
    await expect(panel).toHaveCount(0);
  });

  test("wide: the navigation stands beside the page, in a narrow window too", async ({ page }) => {
    await page.setViewportSize({ width: 700, height: 800 });
    await open(page, "part=app&scope&width=900");
    await expect(page.locator("[data-slot=sidebar]")).toBeVisible();
    await expect(page.getByRole("button", { name: "Open navigation" })).toBeHidden();
  });

  for (const query of ["", "&side=bottom", "&nonmodal", "&open"]) test(`a sheet opens inside it${query}`, async ({ page }) => {
    await open(page, `part=app&scope&width=390${query}`);
    if (query !== "&open") await page.getByRole("button", { name: "Sheet" }).click();
    const panel = page.locator("[data-slot=sheet-panel]");
    await expect(panel.getByText("Sheet title")).toBeVisible();
    await page.waitForTimeout(600);
    inside(await box(page.getByTestId("region")), await box(panel));
    await panel.getByRole("button", { name: "Done" }).click();
    await expect(panel).toHaveCount(0);
  });

  test("a responsive panel covers it, not the window", async ({ page }) => {
    await open(page, "part=app&scope&width=390");
    await page.getByRole("button", { name: "Panel", exact: true }).click();
    const panel = page.getByRole("dialog", { name: "Details" });
    await expect(panel).toBeVisible();
    expect(await box(panel)).toEqual(await box(page.getByTestId("region")));
    await page.keyboard.press("Escape");
    await expect(panel).toHaveCount(0);
  });

  test("without a scope all of it follows the window", async ({ page }) => {
    await open(page, "part=app&width=390");
    await expect(page.locator("[data-slot=sidebar]")).toBeVisible();
    await page.getByRole("button", { name: "Sheet" }).click();
    await page.waitForTimeout(600);
    const panel = await box(page.locator("[data-slot=sheet-panel]"));
    expect(panel.x + panel.width).toBeGreaterThan(1200);
  });
});

/* ---- Two months, a long accessory and a bare input in little room ---- */

for (const width of [320, 390, 600, 700, 1000]) for (const presets of ["", "&presets"]) test(`two months fit a ${width}px screen${presets}`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await open(page, `part=range${presets}`);
  const calendar = await box(page.locator("[data-slot=range-calendar]"));
  expect(calendar.x + calendar.width).toBeLessThanOrEqual(width - 16);
  if (width < 640) expect(calendar.width).toBe((await box(page.getByTestId("place"))).width - 32);
  const grids = await page.getByRole("grid").evaluateAll((all) => all.map((grid) => { const { left, right, top } = grid.getBoundingClientRect(); return { left, right, top }; }));
  expect(grids).toHaveLength(2);
  for (const grid of grids) { expect(grid.left).toBeGreaterThanOrEqual(15); expect(grid.right).toBeLessThanOrEqual(width - 15); }
  expect(grids[0]!.top === grids[1]!.top).toBe(width >= 600 && !(presets && width === 700));
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
});

for (const dir of ["ltr", "rtl"]) for (const width of [390, 900, 1400]) test(`a long accessory does not cover the buttons of the page bar: ${dir} ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 700 });
  await open(page, `part=accessory&dir=${dir}`);
  const bar = page.locator("[data-slot=page-bar]");
  await expect(bar.getByRole("button", { name: "New deal" })).toBeVisible();
  const accessory = await box(page.locator("[data-slot=page-bar-accessory]"));
  for (const name of ["New deal", "Help"]) {
    const button = bar.getByRole("button", { name });
    const place = await box(button);
    const isApart = accessory.x + accessory.width <= place.x || place.x + place.width <= accessory.x || accessory.y + accessory.height <= place.y || place.y + place.height <= accessory.y;
    expect(isApart, name).toBe(true);
    await button.click({ trial: true });
  }
  if (width === 1400) await expect(bar.getByRole("button", { name: "Refresh" })).toBeInViewport();
});

test.describe("on touch screens", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 700 } });
  test("a bare input takes a press 44px high with hasTouchArea, and looks the same", async ({ page }) => {
    await open(page, "part=input");
    const plain = page.getByLabel("Plain"), roomy = page.getByLabel("Roomy");
    const place = await box(roomy);
    expect({ width: place.width, height: place.height }).toEqual({ width: (await box(plain)).width, height: (await box(plain)).height });
    expect(place.height).toBe(32);
    for (const y of [place.y - 5, place.y + place.height + 5]) {
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      // A tap would be moved to the nearest field by the browser itself.
      await page.mouse.click(place.x + 50, y);
      await expect(roomy).toBeFocused();
    }
  });
});
