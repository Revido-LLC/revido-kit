import { expect, test, type Page } from "./test";

const VIEWPORTS = [
  { width: 375, height: 740 },
  { width: 768, height: 900 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
];

async function openPeek(page: Page, viewport: { width: number; height: number }, query = "") {
  await page.setViewportSize(viewport);
  await page.goto(`/peek-focus.html${query}`);
  await page.getByTestId("opener").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator('[data-slot="peek"]')).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.activeElement?.closest('[data-slot="peek"]') !== null)).toBe(true);
}

/** Where focus is, and whether that element sits under the Peek, from its start to its centre. */
async function focusReport(page: Page) {
  return page.evaluate(() => {
    const active = document.activeElement as HTMLElement | null;
    const peek = document.querySelector('[data-slot="peek"]');
    const box = active?.getBoundingClientRect();
    const isUnder = (x: number) => !!box && !!peek?.contains(document.elementFromPoint(x, box.top + box.height / 2));
    return {
      tag: active?.tagName ?? "none",
      label: active?.getAttribute("aria-label") ?? active?.textContent?.trim() ?? "",
      inPeek: !!active && !!peek?.contains(active),
      covered: !!active && !peek?.contains(active) && !!box && isUnder(box.left + 1) && isUnder(box.left + box.width / 2),
    };
  });
}

async function focusPeekEdge(page: Page, edge: "first" | "last") {
  await page.evaluate((which) => {
    const peek = document.querySelector('[data-slot="peek"]')!;
    const items = Array.from(peek.querySelectorAll<HTMLElement>('button,a[href],input,[tabindex="0"]')).filter((el) => el.tabIndex >= 0);
    (which === "first" ? items[0]! : items[items.length - 1]!).focus();
  }, edge);
}

for (const viewport of VIEWPORTS) {
  test.describe(`${viewport.width}x${viewport.height}`, () => {
    test("30 Tab presses from the last control never reach a covered element or BODY", async ({ page }) => {
      await openPeek(page, viewport);
      await focusPeekEdge(page, "last");
      for (let press = 0; press < 30; press += 1) {
        await page.keyboard.press("Tab");
        const report = await focusReport(page);
        expect(report.tag, `Tab ${press + 1}`).not.toBe("BODY");
        expect(report.covered, `Tab ${press + 1} landed on covered "${report.label}"`).toBe(false);
      }
    });

    test("30 Shift+Tab presses from the first control never reach a covered element or BODY", async ({ page }) => {
      await openPeek(page, viewport);
      await focusPeekEdge(page, "first");
      for (let press = 0; press < 30; press += 1) {
        await page.keyboard.press("Shift+Tab");
        const report = await focusReport(page);
        expect(report.tag, `Shift+Tab ${press + 1}`).not.toBe("BODY");
        expect(report.covered, `Shift+Tab ${press + 1} landed on covered "${report.label}"`).toBe(false);
      }
    });

    test("Escape and Close return focus to a visible opener", async ({ page }) => {
      for (const close of ["Escape", "button"] as const) {
        await openPeek(page, viewport);
        if (close === "Escape") await page.keyboard.press("Escape");
        else await page.locator('[data-slot="peek"]').getByRole("button", { name: "Close" }).click();
        await expect(page.locator('[data-slot="peek"]')).toHaveCount(0);
        expect(await page.evaluate(() => document.activeElement === document.querySelector('[data-testid="opener"]'))).toBe(true);
        await expect(page.getByTestId("opener")).toBeVisible();
      }
    });
  });
}

test("a partial-width Peek sends Tab from its last control to the opener and leaves the visible page reachable", async ({ page }) => {
  await openPeek(page, { width: 1440, height: 900 });
  const dialog = page.getByRole("dialog", { name: "Record" });
  expect(await dialog.getAttribute("aria-modal")).toBeNull();
  await focusPeekEdge(page, "last");
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => document.activeElement === document.querySelector('[data-testid="opener"]'))).toBe(true);
  // Controls under the Peek are inert; controls beside it are not. One cut by its edge has a test of its own.
  const inert = await page.evaluate(() => {
    const panel = document.querySelector<HTMLElement>('[data-slot="peek"]')!;
    const peek = { left: panel.offsetLeft, bottom: panel.offsetTop + panel.offsetHeight };
    const controls = Array.from(document.querySelectorAll<HTMLElement>("main a, main button, header button, header input"));
    return controls.filter((el) => el.getBoundingClientRect().left >= peek.left || el.getBoundingClientRect().right <= peek.left).map((el) => {
      const box = el.getBoundingClientRect();
      const under = box.left >= peek.left && box.top + box.height / 2 <= peek.bottom;
      return { under, inert: el.hasAttribute("inert") };
    });
  });
  expect(inert.some((c) => c.under)).toBe(true);
  expect(inert.some((c) => !c.under)).toBe(true);
  for (const control of inert) expect(control.inert, JSON.stringify(inert.filter((c) => c.inert !== c.under))).toBe(control.under);
});

