import { test, expect, type Page } from "./test";

/** What only a browser can show about keyboard, high contrast and small targets. Every page here is the examples of one component. */
const open = async (page: Page, component: string, options = "") => {
  await page.goto(`/gallery.html?component=${component}${options}`);
  await page.locator("[data-example]").first().waitFor();
};

/** How many px around the middle of a control answer to it, along each axis. */
const hitSize = (page: Page, selector: string) => page.locator(selector).evaluateAll((elements) => elements.flatMap((element) => {
  element.scrollIntoView({ block: "center", inline: "center" });
  const box = element.getBoundingClientRect();
  if (!box.width || !box.height || element.matches(":disabled,[data-disabled]") || element.closest("[aria-hidden=true],[inert]")) return [];
  const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];
  const hit = (dx: number, dy: number) => { const at = document.elementFromPoint(x + dx, y + dy); return at !== null && (element.contains(at) || at.closest("label,[data-slot=field-touch-area]")?.contains(element) === true); };
  const run = (dx: number, dy: number) => { let steps = 0; while (steps < 120 && hit(dx * steps / 2, dy * steps / 2)) steps++; return steps / 2; };
  return [{ name: element.getAttribute("aria-label") ?? element.textContent, width: run(1, 0) + run(-1, 0), height: run(0, 1) + run(0, -1) }];
}));

test("arrow keys choose a segment, also right to left, and Tab stops once", async ({ page }) => {
  for (const [options, next] of [["", "ArrowRight"], ["&dir=rtl", "ArrowLeft"]] as const) {
    await open(page, "segmented-control", options);
    const group = page.getByRole("radiogroup").first();
    const radios = group.getByRole("radio");
    await group.locator("[role=radio][aria-checked=true]").focus();
    const before = await radios.evaluateAll((all) => all.findIndex((each) => each.getAttribute("aria-checked") === "true"));
    await page.keyboard.press(next);
    const after = await radios.evaluateAll((all) => [all.findIndex((each) => each.getAttribute("aria-checked") === "true"), all.indexOf(document.activeElement!)]);
    const expected = (before + 1) % await radios.count();
    expect(after).toEqual([expected, expected]);
    await page.keyboard.press("Tab");
    expect(await group.evaluate((element) => element.contains(document.activeElement))).toBe(false);
  }
});

