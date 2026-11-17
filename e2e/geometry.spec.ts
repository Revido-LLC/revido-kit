import { test, expect } from "@playwright/test";

/**
 * Class-string tests can't see a utility Tailwind dropped or padding applied twice; the
 * browser can. These are the sizes the Kit promises, measured in a real render.
 */
const CONTROL = { sm: 28, md: 32, lg: 40 } as const;

for (const theme of ["light", "dark"] as const) {
  test(`controls and rail items render at the Kit's sizes (${theme})`, async ({ page }) => {
    await page.goto(`/?geometry&theme=${theme}`);
    const box = async (sel: string) => (await page.locator(sel).first().boundingBox())!;
    for (const [size, px] of Object.entries(CONTROL)) {
      expect((await box(`[data-geometry="button-${size}"]`)).height, `Button ${size}`).toBe(px);
      expect((await box(`[data-geometry="input-${size}"]`)).height, `Input ${size}`).toBe(px);
      const icon = await box(`[data-geometry="button-${size === "md" ? "icon" : `icon-${size}`}"]`);
      expect([icon.width, icon.height], `icon Button ${size}`).toEqual([px, px]);
    }
    // The launcher is a large control from its content alone, its mark inset evenly.
    const launcher = await box('[data-geometry="launcher"]');
    const mark = await box('[data-geometry="launcher"] [data-slot="launcher-button-leading"]');
    expect(launcher.height).toBe(CONTROL.lg);
    expect(Math.round(mark.y - launcher.y)).toBe(Math.round(mark.x - launcher.x) - 0);
    expect(Math.round(launcher.y + launcher.height - (mark.y + mark.height))).toBe(Math.round(mark.y - launcher.y));
    // Floating, it must stay opaque in every state: hover tints layer over the fill, never replace it.
    await page.locator('[data-geometry="launcher"]').hover();
    const fill = await page.locator('[data-geometry="launcher"]').evaluate((el) => {
      // Paint the computed fill to a canvas and read the pixel: works for any colour syntax.
      const ctx = document.createElement("canvas").getContext("2d")!;
      ctx.fillStyle = getComputedStyle(el).backgroundColor;
      ctx.fillRect(0, 0, 1, 1);
      return { alpha: ctx.getImageData(0, 0, 1, 1).data[3] / 255, image: getComputedStyle(el).backgroundImage };
    });
    expect(fill.alpha, "launcher fill opacity on hover").toBe(1);
    expect(fill.image).toContain("gradient");
    // In the 48px rail an item is a square control, centred in the rail.
    const rail = await box('[data-slot="sidebar-panel"]');
    const item = await box('[data-slot="sidebar-item"]');
    expect(rail.width).toBe(48);
    expect([item.width, item.height]).toEqual([CONTROL.md, CONTROL.md]);
    expect(Math.round(item.x - rail.x)).toBe(Math.round(rail.x + rail.width - (item.x + item.width)));
  });
}