for (const viewport of [VIEWPORTS[0]!, VIEWPORTS[3]!]) {
  test(`full-width Peek is modal at ${viewport.width}px: inert app, wrapped Tab, no resize stop`, async ({ page }) => {
    await openPeek(page, viewport, viewport.width > 500 ? "?expanded=1" : "");
    const dialog = page.getByRole("dialog", { name: "Record" });
    await expect(dialog).toHaveAttribute("aria-modal", "true");
    const width = await page.locator('[data-slot="peek"]').evaluate((el) => el.getBoundingClientRect().width);
    // As wide as the viewport allows: the Peek floats, inset 12px (--drawer-inset) from both edges, even expanded.
    expect(width).toBeGreaterThanOrEqual(viewport.width - 24 - 2);
    // Everything outside the Peek is inert.
    expect(await page.evaluate(() => Array.from(document.body.children).filter((el) => !el.contains(document.querySelector('[data-slot="peek"]')) && !["SCRIPT", "STYLE"].includes(el.tagName)).every((el) => el.hasAttribute("inert")))).toBe(true);
    // Resize handle is out of the tab order.
    const handle = page.locator('[data-slot="peek-resize"]');
    expect(await handle.count() === 0 || (await handle.getAttribute("tabindex")) === "-1").toBe(true);
    // Tab wraps last -> first and Shift+Tab first -> last.
    await focusPeekEdge(page, "last");
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => { const peek = document.querySelector('[data-slot="peek"]')!; const items = Array.from(peek.querySelectorAll<HTMLElement>('button,a[href],input,[tabindex="0"]')).filter((el) => el.tabIndex >= 0); return document.activeElement === items[0]; })).toBe(true);
    await page.keyboard.press("Shift+Tab");
    expect(await page.evaluate(() => { const peek = document.querySelector('[data-slot="peek"]')!; const items = Array.from(peek.querySelectorAll<HTMLElement>('button,a[href],input,[tabindex="0"]')).filter((el) => el.tabIndex >= 0); return document.activeElement === items[items.length - 1]; })).toBe(true);
    // Escape returns focus to the opener, and the app is interactive again.
    await page.keyboard.press("Escape");
    await expect(page.locator('[data-slot="peek"]')).toHaveCount(0);
    expect(await page.evaluate(() => document.activeElement === document.querySelector('[data-testid="opener"]'))).toBe(true);
    expect(await page.evaluate(() => document.querySelectorAll("[inert]").length)).toBe(0);
  });
}

test("a page-wide list stays usable beside a Peek that is open from the start", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/peek-focus.html?list=1");
  const peek = page.locator('[data-slot="peek"]');
  await expect(peek).toBeVisible();
  // The containment has run: a control wholly under the Peek is out of reach.
  await expect(page.locator("[data-peek-inert]")).not.toHaveCount(0);
  const list = page.getByRole("grid", { name: "Records" });
  // Its place once it has slid in.
  const edge = await peek.evaluate((element) => (element as HTMLElement).offsetLeft);
  const box = (await list.boundingBox())!;
  expect(box.x + box.width / 2, "the middle of the list is under the Peek").toBeGreaterThan(edge);
  // The list itself at first, and each row once it has had focus.
  for (const [name, opened] of [["two", "Draft, two"], ["one", "Draft, two, one"], ["one", "Draft, two, one, one"]] as const) {
    await list.getByText(`Record ${name}`).click();
    await expect(page.getByTestId("status")).toHaveText(opened);
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  }
  await page.getByRole("textbox", { name: "Filter" }).click({ position: { x: 20, y: 5 } });
  await page.keyboard.type("ada");
  await expect(page.getByRole("textbox", { name: "Filter" })).toHaveValue("ada");
  await page.keyboard.press("Tab");
  await expect(list.getByRole("row", { name: "Record one" })).toBeFocused();
});

