import { test, expect, type Locator, type Page } from "./test";

/** Sizes, carets and the browser's own language data: none of it exists in jsdom. */
const box = async (locator: Locator) => (await locator.boundingBox())!;
const section = (page: Page, size: string) => page.locator(`section[data-size=${size}]`);
/** Anything smaller than 44px in either direction. */
const small = (locator: Locator, height = 44) => locator.evaluateAll((nodes, min) => nodes
  .map((node) => ({ name: node.getAttribute("aria-label") ?? node.textContent, ...node.getBoundingClientRect().toJSON() as DOMRect }))
  .filter(({ width, height: own }) => width > 0 && (width < 44 || own < min)).map(({ name, width, height: own }) => `${name}: ${width}×${own}`), height);

test.describe("touch, size lg", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  test.beforeEach(({ page }) => page.goto("/field-parts.html"));

  test("NumberField has 44px buttons on both sides of a 40px field", async ({ page }) => {
    const group = section(page, "lg").getByRole("group", { name: "Seats lg" }).or(section(page, "lg").locator("[data-slot=number-field] [role=group]")).first();
    const buttons = group.locator("button");
    expect(await small(buttons)).toEqual([]);
    const [frame, first, input, last] = [await box(group), await box(buttons.first()), await box(group.locator("input")), await box(buttons.last())];
    expect(frame.height).toBe(40);
    expect(first.x + first.width).toBeLessThanOrEqual(input.x + 1);
    expect(last.x).toBeGreaterThanOrEqual(input.x + input.width - 1);
    await buttons.last().tap();
    await expect(group.locator("input")).toHaveValue("16");
  });

  test("DatePicker and its calendar", async ({ page }) => {
    const button = section(page, "lg").locator("[data-slot=date-picker] button");
    expect(await small(button)).toEqual([]);
    expect((await box(section(page, "lg").locator("[data-slot=date-picker] [role=group]"))).height).toBe(40);
    await button.tap();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("grid")).toBeVisible();
    await page.waitForTimeout(300);
    expect(await small(dialog.locator("header button, [data-slot=calendar-cell], footer button"))).toEqual([]);
    const popover = await dialog.evaluate((node) => ({ scroll: node.parentElement!.scrollWidth, client: node.parentElement!.clientWidth }));
    expect(popover.scroll).toBeLessThanOrEqual(popover.client);
    await dialog.getByRole("button", { name: /Choose month/ }).tap();
    expect(await small(dialog.locator("header button, [data-slot=calendar-months] button"))).toEqual([]);
    await dialog.getByRole("button", { name: /Choose year/ }).tap();
    expect(await small(dialog.locator("header button, [data-slot=calendar-years] button"))).toEqual([]);
  });

  test("DateRangePicker's calendar and quick ranges", async ({ page }) => {
    await section(page, "lg").locator("[data-slot=date-range-picker] button").tap();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("grid")).toBeVisible();
    await page.waitForTimeout(300);
    expect(await small(dialog.locator("header button, [data-slot=calendar-cell], [data-slot=calendar-presets] button, footer button"))).toEqual([]);
  });

  test("TimeField has 44px segments and shows 09:05", async ({ page }) => {
    const segments = section(page, "lg").locator("[data-slot=time-field] [data-type]:not([data-type=literal])");
    expect(await segments.count()).toBe(3);
    expect(await small(segments)).toEqual([]);
    await expect(segments.first()).toHaveText("09");
  });

  test("text a person edits is 16px, so iPhones do not zoom in", async ({ page }) => {
    const sizes = await section(page, "lg").locator("input:not([type=hidden]), [data-type=year], [data-type=hour]").evaluateAll((nodes) =>
      nodes.filter((node) => node.getBoundingClientRect().width > 1).map((node) => [node.getAttribute("aria-label"), getComputedStyle(node).fontSize]));
    expect(sizes.length).toBeGreaterThan(7);
    expect(sizes.filter(([, size]) => size !== "16px")).toEqual([]);
  });
});

