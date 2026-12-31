import { test, expect } from "./test";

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
      // The line above each child: its own, or that of the section before it. A section draws both, so loose content keeps its own border.
      const dividers = (root: Element) => children(root).map((item) => Number.parseFloat(getComputedStyle(item).borderBlockStartWidth) + (item.previousElementSibling ? Number.parseFloat(getComputedStyle(item.previousElementSibling).borderBlockEndWidth) : 0));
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
      // Content start: the left edge of the first painted thing in a value, i.e. its first visible
      // text glyph or its first icon/switch track, whichever comes first in DOM order. The value
      // containers can share an x while their content sits at different insets.
      const contentStart = (value: Element) => {
        const walker = document.createTreeWalker(value, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          if (node instanceof Element) {
            if (node.matches("svg, [data-slot=switch-track]") && !node.closest(".sr-only")) return box(node).left;
          } else if (node.textContent?.trim() && !node.parentElement?.closest(".sr-only")) {
            const range = document.createRange();
            range.selectNodeContents(node);
            const first = Array.from(range.getClientRects()).find((rect) => rect.width > 0);
            if (first) return first.left;
          }
        }
        return Number.NaN;
      };
      const probe = document.createElement("div");
      probe.style.cssText = "position:absolute;width:var(--size-step-2)";
      document.body.append(probe);
      const insetToken = probe.getBoundingClientRect().width;
      probe.remove();
      const contentValues = valueNodes.map((node) => ({ value: node.closest('[data-slot="property-field"], [data-slot="stat-group-item"]')?.textContent?.trim().slice(0, 28) ?? node.tagName, inset: contentStart(node) - x(node) }));
      return {
        contentValues, insetToken,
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
    // Equal containers are not enough: the first painted thing inside every value starts at the one
    // rail inset (--size-step-2), measured from the value container.
    expect(result.insetToken).toBe(8);
    expect(result.contentValues.length).toBeGreaterThanOrEqual(15);
    const offenders = result.contentValues.filter((item) => Math.abs(item.inset - result.insetToken) > 0.5).map((item) => `${item.value}: +${item.inset}px`);
    expect(offenders, `values whose content does not start at +${result.insetToken}px`).toEqual([]);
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
      const icon = box('[data-slot="icon-tile"]');
      const title = box('[data-slot="card-title"]');
      const badge = box('[data-slot="badge"]');
      const buttons = [...root.querySelectorAll('[data-slot="callout-controls"] button')].map((b) => b.getBoundingClientRect());
      const panel = box('[data-slot="callout-panel"] > div');
      const style = getComputedStyle(root);
      return {
        headerHeight: header.height, headerMid: mid(header),
        mids: [icon, title, badge, ...buttons].map(mid),
        badgeGap: badge.x - (title.x + title.width),
        panelX: panel.x, titleX: title.x,
        pad: [style.paddingTop, style.paddingBottom],
      };
    });
    // One row: the tallest part is the 28px sm control, everything shares its centre line.
    expect(r.headerHeight).toBe(28);
    for (const m of r.mids) expect(Math.abs(m - r.headerMid)).toBeLessThanOrEqual(1);
    // The summary sits next to the title, not pushed to the far end beside the actions.
    expect(r.badgeGap).toBeLessThanOrEqual(8.5);
    expect(r.pad).toEqual(["12px", "12px"]);
    // Expanded details start under the title, not under the icon.
    expect(Math.abs(r.panelX - r.titleX)).toBeLessThanOrEqual(0.5);
  });
}

/** Rendered text geometry of a Disclosure fixture: glyph lines of an element's first text node, or none when absent. */
const DISCLOSURE_PROBES = `
  const lines = (element) => {
    if (!element) return [];
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.textContent.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      return Array.from(range.getClientRects()).filter((rect) => rect.width > 0);
    }
    return [];
  };
  const left = (element) => lines(element)[0]?.left ?? Number.NaN;
  const fixture = (name) => document.querySelector('[data-geometry="' + name + '"]');
`;

