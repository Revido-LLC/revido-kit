import { devices } from "@playwright/test";
import { expect, test, type Page } from "./test";

const box = (page: Page, selector: string) => page.locator(selector).first().evaluate((element) => {
  const { x, y, width, height } = element.getBoundingClientRect();
  return { x, y, width, height };
});
const row = (page: Page, name: string) => page.getByRole("row").filter({ hasText: name });
const opacity = (page: Page, name: string) => row(page, name).locator('[data-slot="conversation-row-actions"]').evaluate((element) => getComputedStyle(element).opacity);

/** Where each word of the reply is painted, from the text itself: classes and wrappers do not matter. */
const wordPositions = (page: Page) => page.locator('[data-testid="sheet"]').evaluate((sheet) => {
  const root = sheet.querySelector('[role="textbox"], [data-slot="composer-surface-text"]')!;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const words: { word: string; x: number; y: number }[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) for (const match of node.textContent!.matchAll(/\S+/g)) {
    const range = document.createRange();
    range.setStart(node, match.index); range.setEnd(node, match.index + match[0].length);
    const rect = range.getClientRects()[0]!;
    words.push({ word: match[0], x: Math.round(rect.x * 10) / 10, y: Math.round(rect.y * 10) / 10 });
  }
  return words;
});
const sheetLook = (page: Page) => page.locator('[data-elevation="raised"]').evaluate((sheet) => {
  const { x, y, width, height } = sheet.getBoundingClientRect();
  const { borderRadius, padding, backgroundColor } = getComputedStyle(sheet);
  const header = sheet.querySelector('[data-slot$="-header"]')!.getBoundingClientRect();
  const footer = sheet.querySelector('[data-slot$="-footer"]')!.getBoundingClientRect();
  return { x, y, width, height, borderRadius, padding, backgroundColor, header: header.height, footer: footer.y };
});

