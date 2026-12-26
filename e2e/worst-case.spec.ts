import { test, expect, type Page } from "./test";

/**
 * The parts of an inbox with the longest, shortest, strangest and emptiest content (`fixture/worst-case.tsx`), on a
 * small phone, a phone and a desktop, in both directions and themes. Long text may wrap or end in an ellipsis; it may
 * not leave its box, cover other text or push a control off the screen.
 */
const SCREENS = [
  { width: 320, query: "" },
  { width: 390, query: "&dark&dir=rtl" },
  { width: 1280, query: "" },
];

/** What is wrong on the page, in words. */
const faults = (page: Page) => page.evaluate(() => {
  const found = new Set<string>();
  const name = (element: Element) => `${element.closest("[data-slot]")?.getAttribute("data-slot")} "${(element.textContent ?? "").trim().slice(0, 30)}"`;
  const parents = function* (element: Element) { for (let at: Element | null = element; at && at.id !== "root"; at = at.parentElement) yield at; };
  const hidden = (element: Element) => [...parents(element)].some((at) => { const { visibility, display, opacity, clip, clipPath } = getComputedStyle(at); return visibility === "hidden" || display === "none" || opacity === "0" || clip !== "auto" || clipPath !== "none"; });
  const clipper = (element: Element) => [...parents(element)].find((at) => getComputedStyle(at).overflowX !== "visible");

  for (const crash of document.querySelectorAll("[data-crash]")) found.add(`crash: ${crash.textContent}`);
  if (document.documentElement.scrollWidth > innerWidth) found.add(`the page scrolls sideways to ${document.documentElement.scrollWidth}px`);

  const drawn: { element: Element; clip?: Element; rect: DOMRect }[] = [];
  const texts = document.createTreeWalker(document.getElementById("root")!, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) {
    const element = texts.currentNode.parentElement!;
    const text = texts.currentNode.nodeValue!;
    if (!text.trim() || hidden(element)) continue;
    if (/\bundefined\b|\bNaN\b|\[object/.test(text)) found.add(`placeholder text: ${name(element)}`);
    const range = document.createRange();
    range.selectNodeContents(texts.currentNode);
    const rects = [...range.getClientRects()].filter(({ width }) => width > 1);
    if (!rects.length) continue;
    // The nearest box a reader can see: with a fill, a line or an edge that cuts.
    for (const box of parents(element)) {
      const style = getComputedStyle(box);
      if (style.overflowX !== "visible") break;
      if (style.display === "inline" || (style.borderLeftWidth === "0px" && style.backgroundColor === "rgba(0, 0, 0, 0)")) continue;
      const { left, right } = box.getBoundingClientRect();
      if (rects.some((rect) => rect.right > right + 1 || rect.left < left - 1)) found.add(`text outside ${box.getAttribute("data-slot")}: ${name(element)}`);
      break;
    }
    if (getComputedStyle(element).overflowX === "visible") for (const rect of rects) drawn.push({ element, clip: clipper(element), rect });
  }
  drawn.forEach((one, index) => {
    for (const two of drawn.slice(index + 1)) {
      if (one.clip !== two.clip || one.element.contains(two.element) || two.element.contains(one.element)) continue;
      const across = Math.min(one.rect.right, two.rect.right) - Math.max(one.rect.left, two.rect.left);
      const down = Math.min(one.rect.bottom, two.rect.bottom) - Math.max(one.rect.top, two.rect.top);
      if (across > 3 && down > 5) found.add(`text over text: ${name(one.element)} and ${name(two.element)}`);
    }
  });
  for (const control of document.querySelectorAll("#root button, #root a[href]")) {
    const { left, right, width } = control.getBoundingClientRect();
    // What stands in a part that scrolls is one swipe away.
    if (["auto", "scroll"].includes(getComputedStyle(clipper(control) ?? document.body).overflowX)) continue;
    if (width && !hidden(control) && (right > innerWidth + 1 || left < -1)) found.add(`control off the screen: ${name(control)} ${control.getAttribute("aria-label") ?? ""}`);
  }
  for (const picture of document.querySelectorAll("#root [data-slot=avatar], #root svg.lucide")) {
    const { width, height } = picture.getBoundingClientRect();
    if (width && Math.abs(width - height) > 1) found.add(`squashed picture: ${name(picture)} ${width}x${height}`);
  }
  return [...found];
});

const widths = (page: Page, selector: string) => page.locator(selector).evaluateAll((elements) => elements.map((element) => Math.round(element.getBoundingClientRect().width)));

for (const part of ["rows", "header", "email", "chat", "composer", "chips", "text", "table", "frame"]) {
  for (const { width, query } of SCREENS) {
    test(`${part} holds worst-case content at ${width}px${query}`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(String(error)));
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`/worst-case.html?part=${part}${query}`);
      await page.locator("#root main, #root [data-slot=app-frame]").first().waitFor();
      expect(await faults(page)).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
}

test("a name keeps room beside long labels, dates and buttons on a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/worst-case.html?part=rows");
  const row = page.locator("[data-slot=conversation-row]").nth(1);
  const [title, preview] = await Promise.all(["title", "preview"].map((slot) => row.locator(`[data-slot=conversation-row-${slot}]`).evaluate((element) => ({ whole: element.parentElement!.closest("div")!.clientWidth, own: element.getBoundingClientRect().width, text: element.firstElementChild!.getBoundingClientRect().width }))));
  expect(title!.own).toBeGreaterThanOrEqual(title!.whole * 0.4 - 1);
  expect(preview!.text).toBeGreaterThan(60);
  const time = (await row.locator("[data-slot=conversation-row-time]").boundingBox())!;
  const name = (await row.locator("[data-slot=conversation-row-title]").boundingBox())!;
  expect(time.x).toBeGreaterThanOrEqual(name.x + name.width - 1);

  await page.goto("/worst-case.html?part=header");
  const headings = await widths(page, "[data-slot=thread-header-name]");
  expect(Math.min(...headings)).toBeGreaterThanOrEqual(96);

  await page.goto("/worst-case.html?part=email");
  const long = page.locator("[data-slot=email-sender]", { hasText: "Maximiliana Alexandrina" });
  for (const box of await long.all()) expect((await box.boundingBox())!.width).toBeGreaterThanOrEqual(60);
  const copies = (await page.locator("[data-slot=email-recipients]").first().boundingBox())!;
  const status = (await page.locator("[data-slot=email-status]:not(:empty)").first().boundingBox())!;
  expect(status.y >= copies.y + copies.height - 1 || status.x >= copies.x + copies.width - 1).toBe(true);
  // A subject beside a long status still reads as words.
  expect((await page.locator("[data-slot=email-thread] h2").first().boundingBox())!.width).toBeGreaterThan(120);
});

test("a code of eight large boxes fits a small phone, and keeps its size where there is room", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/worst-case.html?part=text");
  const boxes = page.locator("[data-slot=one-time-code-box]");
  const last = (await boxes.last().boundingBox())!;
  expect(last.x + last.width).toBeLessThanOrEqual(320);
  const narrow = await widths(page, "[data-slot=one-time-code-box]");
  expect(Math.min(...narrow)).toBeGreaterThanOrEqual(24);
  expect(Math.max(...narrow) - Math.min(...narrow)).toBeLessThanOrEqual(1);
  await page.setViewportSize({ width: 1280, height: 800 });
  const box = (await boxes.first().boundingBox())!;
  expect(box.width).toBe(box.height);
});

test("a switch with a label of several lines is as high as its label", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/worst-case.html?part=text");
  const spill = await page.locator("[data-slot=switch]", { hasText: "Rechnung" }).evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const lines = [...range.getClientRects()];
    const box = element.getBoundingClientRect();
    return Math.max(box.top - Math.min(...lines.map(({ top }) => top)), Math.max(...lines.map(({ bottom }) => bottom)) - box.bottom);
  });
  expect(spill).toBeLessThanOrEqual(1);
});