test("Tab goes from a list at the end of the page into the Peek, and back to its row", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/peek-focus.html?list=last");
  const row = page.getByRole("grid", { name: "Records" }).getByRole("row", { name: "Record one" });
  await expect(page.locator("[data-peek-inert]")).not.toHaveCount(0);
  await row.getByText("Record one").click();
  await expect(row).toBeFocused();
  for (let round = 0; round < 2; round += 1) {
    await page.keyboard.press("Tab");
    expect((await focusReport(page)).inPeek, `round ${round + 1}`).toBe(true);
    await row.focus();
  }
  await page.keyboard.press("Shift+Tab");
  await expect(page.getByRole("textbox", { name: "Filter" })).toBeFocused();
});

test("Tab that picks a choice which closes the Peek does not lose the focus", async ({ page }) => {
  await openPeek(page, { width: 1440, height: 900 }, "?end=page-combo");
  const field = page.getByRole("combobox", { name: "Owner" });
  await field.click();
  await page.keyboard.type("be");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Tab");
  await expect(page.locator('[data-slot="peek"]')).toHaveCount(0);
  await expect(field).toHaveValue("Ben");
  await expect(field).toBeFocused();
});

for (const width of [375, 1440]) test(`Tab from a ComboBox at the end of the Peek takes the marked choice along at ${width}px`, async ({ page }) => {
  await openPeek(page, { width, height: 900 }, "?end=combo");
  const field = page.getByRole("combobox", { name: "Owner" });
  await field.click();
  await page.keyboard.type("be");
  await page.keyboard.press("ArrowDown");
  await expect(field).toHaveAttribute("aria-activedescendant", /.+/);
  await page.keyboard.press("Tab");
  await expect(page.getByTestId("status")).toHaveText("Owner ben");
  await expect(field).toHaveValue("Ben");
  await expect(field).not.toBeFocused();
  const report = await focusReport(page);
  expect([report.tag === "BODY", report.covered]).toEqual([false, false]);
});

test("resize handle: separator semantics, next to the Peek in tab order, arrows change width", async ({ page }) => {
  await openPeek(page, { width: 1440, height: 900 });
  const handle = page.getByRole("separator", { name: "Resize peek" });
  for (const attribute of ["aria-orientation", "aria-valuenow", "aria-valuemin", "aria-valuemax", "aria-controls"]) {
    expect(await handle.getAttribute(attribute), attribute).not.toBeNull();
  }
  const controls = await handle.getAttribute("aria-controls");
  expect(await page.locator('[data-slot="peek"]').getAttribute("id")).toBe(controls);
  // The handle is the Peek's first tab stop, right next to the Peek.
  expect(await page.evaluate(() => document.querySelector('[data-slot="peek"]')!.querySelector<HTMLElement>('[tabindex="0"],button,a[href],input')!.getAttribute('data-slot'))).toBe("peek-resize");
  await handle.focus();
  const before = Number(await handle.getAttribute("aria-valuenow"));
  await page.keyboard.press("ArrowLeft");
  await expect.poll(async () => Number(await handle.getAttribute("aria-valuenow"))).toBeGreaterThan(before);
  const grown = Number(await handle.getAttribute("aria-valuenow"));
  await page.keyboard.press("ArrowRight");
  await expect.poll(async () => Number(await handle.getAttribute("aria-valuenow"))).toBeLessThan(grown);
  expect(await page.locator('[data-slot="peek"]').evaluate((el) => Math.round(el.getBoundingClientRect().width))).toBeCloseTo(Number(await handle.getAttribute("aria-valuenow")), -1);
});

/** Where focus is, relative to the Peek and to a dialog layered above it. */
const focusIn = (page: Page, selector: string) =>
  page.evaluate((sel) => !!document.activeElement?.closest(sel), selector);