for (const [width, height] of [[1440, 900], [390, 844]] as const) {
  test(`editing a prepared reply moves nothing at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/inbox.html?pane=thread");
    const before = { look: await sheetLook(page), words: await wordPositions(page) };
    expect(before.words.length).toBeGreaterThan(20);
    await page.getByRole("button", { name: "Edit" }).click();
    await expect(page.getByRole("textbox", { name: "Reply" })).toBeVisible();
    await expect.poll(async () => (await wordPositions(page)).length).toBe(before.words.length);
    expect({ look: await sheetLook(page), words: await wordPositions(page) }).toEqual(before);
    await page.getByRole("button", { name: "Done" }).click();
    expect({ look: await sheetLook(page), words: await wordPositions(page) }).toEqual(before);
  });
}

test("text and composer share a 784px column", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/inbox.html");
  const text = await box(page, '[data-slot="conversation-content"]');
  const sheet = await box(page, '[data-elevation="raised"]');
  expect(text.width).toBe(784 - 64);
  expect(sheet.width).toBe(784 - 48);
  expect(text.x - sheet.x).toBeCloseTo(8, 0);
});

test("a row's actions replace the time and labels without moving the row", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/inbox.html");
  const target = row(page, "Tom Okafor");
  const read = async () => ({ row: await target.boundingBox(), title: await target.locator('[data-slot="conversation-row-title"] > span').boundingBox(), preview: (await target.locator('[data-slot="conversation-row-preview"]').boundingBox())!.x, owner: await target.getByRole("img", { name: "Ines Costa" }).boundingBox() });
  const before = await read();
  expect(await opacity(page, "Tom Okafor")).toBe("0");
  await target.hover();
  await expect.poll(() => opacity(page, "Tom Okafor")).toBe("1");
  expect(await read()).toEqual(before);
  expect((await target.locator('[data-slot="conversation-row-time"]').boundingBox())!.width).toBeLessThanOrEqual(1);
  // An amount is never hidden.
  await expect(row(page, "Riverside").getByText("€ 1,284.00")).toBeVisible();
});

test("a selected row at rest keeps its time and labels, also right after a click", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/inbox.html");
  const atRest = async (name: string) => {
    await expect(row(page, name)).toHaveAttribute("aria-selected", "true");
    await expect.poll(() => opacity(page, name)).toBe("0");
    for (const part of ["time", "labels"]) expect((await row(page, name).locator(`[data-slot="conversation-row-${part}"]`).boundingBox())!.width, part).toBeGreaterThan(20);
  };
  await atRest("Is my bike ready today");
  await row(page, "Tom Okafor").click();
  await expect.poll(() => opacity(page, "Tom Okafor")).toBe("1");
  await page.mouse.move(1000, 400);
  await atRest("Tom Okafor");
});

test("an owner without a reply keeps the row at two lines", async ({ page }) => {
  await page.goto("/inbox.html");
  expect((await row(page, "Sam Reyes").boundingBox())!.height).toBe((await row(page, "Ana Lima").boundingBox())!.height);
  const [owner, preview] = [(await row(page, "Sam Reyes").getByRole("img", { name: "Milan Peters" }).boundingBox())!, (await row(page, "Sam Reyes").getByText("Thanks, it rides like new!").boundingBox())!];
  expect(owner.y + owner.height / 2).toBeCloseTo(preview.y + preview.height / 2, 0);
});

test("the keyboard shows and reaches a row's actions, and a screen reader hears the whole row", async ({ page }) => {
  await page.goto("/inbox.html");
  await expect(page.getByRole("row", { name: /^Tom Okafor.*Unread.*clicking noise.*Urgent.*Reply ready.*Ines Costa.*10:05/ })).toBeVisible();
  await expect(row(page, "Tom Okafor").getByRole("button", { name: "Archive" })).toBeAttached();
  await page.getByRole("row", { name: /^Hanna Vos/ }).focus();
  await page.keyboard.press("ArrowDown");
  await expect(row(page, "Tom Okafor")).toBeFocused();
  await expect.poll(() => opacity(page, "Tom Okafor")).toBe("1");
  await page.keyboard.press("ArrowRight");
  await expect(row(page, "Tom Okafor").getByRole("button", { name: "Snooze" })).toBeFocused();
  // Past the fade: right after the key press they are still visible either way.
  await page.waitForTimeout(400);
  await expect.poll(() => opacity(page, "Tom Okafor")).toBe("1");
});

test("an amount is never cut, however long the rest is", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto("/inbox.html");
  for (const value of await page.locator('[data-slot="conversation-row-value"]').all()) {
    const [inner, outer, rowBox] = await value.evaluate((element) => [element.scrollWidth, element.clientWidth || element.getBoundingClientRect().width, element.closest('[role="row"]')!.getBoundingClientRect().right - element.getBoundingClientRect().right]);
    expect(inner).toBeLessThanOrEqual(Math.ceil(outer!));
    expect(rowBox).toBeGreaterThanOrEqual(12);
  }
});

test("the row and its loading placeholder have one height", async ({ page }) => {
  await page.goto("/inbox.html");
  const loaded = (await row(page, "Ana Lima").boundingBox())!.height;
  await page.goto("/inbox.html?loading");
  expect((await box(page, '[data-slot="skeleton-row"]')).height).toBe(loaded);
});

test("the composer's text stays usable on a phone below three wrapping rows of recipients", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/inbox.html?pane=thread&composer=editing&recipients");
  const text = page.getByRole("textbox", { name: "Reply" });
  await text.click();
  await expect(text).toBeFocused();
  const header = await box(page, '[data-slot="editor-composer-header"]');
  expect(header.height).toBeLessThanOrEqual(200);
  // Two lines of text at least, and none of it under the header or the buttons.
  expect((await text.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(text).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("button", { name: "Send" })).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("the thread header is 64px high and never wraps", async ({ page }) => {
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/inbox.html?pane=thread&long");
    expect((await box(page, '[data-slot="thread-header"]')).height, `${width}px`).toBe(65);
    expect((await box(page, '[data-slot="thread-header"] [data-slot="avatar"]')).width).toBe(36);
    await expect(page.getByRole("button", { name: "More actions" })).toBeInViewport({ ratio: 1 });
  }
});

test("labels give way to the name, also with text at 200%", async ({ page }) => {
  const read = () => page.locator('[data-slot="thread-header-name"]').evaluate((line) => {
    const [name, label] = [line.querySelector("h2")!, line.querySelector('[data-slot="badge"]')!];
    const [lineBox, nameBox, labelBox] = [line, name, label].map((element) => element!.getBoundingClientRect());
    return { cut: name.scrollWidth > name.clientWidth, nameWidth: nameBox!.width, lineWidth: lineBox!.width, labelShown: labelBox!.top < lineBox!.bottom, overflow: document.documentElement.scrollWidth - innerWidth };
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/inbox.html?pane=thread");
  expect(await read()).toMatchObject({ cut: false, labelShown: true });
  await page.goto("/inbox.html?pane=thread&long");
  const long = await read();
  expect(long.labelShown).toBe(false);
  expect(long.nameWidth).toBeCloseTo(long.lineWidth, 0);
  await page.goto("/inbox.html?pane=thread");
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  await expect.poll(read).toMatchObject({ cut: false, labelShown: false, overflow: 0 });
  await expect(page.getByRole("button", { name: "More actions" })).toBeInViewport({ ratio: 1 });
});

test.describe("on touch", () => {
  const { defaultBrowserType: _, ...phone } = devices["Pixel 7"];
  test.use(phone);
  test("a row's actions are visible beside the time", async ({ page }) => {
    await page.goto("/inbox.html");
    expect(await opacity(page, "Tom Okafor")).toBe("1");
    const time = (await row(page, "Tom Okafor").locator('[data-slot="conversation-row-time"]').boundingBox())!;
    const actions = (await row(page, "Tom Okafor").locator('[data-slot="conversation-row-actions"]').boundingBox())!;
    expect(time.width).toBeGreaterThan(20);
    expect(time.x + time.width).toBeLessThanOrEqual(actions.x + 0.5);
  });
});
