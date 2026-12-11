import { expect, test, type Page } from "@playwright/test";

// A Select inside a Popover inside a record drawer (Peek): both overlays are portaled into the Peek panel. While the
// panel was `overflow: hidden` it stayed a scroll container, so an overlay box reaching past its bottom edge (React Aria
// measures a popover before placing it) let the listbox focus scroll the whole drawer: the popover left the screen and
// React Aria closed the list on that scroll (seen at 390x844). The panel must clip, never scroll.

async function openPicker(page: Page, viewport: { width: number; height: number }) {
  await page.setViewportSize(viewport);
  await page.goto("/drawer-overlay-scroll.html");
  const panel = page.locator('[data-slot="peek"]');
  await expect(panel).toBeVisible();
  await page.evaluate(() => {
    const peek = document.querySelector('[data-slot="peek"]')!;
    const w = window as unknown as { panelScrolls: number[] };
    w.panelScrolls = [];
    peek.addEventListener("scroll", () => w.panelScrolls.push(peek.scrollTop));
  });
  await page.getByTestId("chip").click();
  const popover = page.getByRole("dialog", { name: "SLA response clock" });
  await expect(popover).toBeVisible();
  await popover.getByRole("button", { name: /Choose an SLA priority/ }).click();
  await expect(page.getByRole("listbox")).toBeVisible();
  return { panel, popover };
}

const panelScrolls = (page: Page) => page.evaluate(() => (window as unknown as { panelScrolls: number[] }).panelScrolls);

for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
  test.describe(`${viewport.width}x${viewport.height}`, () => {
    test("opening a Select in a Popover in the drawer keeps the drawer, popover and list in place", async ({ page }) => {
      const { panel, popover } = await openPicker(page, viewport);
      await page.waitForTimeout(300);
      expect(await panel.evaluate((el) => el.scrollTop)).toBe(0);
      expect(await panelScrolls(page)).toEqual([]);
      await expect(popover).toBeInViewport();
      await expect(page.getByRole("option", { name: /P0/ })).toBeInViewport();
      await page.getByRole("option", { name: /P3/ }).click();
      await expect(popover.getByRole("button", { name: /P3/ })).toBeVisible();
    });

    test("an overlay box past the panel's bottom edge cannot make focus or scrollIntoView scroll the drawer", async ({ page }) => {
      const { panel } = await openPicker(page, viewport);
      const result = await page.evaluate(() => {
        const peek = document.querySelector<HTMLElement>('[data-slot="peek"]')!;
        // Stand-in for an overlay portaled into the panel in the frame before React Aria places it: still at its static
        // spot below the panel's bottom edge (the 390x844 bug measured scrollHeight 1165 against 844).
        const overlay = document.createElement("div");
        overlay.setAttribute("role", "listbox");
        overlay.tabIndex = -1;
        overlay.style.cssText = `position: absolute; top: ${peek.clientHeight}px; left: 0; width: 200px; height: 320px`;
        peek.appendChild(overlay);
        const overflowing = peek.scrollHeight > peek.clientHeight;
        overlay.focus();
        overlay.scrollIntoView({ block: "nearest" });
        peek.scrollTop = 200;
        const scrollTop = peek.scrollTop;
        overlay.remove();
        return { overflowing, scrollTop };
      });
      expect(result.overflowing).toBe(true);
      expect(result.scrollTop).toBe(0);
      expect(await panel.evaluate((el) => el.scrollTop)).toBe(0);
    });
  });
}