for (const viewport of VIEWPORTS) {
  test.describe(`overlays above the Peek at ${viewport.width}x${viewport.height}`, () => {
    test("a Dialog opened from inside the Peek can be confirmed and keeps focus", async ({ page }) => {
      await openPeek(page, viewport);
      await page.getByRole("button", { name: "Move to PO Review" }).click();
      const dialog = page.getByRole("alertdialog", { name: "Move to PO Review?" });
      await expect(dialog).toBeVisible();
      await expect.poll(() => focusIn(page, '[role="alertdialog"]')).toBe(true);
      // Let the Peek re-evaluate what it covers after the dialog mounted.
      await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      expect(await page.evaluate(() => document.querySelectorAll('[role="alertdialog"] [inert], [role="alertdialog"][inert], [data-slot="dialog-overlay"][inert]').length)).toBe(0);
      // Tab inside the dialog must stay in the dialog (the Peek must not steal it).
      for (let press = 0; press < 6; press += 1) {
        await page.keyboard.press("Tab");
        expect(await focusIn(page, '[role="alertdialog"]'), `Tab ${press + 1}`).toBe(true);
      }
      for (let press = 0; press < 6; press += 1) {
        await page.keyboard.press("Shift+Tab");
        expect(await focusIn(page, '[role="alertdialog"]'), `Shift+Tab ${press + 1}`).toBe(true);
      }
      await dialog.getByRole("button", { name: "Confirm move" }).click();
      await expect(dialog).toHaveCount(0);
      await expect(page.getByTestId("status")).toHaveText("PO Review");
      // Focus returns into the Peek, which is still open.
      await expect.poll(() => focusIn(page, '[data-slot="peek"]')).toBe(true);
      await expect(page.locator('[data-slot="peek"]')).toBeVisible();
    });

    test("Escape closes only the dialog, then focus is back in the Peek", async ({ page }) => {
      await openPeek(page, viewport);
      await page.getByRole("button", { name: "Move to PO Review" }).click();
      await expect(page.getByRole("alertdialog")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.getByRole("alertdialog")).toHaveCount(0);
      await expect(page.locator('[data-slot="peek"]')).toBeVisible();
      await expect.poll(() => focusIn(page, '[data-slot="peek"]')).toBe(true);
    });

    test("a layer portaled to <body> above the Peek stays interactive over the covered region", async ({ page }) => {
      await openPeek(page, viewport);
      await page.getByRole("button", { name: "Open layer" }).click();
      const action = page.getByRole("button", { name: "Layer action" });
      await expect(action).toBeVisible();
      await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      expect(await action.evaluate((element) => element.closest("[inert]") !== null)).toBe(false);
      await action.click();
      await expect(page.getByTestId("status")).toHaveText("Layer used");
    });

    for (const place of ["app", "body", "late"]) {
      test(`the action of a toast works over the Peek, with the Toaster in place "${place}"`, async ({ page }) => {
        await openPeek(page, viewport, `?toaster=${place}`);
        await page.getByRole("button", { name: "Change status" }).click();
        await page.getByRole("button", { name: "Undo" }).click();
        await expect(page.getByTestId("status")).toHaveText("Undone");
        await expect(page.locator('[data-slot="peek"]')).toBeVisible();
        // The page itself stays out of reach where the Peek covers all of it.
        if (viewport.width < 768 && place === "late") expect(await page.getByTestId("added").evaluate((node) => node.closest("[inert]") !== null)).toBe(true);
        if (viewport.width < 768) expect(await page.getByTestId("opener").evaluate((node) => node.closest("[inert]") !== null)).toBe(true);
      });
    }

    test("a Menu opened from inside the Peek can pick an item", async ({ page }) => {
      await openPeek(page, viewport);
      await page.getByRole("button", { name: "Actions" }).click();
      await page.getByRole("menuitem", { name: "Escalate" }).click();
      await expect(page.getByTestId("status")).toHaveText("Escalated");
      await expect(page.locator('[data-slot="peek"]')).toBeVisible();
    });

    test("a Select opened from inside the Peek can pick an option", async ({ page }) => {
      await openPeek(page, viewport);
      await page.getByRole("button", { name: /Stage/ }).click();
      await page.getByRole("option", { name: "Beta" }).click();
      await expect(page.getByTestId("status")).toHaveText("Stage beta");
      await expect(page.locator('[data-slot="peek"]')).toBeVisible();
    });
  });
}