for (const dir of ["ltr", "rtl"]) for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`a segmented control whose options get narrower, as when its font arrives, has no fade, ${dir}, motion ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await open(page, "segmented-control", `&dir=${dir}`);
    const group = page.getByRole("radiogroup").first();
    await group.getByRole("radio").last().click();
    const width = () => group.evaluate((track) => track.clientWidth);
    const before = await width();
    await group.evaluate((track) => { track.style.letterSpacing = "2px"; });
    await expect.poll(width).toBeGreaterThan(before);
    // The pill has to be under the wide option first, so that it sticks out when the option gets narrow again.
    await expect.poll(() => group.evaluate((track) => Math.abs(track.querySelector("[data-slot=segmented-control-indicator]")!.getBoundingClientRect().left - track.querySelector("[role=radio][aria-checked=true]")!.getBoundingClientRect().left))).toBeLessThan(1);
    await group.evaluate((track) => { track.style.letterSpacing = ""; });
    await expect.poll(width).toBe(before);
    // Longer than the pill needs to glide to its new place.
    await page.waitForTimeout(400);
    await expect(group).not.toHaveAttribute("data-overflow");
    expect(await group.evaluate((track) => getComputedStyle(track).maskImage)).toBe("none");
  });
}

test.describe("forced colors", () => {
  test.use({ contextOptions: { forcedColors: "active", reducedMotion: "reduce" } });

  const style = (page: Page, selector: string) => page.locator(selector).first().evaluate((element) => {
    const { backgroundColor, outlineStyle, outlineWidth, outlineColor } = getComputedStyle(element);
    const system = (color: string) => { const probe = document.body.appendChild(document.createElement("i")); probe.style.color = color; const value = getComputedStyle(probe).color; probe.remove(); return value; };
    return { background: backgroundColor, outline: outlineStyle === "none" ? 0 : Number.parseFloat(outlineWidth), outlineColor, Canvas: system("Canvas"), CanvasText: system("CanvasText"), Highlight: system("Highlight") };
  });

  test("a switch shows its track, its thumb and whether it is on", async ({ page }) => {
    await open(page, "switch");
    const thumb = await style(page, "[data-slot=switch-thumb]");
    expect(thumb.background).not.toBe(thumb.Canvas);
    const on = await style(page, "[data-selected] [data-slot=switch-track]");
    expect(on.background).toBe(on.Highlight);
    const off = await style(page, "label:not([data-selected]) [data-slot=switch-track]");
    expect(off.background).not.toBe(off.Highlight);
    expect(off.outline).toBe(1);
  });

  test("the chosen segment has an outline", async ({ page }) => {
    await open(page, "segmented-control");
    await expect.poll(() => page.getByRole("radiogroup").first().evaluate((group) => [group, ...group.querySelectorAll("*")].filter((element) => {
      const { outlineStyle, outlineWidth } = getComputedStyle(element);
      return outlineStyle === "solid" && outlineWidth === "2px";
    }).length)).toBe(1);
  });

  test("the bars of a chart keep their own colors", async ({ page }) => {
    await open(page, "stacked-bar-chart");
    const colors = await page.locator("[data-slot=stacked-bar-chart-bar]").evaluateAll((bars) => new Set(bars.map((element) => getComputedStyle(element).backgroundColor)).size);
    expect(colors).toBeGreaterThan(1);
  });
});

test("a board shows its whole focus ring", async ({ page }) => {
  for (const options of ["", "&theme=dark&dir=rtl"]) {
    await open(page, "kanban", options);
    const ring = await page.locator("[data-slot=kanban-viewport] > [data-slot=kanban-board]").first().evaluate((board) => {
      (board as HTMLElement).focus({ focusVisible: true } as FocusOptions);
      const viewport = board.parentElement!;
      const { boxShadow, position, top, left } = getComputedStyle(viewport, "::after");
      return { boxShadow, position, top, left };
    });
    expect(ring.boxShadow).toMatch(/2px.* inset/);
    expect(ring).toMatchObject({ position: "absolute", top: "0px", left: "0px" });
  }
});

test("small marks are at least 24px to press with a mouse", async ({ page }) => {
  for (const [component, selector] of [
    ["stacked-bar-chart", "[data-slot=stacked-bar-chart] :is(button,a[href])"],
    ["grouped-bar-chart", "[data-slot=grouped-bar-chart] :is(button,a[href])"],
    ["conversation", "[data-slot=conversation-outline] button"],
    ["date-picker", "[role=spinbutton]"],
    ["chip", "button"],
    ["filter-bar", "[data-slot=filter-bar] button"],
  ] as const) {
    await open(page, component);
    const sizes = await hitSize(page, selector);
    expect(sizes.length, component).toBeGreaterThan(0);
    expect(sizes.filter(({ width, height }) => width < 23.5 || height < 23.5), component).toEqual([]);
  }
});

test.describe("touch", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test("fields, links in a trail and days are 44px high to press", async ({ page }) => {
    for (const [component, selector] of [
      ["combobox", "input"],
      ["multi-combobox", "input"],
      ["number-field", "input"],
      ["search-field", "input"],
      ["phone-field", "input"],
      ["select", "button"],
      ["breadcrumbs", "a[href]"],
    ] as const) {
      await open(page, component);
      const sizes = await hitSize(page, selector);
      expect(sizes.length, component).toBeGreaterThan(0);
      expect(sizes.filter(({ height }) => height < 42), component).toEqual([]);
    }
    await open(page, "calendar");
    const day = await hitSize(page, "[data-example]:first-of-type [role=gridcell] [role=button]");
    expect(day.filter(({ width, height }) => width < 43 || height < 43)).toEqual([]);
  });

  test("a tap above the frame of a field types in it, and the frame keeps its height", async ({ page }) => {
    await open(page, "phone-field");
    const input = page.locator("[data-example] input").first();
    const frame = (await input.evaluateHandle((element) => element.closest("[role=group]")!)).asElement()!;
    await frame.scrollIntoViewIfNeeded();
    const [box, outer] = [(await input.boundingBox())!, (await frame.boundingBox())!];
    expect(outer.height).toBe(32);
    await page.touchscreen.tap(box.x + box.width / 2, outer.y - 4);
    await expect(input).toBeFocused();
  });
});

test("every hidden header cell has a name and nothing scrolls out of reach", async ({ page }) => {
  for (const options of ["", "&dir=rtl"]) {
    await open(page, "data-table", options);
    expect(await page.getByRole("columnheader").evaluateAll((cells) => cells.filter((cell) => !cell.textContent?.trim() && !cell.querySelector("[aria-label],input")).length)).toBe(0);
    // Out of sight, the header of a stacked table may not be a scroll area: nothing in it takes focus.
    expect(await page.locator("thead > tr").evaluateAll((rows) => rows.filter((row) => row.scrollWidth > row.clientWidth + 1 && getComputedStyle(row).overflowX === "auto" && !row.matches(":focus-within")).length)).toBe(0);
  }
});

test("a value in a narrow stat card gets smaller and stays on one line", async ({ page }) => {
  await open(page, "stat-card");
  const value = page.locator("[data-slot=stat-card-value]").first();
  const at = (width: number, text = "€1.284.500,00") => value.evaluate(async (element, [width, text]) => {
    element.textContent = text;
    (element.closest("[data-slot=stat-card]") as HTMLElement).style.width = `${width}px`;
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const range = document.createRange();
    range.selectNodeContents(element);
    return { size: Number.parseFloat(getComputedStyle(element).fontSize), lines: new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size, fits: element.scrollWidth <= element.clientWidth };
  }, [width, text] as const);
  const wide = await at(320);
  const narrow = await at(150);
  expect(wide).toMatchObject({ lines: 1, fits: true });
  expect(narrow).toMatchObject({ lines: 1, fits: true });
  expect(narrow.size).toBeLessThan(wide.size);
  expect((await at(320)).size).toBe(wide.size);
  // Words wrap at their spaces as before, at full size.
  expect(await at(150, "Waiting for a reply")).toMatchObject({ size: wide.size, lines: 2 });
});

test("a narrow page bar gives its buttons a row instead of cutting them off", async ({ page }) => {
  for (const options of ["", "&dir=rtl"]) {
    await open(page, "page", options);
    const bar = page.locator("[data-slot=page-bar][data-has-actions]").first();
    const cutOff = (width: number) => bar.evaluate(async (element, width) => {
      (element as HTMLElement).style.width = `${width}px`;
      const slot = element.querySelector("[data-slot=page-bar-actions]")!;
      if (slot.childElementCount === 1 && !slot.querySelector("[data-more]")) for (const name of ["Share with team", "Export as file"]) {
        const button = slot.appendChild(document.createElement("button"));
        button.textContent = name; button.dataset.more = ""; button.style.whiteSpace = "nowrap";
      }
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const box = element.getBoundingClientRect();
      const buttons = [...element.querySelectorAll("button,a[href]")].map((button) => button.getBoundingClientRect()).filter((each) => each.width);
      return { height: Math.round(box.height), count: buttons.filter((each) => each.left < box.left - 1 || each.right > box.right + 1 || each.bottom > box.bottom + 1).length, isScrolling: slot.scrollWidth > slot.clientWidth + 1 };
    }, width);
    expect(await cutOff(900)).toEqual({ height: 45, count: 0, isScrolling: false });
    const narrow = await cutOff(340);
    expect(narrow).toMatchObject({ count: 0, isScrolling: false });
    expect(narrow.height).toBeGreaterThan(45);
  }
});

test("examples fit a phone of 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const component of ["steps", "callout", "phone-field", "textarea", "command", "switch", "tabs", "stat-group", "toolbar"]) {
    await open(page, component);
    expect(await page.locator("[data-example]").evaluateAll((all) => all.filter((each) => each.scrollWidth > each.clientWidth + 8).map((each) => (each as HTMLElement).dataset.example)), component).toEqual([]);
  }
});
