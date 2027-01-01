import { expect, test } from "./test";

test.beforeEach(async ({ page }) => { await page.goto("/scheduling.html"); });

test("a time is chosen with the keyboard, and another day can still be reached with Tab", async ({ page }) => {
  const times = page.getByRole("radiogroup", { name: "Time" });
  await page.getByRole("button", { name: "Next day" }).focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("ArrowRight");
  await expect(times.getByRole("radio", { name: "09:30" })).toBeChecked();
  await expect(page.getByTestId("slot")).toHaveText("2026-01-12T09:30:00.000Z");

  await page.getByRole("button", { name: "Next day" }).click();
  await expect(page.getByTestId("slot")).toHaveText("");
  await page.keyboard.press("Tab");
  await expect(times.getByRole("radio", { name: "09:00" })).toBeFocused();
  await page.keyboard.press("Space");
  await expect(page.getByTestId("slot")).toHaveText("2026-01-13T09:00:00.000Z");
});

test("hours are typed, added, copied and removed", async ({ page }) => {
  const monday = page.getByRole("group", { name: "Monday", exact: true });
  const hours = page.getByTestId("hours");
  await monday.getByRole("spinbutton", { name: "hour, Monday, end" }).click();
  // On the way to 18:30 the field says 01:00, before the start.
  await page.keyboard.type("18");
  await page.keyboard.type("30");
  await expect(hours).toHaveText("1 09:00-18:30");
  await expect(monday.getByRole("alert")).toHaveCount(0);

  await monday.getByRole("button", { name: "Add hours on Monday" }).click();
  await expect(monday.getByRole("spinbutton", { name: "hour, Monday, start 2" })).toBeFocused();
  await expect(hours).toHaveText("1 09:00-18:30, 1 19:30-23:30");
  await page.keyboard.type("17");
  await page.getByText("Opening hours").click();
  await expect(monday.getByRole("alert")).toHaveText("These hours overlap.");
  await monday.getByRole("button", { name: "Remove 17:30 – 23:30 on Monday" }).click();
  await expect(monday.getByRole("button", { name: "Add hours on Monday" })).toBeFocused();

  const copy = monday.getByRole("button", { name: "Copy the hours of Monday" });
  await copy.click();
  await page.getByRole("menuitem", { name: "Working days" }).click();
  await expect(hours).toHaveText([1, 2, 3, 4, 5].map((day) => `${day} 09:00-18:30`).join(", "));
  await expect(copy).toBeFocused();
});

for (const width of [320, 390, 1000]) {
  test(`nothing is cut off at ${width}px, in both directions`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const query of ["?examples", "?examples&rtl"]) {
      await page.goto(`/scheduling.html${query}`);
      await expect(page.getByRole("switch").first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      // Every time fits in its field.
      expect(await page.locator('[data-slot="time-field-input"]').evaluateAll((fields) => fields.filter((field) => field.scrollWidth > field.clientWidth + 1).length)).toBe(0);
    }
  });
}

test("times and buttons are easy to press on a touch screen", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }, baseURL });
  const page = await context.newPage();
  await page.goto("/scheduling.html");
  const slot = page.locator('[data-slot="time-slot"]').first();
  expect((await slot.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await slot.tap();
  await expect(page.getByTestId("slot")).toHaveText("2026-01-12T09:00:00.000Z");
  await context.close();
});

for (const query of ["", "?rtl&locale=he"]) {
  test(`the parts of a large time are easy to press, stay in the middle and in order on touch ${query}`, { tag: "@webkit" }, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }, baseURL });
    const page = await context.newPage();
    await page.goto(`/scheduling.html${query}`);
    const field = page.locator('[data-slot="time-field"]', { hasText: "Touch" }).locator('[data-slot="time-field-control"]');
    const box = (await field.boundingBox())!;
    const [hour, minute] = await Promise.all(["hour", "minute"].map((type) => field.locator(`[data-type="${type}"]`).boundingBox()));
    for (const part of [hour!, minute!]) {
      expect(part.width).toBeGreaterThanOrEqual(44);
      expect(part.height).toBeGreaterThanOrEqual(44);
      expect(Math.abs(part.y + part.height / 2 - box.y - box.height / 2)).toBeLessThanOrEqual(1.5);
    }
    expect(hour!.x + hour!.width).toBeLessThanOrEqual(minute!.x);
    // Each part takes the taps on its whole area, also beside and below the digits.
    for (const type of ["hour", "minute"]) for (const [x, y] of [[0.5, 0.5], [0.06, 0.5], [0.94, 0.5], [0.5, 0.08], [0.5, 0.92]] as const) {
      await page.locator("body").evaluate(() => (document.activeElement as HTMLElement).blur());
      const part = field.locator(`[data-type="${type}"]`);
      await part.scrollIntoViewIfNeeded();
      const at = (await part.boundingBox())!;
      await page.touchscreen.tap(at.x + at.width * x, at.y + at.height * y);
      await expect(part).toBeFocused();
    }
    await context.close();
  });
}

for (const locale of ["he", "ar-EG", "fa-IR"]) {
  test(`times and dates read in the right order from right to left, ${locale}`, { tag: "@webkit" }, async ({ page }) => {
    await page.goto(`/scheduling.html?rtl&locale=${locale}`);
    for (const name of ["Alarm", "Day", "Words", "Month first", "Stay"]) {
      await expect(page.locator('[data-type="year"]').first()).toBeVisible();
      // The field places its parts where the browser puts them in the same text.
      const [parts, text] = await page.evaluate((label) => {
        const root = [...document.querySelectorAll("*")].filter((el) => el.textContent?.startsWith(label) && el.querySelector("[data-type]")).at(-1)!;
        const input = root.querySelector("[data-type]")!.parentElement!;
        const segments = [...input.querySelectorAll<HTMLElement>("[data-type]")].filter((el) => el.offsetParent && el.dataset.type !== "literal");
        const line = document.createElement("div");
        line.append(input.textContent!);
        document.querySelector("main")!.append(line);
        const node = line.firstChild as Text;
        let from = 0;
        const plain = segments.map((el) => {
          const start = node.data.indexOf(el.textContent!, from);
          from = start + el.textContent!.length;
          const range = document.createRange();
          range.setStart(node, start);
          range.setEnd(node, from);
          return range.getBoundingClientRect().left;
        });
        const order = (lefts: number[]) => lefts.map((left, index) => ({ left, index })).sort((a, b) => a.left - b.left).map(({ index }) => index);
        return [order(segments.map((el) => el.getBoundingClientRect().left)), order(plain)];
      }, name);
      expect(parts.length).toBeGreaterThan(1);
      expect(parts).toEqual(text);
    }
    const [hour, minute] = await Promise.all(["hour", "minute"].map((type) => page.locator(`[data-slot="time-field-input"] [data-type="${type}"]`).first().boundingBox()));
    expect(hour!.x).toBeLessThan(minute!.x);
  });
}
