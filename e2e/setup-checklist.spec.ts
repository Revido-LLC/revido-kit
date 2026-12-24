import { expect, test } from "@playwright/test";

for (const theme of ["light", "dark"]) for (const width of [390, 1280]) {
  test(`setup checklist gives a step's text the room it needs, ${theme} ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`/examples.html?component=setup-checklist&theme=${theme}`);
    await expect(page.locator('[data-slot="setup-checklist-step"]').first()).toBeVisible();
    if (process.env.KIT_SHOTS) await page.screenshot({ path: `${process.env.KIT_SHOTS}/${info.title.replace(/\W+/g, "-")}.png`, fullPage: true });
    const steps = await page.locator('[data-slot="setup-checklist-step"][data-done="false"]').evaluateAll((rows) => rows.map((row) => {
      const [text, action] = Array.from(row.children, (child) => child.getBoundingClientRect());
      return { row: row.getBoundingClientRect().width, text: text!.width, under: action!.top >= text!.bottom, beside: action!.left >= text!.right };
    }));
    expect(steps.length).toBeGreaterThan(0);
    for (const step of steps) {
      if (width < 640) expect(step).toMatchObject({ under: true, text: step.row });
      else expect(step.beside).toBe(true);
    }
    // Labels longer than the row wrap.
    await page.locator('[data-slot="setup-checklist-step"][data-done="false"]').first().evaluate((step) => {
      const replaceText = (root: Element, text: string) => { (document.createTreeWalker(root, NodeFilter.SHOW_TEXT).nextNode() as Text).data = text; };
      replaceText(step.firstElementChild!, "Kundenkontenverknüpfungsbestätigungsübersicht einrichten");
      replaceText(step.lastElementChild!, "Verknüpfungen der Kundenkonten überprüfen und bestätigen");
    });
    if (process.env.KIT_SHOTS) await page.screenshot({ path: `${process.env.KIT_SHOTS}/long-${info.title.replace(/\W+/g, "-")}.png`, fullPage: true });
    // Nothing is clipped, and the page does not scroll sideways.
    const clipped = await page.locator('[data-slot="setup-checklist"]').evaluateAll((cards) => cards.flatMap((card) => {
      const edge = card.getBoundingClientRect();
      return Array.from(card.querySelectorAll<HTMLElement>("*")).filter((element) => {
        if (element.closest("svg") || !element.getClientRects().length) return false;
        const box = element.getBoundingClientRect();
        return box.right > edge.right + 0.5 || box.left < edge.left - 0.5 || (getComputedStyle(element).overflowX !== "visible" && element.scrollWidth > element.clientWidth + 1);
      }).map((element) => element.outerHTML.slice(0, 120));
    }));
    expect(clipped).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