for (const theme of ["light", "dark"] as const) {
  test(`inset="none" disclosures nest as an outline: chevron at the edge, content under the title (${theme})`, async ({ page }) => {
    await page.goto(`/?disclosure&theme=${theme}`);
    const r = await page.evaluate(`(() => { ${DISCLOSURE_PROBES}
      const container = fixture("disclosure-container");
      const style = getComputedStyle(container);
      const titleLeft = (trigger) => { const t = trigger.querySelector('[data-slot="disclosure-title"]'); const range = document.createRange(); range.selectNodeContents(t); return range.getBoundingClientRect().left; };
      const triggers = Array.from(container.querySelectorAll('button[slot="trigger"]'));
      return {
        contentLeft: container.getBoundingClientRect().left + Number.parseFloat(style.borderInlineStartWidth) + Number.parseFloat(style.paddingInlineStart),
        chevrons: triggers.map((t) => t.querySelector("svg").getBoundingClientRect().left),
        titles: triggers.map(titleLeft),
        bodies: ["disclosure-body", "disclosure-nested-body"].map((name) => left(fixture(name))),
      };
    })()`) as { contentLeft: number; chevrons: number[]; titles: number[]; bodies: number[] };
    expect(r.chevrons).toHaveLength(2);
    expect(r.bodies).toHaveLength(2);
    const near = (a: number, b: number) => Math.abs(a - b) <= 0.5;
    const offenders = [
      ...(near(r.chevrons[0]!, r.contentLeft) ? [] : [`outer chevron at ${r.chevrons[0]}px, container content edge ${r.contentLeft}px`]),
      // The nested disclosure lives in the outer panel, so its chevron sits under the outer title.
      ...(near(r.chevrons[1]!, r.titles[0]!) ? [] : [`nested chevron at ${r.chevrons[1]}px, outer title at ${r.titles[0]}px`]),
      ...(near(r.bodies[0]!, r.titles[0]!) ? [] : [`outer panel content at ${r.bodies[0]}px, outer title at ${r.titles[0]}px`]),
      ...(near(r.bodies[1]!, r.titles[1]!) ? [] : [`nested panel content at ${r.bodies[1]}px, nested title at ${r.titles[1]}px`]),
    ];
    expect(offenders).toEqual([]);
  });

  test(`a collapsed disclosure inside an expanded one shows a closed chevron (${theme})`, async ({ page }) => {
    await page.goto(`/?disclosure&theme=${theme}`);
    // Collapse the nested one: its chevron must turn closed although its parent stays open.
    await page.getByRole("button", { name: "Entries" }).click();
    // Tailwind v4 rotate-* sets the individual CSS `rotate` property ("none" or "-90deg"), not `transform`.
    const angle = (name: string) => page.getByRole("button", { name }).locator('[data-slot="disclosure-chevron"]').evaluate((svg) => {
      const rotate = getComputedStyle(svg).rotate;
      return rotate === "none" ? 0 : Math.round(Number.parseFloat(rotate));
    });
    await expect.poll(() => angle("Entries")).toBe(-90);
    expect(await angle("Activity")).toBe(0);
  });

  test(`a disclosure description starts at the title text, outside the trigger (${theme})`, async ({ page }) => {
    await page.goto(`/?disclosure&theme=${theme}`);
    const r = await page.evaluate(`(() => { ${DISCLOSURE_PROBES}
      const root = fixture("disclosure-description");
      const trigger = root.querySelector('button[slot="trigger"]');
      const description = root.querySelector('[data-slot="disclosure-description"]');
      return {
        expanded: trigger.getAttribute("aria-expanded"),
        titleLeft: left(trigger.querySelector("span:nth-child(2)")),
        descriptionLeft: left(description),
        visible: (description?.getBoundingClientRect().height ?? 0) > 0,
        inTrigger: description ? trigger.contains(description) : false,
        triggerName: trigger.textContent,
        describedBy: document.getElementById(trigger.getAttribute("aria-describedby") ?? "")?.textContent ?? null,
      };
    })()`) as { expanded: string; titleLeft: number; descriptionLeft: number; visible: boolean; inTrigger: boolean; triggerName: string; describedBy: string | null };
    expect(r.expanded).toBe("false");
    expect(r.visible, "the description stays visible while collapsed").toBe(true);
    expect(r.inTrigger).toBe(false);
    expect(Math.abs(r.descriptionLeft - r.titleLeft) <= 0.5, `description text at ${r.descriptionLeft}px, title text at ${r.titleLeft}px`).toBe(true);
    expect(r.triggerName).not.toContain("Who signed off");
    expect(r.describedBy).toContain("Who signed off");
  });

  test(`the chevron sits on the first line of a wrapped title (${theme})`, async ({ page }) => {
    await page.goto(`/?disclosure&theme=${theme}`);
    const r = await page.evaluate(`(() => { ${DISCLOSURE_PROBES}
      const root = fixture("disclosure-wrapped");
      const title = lines(root.querySelector('button[slot="trigger"] > span:nth-child(2)'));
      const chevron = root.querySelector('button[slot="trigger"] svg').getBoundingClientRect();
      return { lineCount: title.length, first: { top: title[0].top, bottom: title[0].bottom }, centre: chevron.top + chevron.height / 2 };
    })()`) as { lineCount: number; first: { top: number; bottom: number }; centre: number };
    expect(r.lineCount, "the title wraps").toBeGreaterThanOrEqual(2);
    expect(r.centre >= r.first.top && r.centre <= r.first.bottom, `chevron centre ${r.centre}px, first line box ${r.first.top}-${r.first.bottom}px`).toBe(true);
  });
}
