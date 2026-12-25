import { expect, test, type Page } from "@playwright/test";

const strip = (page: Page) => page.locator("main [role=tablist]");
const tab = (page: Page, name: string) => strip(page).getByRole("tab", { name });
const visits = (page: Page) => page.evaluate(() => window.visits);
/** React Aria gives the strip its focus target in the last render after hydration. */
const hydrate = async (page: Page) => {
  await page.evaluate(() => window.hydrate());
  await expect(page.locator("main [data-slot=tab-list-frame][data-pill]")).toHaveCount(1);
  await expect(strip(page).locator('[role=tab][tabindex="0"]')).toHaveCount(1);
};

test.describe("link tabs on a server-rendered page", () => {
  test.use({ hasTouch: true });
  const messages: string[] = [];
  test.beforeEach(({ page }) => {
    messages.length = 0;
    page.on("console", (message) => { if (["error", "warning"].includes(message.type())) messages.push(message.text().split("\n")[0]!); });
    page.on("pageerror", (error) => messages.push(error.message));
  });
  test.afterEach(() => { expect(messages).toEqual([]); });

  for (const query of ["variant=primary", "variant=secondary", "variant=primary&strict", "variant=primary&plain"]) {
    test(`a press begun before hydration and ended after it navigates once, ${query}`, async ({ page }) => {
      await page.goto(`/tabs-hydration.html?${query}`);
      const url = page.url();
      const before = await strip(page).locator("[role=tab]").elementHandles();
      expect(before).toHaveLength(4);
      await tab(page, "issues").hover();
      await page.mouse.down();
      await hydrate(page);
      // The same elements, in the same order: the one under the finger is still there.
      expect(await strip(page).evaluate((list, tabs) => [...list.children].every((child, index) => child === tabs[index]), before)).toBe(true);
      await page.mouse.up();
      await expect(tab(page, "issues")).toHaveAttribute("aria-selected", "true");
      expect(await visits(page)).toEqual(["/issues"]);
      expect(page.url()).toBe(url);
    });
  }

  test("a press on More begun before hydration opens the menu, whose link navigates once", async ({ page }) => {
    await page.goto("/tabs-hydration.html");
    await tab(page, "More sections").hover();
    await page.mouse.down();
    await hydrate(page);
    await page.mouse.up();
    await page.getByRole("menuitem", { name: "Archive" }).click();
    await expect(page.getByRole("tabpanel")).toHaveText("archive panel");
    expect(await visits(page)).toEqual(["/archive"]);
  });

  test("focus from before hydration stays on its tab", async ({ page }) => {
    await page.goto("/tabs-hydration.html");
    await tab(page, "overview").focus();
    await hydrate(page);
    await expect(tab(page, "overview")).toBeFocused();
  });

  test("the arrow keys start from a tab focused before hydration", async ({ page }) => {
    await page.goto("/tabs-hydration.html");
    await tab(page, "issues").focus();
    await hydrate(page);
    await expect(tab(page, "issues")).toBeFocused();
    expect(await visits(page)).toEqual([]);
    await page.keyboard.press("ArrowRight");
    await expect(tab(page, "files")).toBeFocused();
    expect(await visits(page)).toEqual(["/files"]);
  });

  for (const [name, id] of [["native", "issues"], ["kit", "files"]] as const) {
    test(`a ${name} button inside a plain tab gets its press, the tab does not`, async ({ page }) => {
      await page.goto("/tabs-hydration.html?buttons");
      await hydrate(page);
      const button = page.getByRole("button", { name });
      await button.click();
      await button.tap();
      expect(await page.evaluate(() => window.buttonPresses)).toEqual([id, id]);
      expect(await visits(page)).toEqual([]);
      await expect(tab(page, "overview")).toHaveAttribute("aria-selected", "true");
    });
  }

  test("a press on a button inside a tab begun before hydration is not the tab's", async ({ page }) => {
    await page.goto("/tabs-hydration.html?buttons");
    await page.getByRole("button", { name: "native" }).hover();
    await page.mouse.down();
    await hydrate(page);
    await page.mouse.up();
    expect(await page.evaluate(() => window.buttonPresses)).toEqual(["issues"]);
    expect(await visits(page)).toEqual([]);
  });

  test("a press begun before hydration and released elsewhere does not count, and the next one navigates once", async ({ page }) => {
    await page.goto("/tabs-hydration.html");
    await tab(page, "issues").hover();
    await page.mouse.down();
    await hydrate(page);
    await page.mouse.move(5, 400);
    await page.mouse.up();
    expect(await visits(page)).toEqual([]);
    await tab(page, "issues").click();
    expect(await visits(page)).toEqual(["/issues"]);
  });

  test("a click that arrives after React Aria sent its own does not navigate again", async ({ page }) => {
    await page.goto("/tabs-hydration.html");
    await hydrate(page);
    // iOS Safari can send the click over 80 ms after the pointerup; by then React Aria has clicked the tab itself.
    // Here a pointerup of the test's own comes first, and the real mouse button goes up after that.
    await tab(page, "issues").hover();
    await page.mouse.down();
    await tab(page, "issues").evaluate((element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      const init = { bubbles: true, cancelable: true, pointerId: 1, pointerType: "mouse", button: 0, clientX: x + width / 2, clientY: y + height / 2 };
      element.dispatchEvent(new PointerEvent("pointerup", init));
    });
    await expect.poll(() => visits(page)).toEqual(["/issues"]);
    await page.mouse.up();
    await page.waitForTimeout(200);
    expect(await visits(page)).toEqual(["/issues"]);
  });

  test("a whole press, a tap, the arrow keys, Enter and the More menu each navigate once", async ({ page }) => {
    await page.goto("/tabs-hydration.html");
    await hydrate(page);
    await tab(page, "files").click();
    expect(await visits(page)).toEqual(["/files"]);
    await page.keyboard.press("Enter");
    expect(await visits(page)).toEqual(["/files", "/files"]);
    await tab(page, "overview").tap();
    await tab(page, "files").tap();
    expect(await visits(page)).toEqual(["/files", "/files", "/overview", "/files"]);
    await page.evaluate(() => { window.visits = []; });
    await page.keyboard.press("ArrowLeft");
    await expect(tab(page, "issues")).toBeFocused();
    await expect(tab(page, "issues")).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("tabpanel")).toHaveText("issues panel");
    expect(await visits(page)).toEqual(["/issues"]);
    await tab(page, "More sections").click();
    await page.getByRole("menuitem", { name: "Archive" }).click();
    await expect(page.getByRole("tabpanel")).toHaveText("archive panel");
    expect(await visits(page)).toEqual(["/issues", "/archive"]);
  });

  for (const how of ["ControlOrMeta", "middle"] as const) {
    test(`a ${how} press begun before hydration opens a new tab and leaves the page`, async ({ page, context }) => {
      await page.goto("/tabs-hydration.html");
      await tab(page, "issues").hover();
      const button = how === "middle" ? "middle" : "left";
      if (how !== "middle") await page.keyboard.down(how);
      const opened = context.waitForEvent("page");
      await page.mouse.down({ button });
      await hydrate(page);
      await page.mouse.up({ button });
      await (await opened).waitForURL("**/issues");
      if (how !== "middle") await page.keyboard.up(how);
      expect(await visits(page)).toEqual([]);
      await expect(tab(page, "overview")).toHaveAttribute("aria-selected", "true");
    });
  }

  test("a trailing tab focused before hydration that folds leaves one tab stop", { tag: "@webkit" }, async ({ page }) => {
    await page.setViewportSize({ width: 260, height: 600 });
    await page.goto("/tabs-hydration.html");
    await tab(page, "files").focus();
    await page.evaluate(() => window.hydrate());
    await expect(tab(page, "files")).toHaveCount(0);
    await page.waitForTimeout(500);
    await expect(strip(page).locator('[role=tab][tabindex="0"]')).toHaveCount(1);
  });

  test("a press on a Kit button inside a tab begun before hydration acts once, and is not the tab's", { tag: "@webkit" }, async ({ page }) => {
    // Room for all three tabs on an iPhone too, so none folds into More.
    await page.setViewportSize({ width: 800, height: 600 });
    await page.goto("/tabs-hydration.html?buttons");
    await page.getByRole("button", { name: "kit" }).hover();
    await page.mouse.down();
    await hydrate(page);
    await page.mouse.up();
    await expect.poll(() => page.evaluate(() => window.buttonPresses)).toEqual(["files"]);
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => window.buttonPresses)).toEqual(["files"]);
    expect(await visits(page)).toEqual([]);
    await expect(tab(page, "overview")).toHaveAttribute("aria-selected", "true");
  });

  test("a press on a disabled Kit button inside a tab begun before hydration does nothing", async ({ page }) => {
    await page.goto("/tabs-hydration.html?buttons&disabled");
    await page.getByRole("button", { name: "kit" }).hover();
    await page.mouse.down();
    await hydrate(page);
    await page.mouse.up();
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => window.buttonPresses)).toEqual([]);
    expect(await visits(page)).toEqual([]);
  });
});