for (const touch of [true, false]) {
  test.describe(touch ? "touch" : "mouse", () => {
    test.use({ hasTouch: touch, isMobile: touch, viewport: { width: 390, height: 844 } });
    test("PhoneField shows the whole dialling code in every size", async ({ page }) => {
      await page.goto("/field-parts.html");
      const cut = await page.locator("[data-slot=phone-field] [role=combobox]").evaluateAll((nodes) => (nodes as HTMLInputElement[]).map((node) => {
        const probe = document.createElement("span");
        const style = getComputedStyle(node);
        // One by one: the `font` shorthand is empty when it cannot hold every setting.
        Object.assign(probe.style, { position: "absolute", fontSize: style.fontSize, fontFamily: style.fontFamily, fontWeight: style.fontWeight, fontVariantNumeric: style.fontVariantNumeric, fontFeatureSettings: style.fontFeatureSettings, letterSpacing: style.letterSpacing });
        document.body.append(probe);
        // The widest code there is, whatever the field holds now.
        const widest = Math.max(...[node.value, "+998", "+444", "+000"].map((code) => { probe.textContent = code; return probe.getBoundingClientRect().width; }));
        probe.remove();
        return { value: node.value, room: node.clientWidth - widest };
      }));
      expect(cut).toHaveLength(3);
      for (const { value, room } of cut) { expect(value).toBe("+998"); expect(room).toBeGreaterThanOrEqual(0); }
    });
  });
}

test.describe("CurrencyField", () => {
  test.use({ viewport: { width: 900, height: 800 }, permissions: ["clipboard-read", "clipboard-write"] });
  const price = (page: Page) => page.getByLabel("Price");
  const caret = (page: Page) => price(page).evaluate((node: HTMLInputElement) => `${node.value.slice(0, node.selectionStart!)}|${node.value.slice(node.selectionEnd!)}`);

  test("groups while typing, keeps the caret and reports every edit", async ({ page }) => {
    await page.goto("/field-parts.html");
    await price(page).click();
    await page.keyboard.type("1234567");
    expect(await caret(page)).toBe("1,234,567|");
    await expect(page.getByTestId("price")).toHaveText("1234567");
    for (let index = 0; index < 4; index += 1) await page.keyboard.press("ArrowLeft");
    expect(await caret(page)).toBe("1,234|,567");
    await page.keyboard.type("9");
    expect(await caret(page)).toBe("12,349|,567");
    await page.keyboard.press("Backspace");
    await page.keyboard.press("Delete");
    expect(await caret(page)).toBe("123,4|67");
    await page.keyboard.type("x");
    expect(await caret(page)).toBe("123,4|67");
    await page.keyboard.press("End");
    await page.keyboard.type(".5");
    await expect(page.getByTestId("price")).toHaveText("123467.5");
    await page.keyboard.press("Tab");
    await expect(price(page)).toHaveValue("123,467.50");
  });

  test("selects everything on a click and on Tab, and lets a second click place the caret", async ({ page }) => {
    await page.goto("/field-parts.html");
    const total = page.getByLabel("Total");
    const selected = () => total.evaluate((node: HTMLInputElement) => node.selectionEnd! - node.selectionStart!);
    await total.click();
    expect(await selected()).toBe(6);
    await total.click();
    expect(await selected()).toBe(0);
    await price(page).focus();
    await page.keyboard.press("Tab");
    expect(await selected()).toBe(6);
    await page.keyboard.type("7");
    await expect(total).toHaveValue("7");
  });

  test("reads a real paste, also over a selection", async ({ page }) => {
    await page.goto("/field-parts.html");
    const paste = async (text: string) => {
      await page.evaluate((value) => navigator.clipboard.writeText(value), text);
      await price(page).focus();
      await page.keyboard.press("ControlOrMeta+a");
      await page.keyboard.press("ControlOrMeta+v");
    };
    for (const [text, value] of [["12 500", "12500"], ["12,500", "12500"], ["12.500,00", "12500"], ["12.500", "12.5"], ["3,80", "3.8"], ["-4", "null"]] as const) {
      // A test that runs next to this one can use the clipboard in between: paste again.
      await expect(async () => {
        await paste(text);
        await expect(page.getByTestId("price")).toHaveText(value, { timeout: 1000 });
      }).toPass({ timeout: 10_000 });
    }
    await expect(price(page)).toHaveValue("-4");
  });

  test("a native form waits for a readable amount", async ({ page }) => {
    await page.goto("/field-parts.html");
    await page.getByLabel("Total").click();
    await page.keyboard.type("3.8");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.locator("[data-slot=field-error]")).toHaveText("Enter a whole number, without decimals.");
    expect(await page.title()).not.toContain("sent");
    await page.getByLabel("Total").fill("12,000");
    await page.keyboard.press("Enter");
    await expect(page).toHaveTitle("sent 12000");
  });
});