for (const theme of ["light", "dark"] as const) {
  test(`record rail shares geometry and empty tone (${theme})`, async ({ page }) => {
    await page.goto(`/?rail&theme=${theme}`);
    const result = await page.evaluate(() => {
      const rail = document.querySelector<HTMLElement>('[data-slot="record-rail"]')!;
      const main = document.querySelector<HTMLElement>('[data-slot="record-main-content"]')!;
      const box = (element: Element) => element.getBoundingClientRect();
      const x = (element: Element) => box(element).x;
      const children = (root: Element) => Array.from(root.children);
      const sections = (root: Element) => children(root).filter((item) => item.getAttribute("data-slot") === "record-section");
      const names = (root: Element) => sections(root).map((item) => item.querySelector('button[slot="trigger"]')?.textContent?.trim() ?? "");
      const dividers = (root: Element) => children(root).map((item) => Number.parseFloat(getComputedStyle(item).borderBlockStartWidth));
      const sectionBoxes = (root: Element) => sections(root).map((item) => ({ x: x(item), width: box(item).width }));
      const valueNodes = [
        ...rail.querySelectorAll('[data-slot="property-field"]:not([data-slot="record-section"] [data-slot="record-section"] *) > [data-slot="property-control"]'),
        ...rail.querySelectorAll('[data-slot="record-section"]:not([data-slot="record-section"] [data-slot="record-section"]) > [data-slot="disclosure"] [data-slot="property-select"][data-layout="field"] > button'),
        ...rail.querySelectorAll('[data-slot="stat-group"][data-layout="rows"] dd'),
      ];
      const rows = [...rail.querySelectorAll('[data-slot="property-field"]'), ...rail.querySelectorAll('[data-slot="stat-group"][data-layout="rows"] [data-slot="stat-group-item"]')].filter((item) => !item.closest('[data-slot="record-section"] [data-slot="record-section"]'));
      const chevrons = [...rail.querySelectorAll('[data-slot="property-control"] button svg.lucide-chevron-down')].map((item) => ({ width: box(item).width, height: box(item).height }));
      const empty = [...rail.querySelectorAll('[data-slot="property-value"][data-empty="true"], [data-slot="property-select"] button[data-empty="true"], [data-slot="property-link"] button[data-empty="true"], [data-slot="date-control"][data-empty="true"] [data-slot="date-trigger"], [data-slot="property-field"][data-empty="true"] button, [data-slot="stat-group-item"][data-empty="true"] dd')].map((item) => getComputedStyle(item).color);
      const set = getComputedStyle(rail.querySelector('[data-slot="property-value"]:not([data-empty])')!).color;
      return {
        railWidth: box(rail).width,
        railSections: sectionBoxes(rail), mainSections: sectionBoxes(main),
        railNames: names(rail), mainNames: names(main),
        railDividers: dividers(rail), mainDividers: dividers(main),
        nestedRail: x(rail.querySelector('[data-slot="record-section"] [data-slot="record-section"]')!),
        nestedMain: x(main.querySelector('[data-slot="record-section"] [data-slot="record-section"]')!),
        nestedRailDivider: getComputedStyle(rail.querySelector('[data-slot="record-section"] [data-slot="record-section"]')!).borderBlockStartWidth,
        nestedMainDivider: getComputedStyle(main.querySelector('[data-slot="record-section"] [data-slot="record-section"]')!).borderBlockStartWidth,
        values: valueNodes.map(x), rows: rows.map((item) => box(item).height), chevrons, empty, set,
      };
    });
    expect(result.railWidth).toBe(320);
    for (const side of ["rail", "main"] as const) {
      expect(result[`${side}Names`]).toEqual(["Direct", "Wrapped", "Nested host", "Fragment", "After plain"]);
      const boxes = result[`${side}Sections`];
      expect(boxes.every((item) => Math.abs(item.x - boxes[0]!.x) <= 0.5 && Math.abs(item.width - boxes[0]!.width) <= 0.5)).toBe(true);
      expect(result[`${side}Dividers`]).toEqual([0, 1, 1, 1, 1, 1]);
      expect(result[`nested${side === "rail" ? "Rail" : "Main"}`]).toBeGreaterThan(boxes[0]!.x);
      expect(result[`nested${side === "rail" ? "Rail" : "Main"}Divider`]).toBe("0px");
    }
    expect(result.values.length).toBeGreaterThanOrEqual(9);
    expect(result.values.every((value) => Math.abs(value - result.values[0]!) <= 0.5)).toBe(true);
    expect(result.chevrons.length).toBeGreaterThanOrEqual(3);
    expect(result.chevrons.every((icon) => icon.width === 14 && icon.height === 14)).toBe(true);
    expect(result.rows.length).toBeGreaterThanOrEqual(9);
    expect(result.rows.every((height) => height === 28)).toBe(true);
    expect(result.empty.length).toBeGreaterThanOrEqual(5);
    expect(new Set(result.empty).size, JSON.stringify(result.empty)).toBe(1);
    expect(result.empty[0]).not.toBe(result.set);
  });
}

for (const theme of ["light", "dark"] as const) {
  test(`banner callout centres one row and aligns its details with the title (${theme})`, async ({ page }) => {
    await page.goto(`/?geometry&theme=${theme}`);
    const r = await page.evaluate(() => {
      const root = document.querySelector<HTMLElement>('[data-geometry="callout-banner"]')!;
      const box = (sel: string) => root.querySelector(sel)!.getBoundingClientRect();
      const header = box('[data-slot="callout-header"]');
      const mid = (b: DOMRect) => b.y + b.height / 2;
      const icon = box('[data-slot="callout-lead"] svg');
      const title = box('[data-slot="callout-lead"] > [id]');
      const badge = box('[data-slot="badge"]');
      const buttons = [...root.querySelectorAll('[data-slot="callout-controls"] button')].map((b) => b.getBoundingClientRect());
      const panel = box('[data-slot="callout-panel"] > div');
      const style = getComputedStyle(root);
      const badgeBorder = getComputedStyle(root.querySelector('[data-slot="badge"]')!).borderTopColor;
      return {
        headerHeight: header.height, headerMid: mid(header),
        mids: [icon, title, badge, ...buttons].map(mid),
        badgeGap: badge.x - (title.x + title.width),
        panelX: panel.x, titleX: title.x,
        pad: [style.paddingTop, style.paddingBottom],
        badgeBorder,
      };
    });
    // One row: the tallest part is the 28px sm control, everything shares its centre line.
    expect(r.headerHeight).toBe(28);
    for (const m of r.mids) expect(Math.abs(m - r.headerMid)).toBeLessThanOrEqual(1);
    // The summary sits next to the title, not pushed to the far end beside the actions.
    expect(r.badgeGap).toBeLessThanOrEqual(8.5);
    expect(r.pad).toEqual(["8px", "8px"]);
    // Expanded details start under the title, not under the icon.
    expect(Math.abs(r.panelX - r.titleX)).toBeLessThanOrEqual(0.5);
    expect(r.badgeBorder).not.toBe("rgba(0, 0, 0, 0)");
  });
}
