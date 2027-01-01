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