test("a language Chromium has no data for reads 3,80 as 3.8 and shows the app's words", async ({ page }) => {
  await page.goto("/field-parts.html?locale=sq-AL");
  const plain = page.getByLabel("Plain");
  await plain.click();
  await page.keyboard.type("3,80");
  await page.keyboard.press("Tab");
  await expect(plain).toHaveValue("3,8");
  await page.getByLabel("Price").click();
  await page.keyboard.type("12500,5");
  await expect(page.getByTestId("price")).toHaveText("12500.5");
  await expect(page.getByLabel("Price")).toHaveValue("12\u00a0500,5");
  await expect(section(page, "md").locator("[data-slot=date-picker] [data-slot=date-segments]")).toHaveText("10.10.2026");
  await section(page, "md").locator("[data-slot=date-picker]").getByRole("button", { name: /Kalendari/ }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.locator("header")).toContainText("tetor 2026");
  await expect(dialog.locator("th").first()).toHaveText(/Hën|Die/);
  await expect(dialog.locator("header").getByRole("button", { name: "Para" })).toBeVisible();
});

test("a required field turns red after a mistake or a submit, not before", async ({ page }) => {
  await page.goto("/field-parts.html");
  const form = page.getByRole("form", { name: "Sign in" });
  const fields = { email: form.getByLabel("Work email"), reason: form.getByLabel("Reason"), password: form.getByLabel("Password") };
  // Against the border of a field in an error, so the test does not repeat the color.
  const red = await fields.email.evaluate((input) => {
    input.setAttribute("aria-invalid", "true");
    input.getAnimations().forEach((each) => each.finish());
    const color = getComputedStyle(input).borderTopColor;
    input.removeAttribute("aria-invalid");
    return color;
  });
  for (const field of Object.values(fields)) await expect(field).not.toHaveCSS("border-top-color", red);
  await fields.email.fill("sam");
  await expect(fields.email).not.toHaveCSS("border-top-color", red);
  await fields.email.blur();
  await expect(fields.email).toHaveCSS("border-top-color", red);
  await fields.email.hover();
  await page.waitForTimeout(300);
  await expect(fields.email).toHaveCSS("border-top-color", red);
  await fields.email.fill("sam@example.com");
  await expect(fields.email).not.toHaveCSS("border-top-color", red);
  await expect(fields.reason).not.toHaveCSS("border-top-color", red);
  await form.getByRole("button", { name: "Sign in" }).click();
  await expect(fields.reason).toHaveCSS("border-top-color", red);
  await expect(fields.password).toHaveCSS("border-top-color", red);
});

test.describe("text area rows on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  test("follow the larger text there", async ({ page }) => {
    await page.goto("/field-parts.html");
    for (const size of ["sm", "md", "lg"]) expect((await box(page.getByRole("textbox", { name: `${size} 5`, exact: true }))).height, size).toBe(24 * 5 + 14);
  });
});

test("a text area has room for its rows, starts at one line without them, and grows with its text", async ({ page }) => {
  await page.goto("/field-parts.html");
  const rows = page.getByRole("region", { name: "Rows" });
  for (const [size, line] of [["sm", 16], ["md", 20], ["lg", 20]] as const) {
    const height = async (name: string) => (await box(rows.getByRole("textbox", { name: `${size} ${name}`, exact: true }))).height;
    // 6px of padding and a 1px border above and below.
    expect([await height("none"), await height("1"), await height("5")], size).toEqual([line + 14, line + 14, line * 5 + 14]);
    for (const [name, lines] of [["5", 5], ["5", 7], ["none", 3]] as const) {
      await rows.getByRole("textbox", { name: `${size} ${name}`, exact: true }).fill(Array(lines).fill("x").join("\n"));
      expect(await height(name), `${size}, ${lines} lines`).toBe(line * lines + 14);
    }
  }
});
