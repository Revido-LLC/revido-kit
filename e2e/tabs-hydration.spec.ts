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

/** Room for every tab of the three, so none folds into More on an iPhone either. */
const WIDE = { width: 800, height: 600 };

const NO_WEBKIT_CTRL = "WebKit on Linux opens no new tab for a Control-click React Aria passes on, hydrated page or not.";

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
      await page.setViewportSize(WIDE);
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
    await page.setViewportSize(WIDE);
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
    test(`a ${how} press begun before hydration opens a new tab and leaves the page`, async ({ page, context, browserName }) => {
      test.skip(how === "ControlOrMeta" && browserName === "webkit", NO_WEBKIT_CTRL);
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

  test.describe("on a phone-wide strip of twenty", () => {
    test.use({ viewport: { width: 393, height: 659 } });
    const exact = (page: Page, name: string) => strip(page).getByRole("tab", { name, exact: true });

    /** Hydrates and waits for the tab to fold. The strip has no focus target while a folded tab keeps its focus. */
    const fold = async (page: Page, name: string) => {
      await page.evaluate(() => window.hydrate());
      await expect(exact(page, name)).toHaveCount(0);
    };
    /** Holds the mouse on a tab of the server-rendered strip while the page hydrates and the tab folds into More. */
    const pressThroughFolding = async (page: Page, name: string) => {
      await exact(page, name).hover();
      await page.mouse.down();
      await fold(page, name);
      await page.mouse.up();
    };

    // `s8` is still on screen before hydration; `s16` has to be scrolled to.
    for (const [query, name] of [["many", "s8"], ["many", "s16"], ["many&strict", "s8"], ["many&plain", "s8"]] as const) {
      test(`a press on a tab that folds into More navigates once, ${query} ${name}`, async ({ page }) => {
        await page.goto(`/tabs-hydration.html?${query}`);
        await pressThroughFolding(page, name);
        await expect(exact(page, name)).toHaveAttribute("aria-selected", "true");
        await expect(page.getByRole("tabpanel")).toHaveText(`${name} panel`);
        expect(await visits(page)).toEqual([`/${name}`]);
        await expect(page.getByRole("menu")).toHaveCount(0);
      });
    }

    test("a touch on a tab that folds into More navigates once", async ({ page, context, browserName }) => {
      test.skip(browserName !== "chromium", "Only Chromium can hold a finger down.");
      await page.goto("/tabs-hydration.html?many");
      const { x, y, width, height } = (await exact(page, "s8").boundingBox())!;
      const cdp = await context.newCDPSession(page);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: x + width / 2, y: y + height / 2 }] });
      await fold(page, "s8");
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await expect(exact(page, "s8")).toHaveAttribute("aria-selected", "true");
      expect(await visits(page)).toEqual(["/s8"]);
      await expect(page.getByRole("menu")).toHaveCount(0);
    });

    /** One tab, the selected one, is reachable with the Tab key, and nothing was opened. */
    const atRest = async (page: Page) => {
      await expect(strip(page).locator('[role=tab][tabindex="0"]')).toHaveText("overview");
      expect(await visits(page)).toEqual([]);
      await expect(page.getByRole("menu")).toHaveCount(0);
    };

    // `s7` folds too, so a release on its place is not on the tab the press began on.
    for (const [where, to] of [["blank space", undefined], ["another folded tab", "s7"]] as const) {
      test(`a press on a folding tab released on ${where} does not count, and More then opens`, async ({ page }) => {
        await page.goto("/tabs-hydration.html?many");
        const box = to ? (await exact(page, to).boundingBox())! : { x: 5, y: 400, width: 0, height: 0 };
        await exact(page, "s8").hover();
        await page.mouse.down();
        await fold(page, "s8");
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.mouse.up();
        await atRest(page);
        await tab(page, "More sections").click();
        await expect(page.getByRole("menuitem", { name: "s8", exact: true })).toBeVisible();
      });
    }

    test("a press begun beside the strip and released where a tab folded does not count", async ({ page }) => {
      await page.goto("/tabs-hydration.html?many");
      const { x, y, width, height } = (await exact(page, "s8").boundingBox())!;
      await page.mouse.move(100, 500);
      await page.mouse.down();
      await fold(page, "s8");
      await page.mouse.move(x + width / 2, y + height / 2);
      await page.mouse.up();
      await atRest(page);
    });

    test("a wheel turn during the press ends it", async ({ page, browserName }) => {
      test.skip(browserName === "webkit", "Playwright has no wheel for mobile WebKit.");
      await page.goto("/tabs-hydration.html?many");
      await exact(page, "s8").hover();
      await page.mouse.down();
      await fold(page, "s8");
      await page.mouse.wheel(0, 200);
      await page.mouse.up();
      await atRest(page);
    });

    test("a touch on a folding tab that is cancelled does not count", async ({ page, context, browserName }) => {
      test.skip(browserName !== "chromium", "Only Chromium can hold a finger down.");
      await page.goto("/tabs-hydration.html?many");
      const { x, y, width, height } = (await exact(page, "s8").boundingBox())!;
      const cdp = await context.newCDPSession(page);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: x + width / 2, y: y + height / 2 }] });
      await fold(page, "s8");
      await cdp.send("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] });
      await atRest(page);
    });

    // Nothing marks a tab under a finger as `:active`, so only what the browser does with the finger can tell.
    for (const [name, end] of [["slid onto another folded tab", "s7"], ["lifted from a layer that came to cover the strip", undefined]] as const) {
      test(`a touch on a folding tab ${name} does not count`, async ({ page, context, browserName }) => {
        test.skip(browserName !== "chromium", "Only Chromium can hold a finger down.");
        await page.goto("/tabs-hydration.html?many");
        const middle = async (tabName: string) => {
          const { x, y, width, height } = (await exact(page, tabName).boundingBox())!;
          return { x: x + width / 2, y: y + height / 2 };
        };
        const from = await middle("s8");
        const to = end ? await middle(end) : from;
        const cdp = await context.newCDPSession(page);
        await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [from] });
        await fold(page, "s8");
        if (end) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [to] });
        else await page.evaluate(() => {
          const layer = document.body.appendChild(document.createElement("div"));
          layer.style.cssText = "position: fixed; inset: 0";
        });
        await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        await page.waitForTimeout(200);
        await atRest(page);
      });
    }

    test("a press where a folded tab was, begun after hydration, is not that tab's", async ({ page }) => {
      await page.goto("/tabs-hydration.html?many");
      const { x, y, width, height } = (await exact(page, "s7").boundingBox())!;
      await hydrate(page);
      await expect(exact(page, "s7")).toHaveCount(0);
      await page.mouse.click(x + width / 2, y + height / 2);
      await expect(page.getByRole("menu")).toBeVisible();
      expect(await visits(page)).toEqual([]);
    });

    test("a ControlOrMeta press on a folding tab opens a new tab and leaves the page", async ({ page, context, browserName }) => {
      test.skip(browserName === "webkit", NO_WEBKIT_CTRL);
      await page.goto("/tabs-hydration.html?many");
      await page.keyboard.down("ControlOrMeta");
      const opened = context.waitForEvent("page");
      await pressThroughFolding(page, "s8");
      await (await opened).waitForURL("**/s8");
      await page.keyboard.up("ControlOrMeta");
      expect(await visits(page)).toEqual([]);
      await expect(exact(page, "overview")).toHaveAttribute("aria-selected", "true");
    });
  });

  test("a press on a Kit button inside a tab begun before hydration acts once, and is not the tab's", async ({ page }) => {
    await page.setViewportSize(WIDE);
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
});
