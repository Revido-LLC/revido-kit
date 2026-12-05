import { expect, test } from "@playwright/test";

// A DatePicker with a display format reads the same before and after focus, keeps its calendar button at the far end,
// and a field with units keeps them inside its frame (right-aligned numbers included), in light and dark.

for (const theme of ["light", "dark"]) {
  test.describe(theme, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: 900, height: 900 });
      await page.goto(`/field-format.html?theme=${theme}`);
      await expect(page.getByRole("group", { name: "Invoice date" })).toBeVisible();
    });

    test("focusing a formatted date does not change its text or move its segments", async ({ page }) => {
      const group = page.getByRole("group", { name: "Invoice date" });
      const segments = group.locator('[data-slot="date-segments"]');
      await expect(segments).toHaveText("4 Jan, 2027");
      const before = await segments.boundingBox();
      const dayBefore = await group.getByRole("spinbutton").first().boundingBox();
      await group.getByRole("spinbutton").first().focus();
      await group.getByRole("spinbutton").first().press("ArrowUp");
      await expect(segments).toHaveText("5 Jan, 2027");
      const after = await segments.boundingBox();
      const dayAfter = await group.getByRole("spinbutton").first().boundingBox();
      expect(after!.x).toBeCloseTo(before!.x, 0);
      expect(dayAfter!.x).toBeCloseTo(dayBefore!.x, 0);
      // "4" -> "5": same width. The field itself never reflows.
      expect(after!.width).toBeCloseTo(before!.width, 0);
    });

    test("the month-first format shows the ordinal and the name in both states", async ({ page }) => {
      const group = page.getByRole("group", { name: "Due date" });
      await expect(group.locator('[data-slot="date-segments"]')).toHaveText("Jan 28th, 2027");
      await group.getByRole("spinbutton").nth(1).focus();
      await expect(group.locator('[data-slot="date-segments"]')).toHaveText("Jan 28th, 2027");
    });

    test("the calendar button sits at the far right end of the field", async ({ page }) => {
      for (const name of ["Invoice date", "Due date", "Numeric"]) {
        const group = page.getByRole("group", { name });
        const frame = await group.boundingBox();
        const button = await group.getByRole("button").boundingBox();
        // Inside the frame's end padding (a few px), never trailing the text.
        expect(frame!.x + frame!.width - (button!.x + button!.width)).toBeLessThanOrEqual(10);
        expect(button!.x).toBeGreaterThan(frame!.x + frame!.width / 2);
      }
    });

    test("units stay inside the field frame and the number stays right-aligned", async ({ page }) => {
      const input = page.getByRole("textbox", { name: "Amount" });
      const group = page.locator('[data-slot="number-field"]').filter({ has: input }).locator("> div").first();
      const frame = await group.boundingBox();
      const inputBox = await input.boundingBox();
      const euro = await group.getByText("€").boundingBox();
      const code = await group.getByText("EUR").boundingBox();
      expect(euro!.x).toBeGreaterThanOrEqual(frame!.x);
      expect(code!.x + code!.width).toBeLessThanOrEqual(frame!.x + frame!.width);
      expect(euro!.x + euro!.width).toBeLessThanOrEqual(inputBox!.x + 1);
      expect(inputBox!.x + inputBox!.width).toBeLessThanOrEqual(code!.x + 1);
      expect(await input.evaluate((node) => getComputedStyle(node).textAlign)).toBe("end");
      await input.focus();
      await expect(group).toHaveCSS("outline-style", /none|auto/);
    });

    test("a text field unit sits inside the same frame as its input", async ({ page }) => {
      const input = page.getByRole("textbox", { name: "Unit price" });
      const group = page.locator('[data-slot="input-group"]');
      const frame = await group.boundingBox();
      const code = await group.getByText("EUR").boundingBox();
      expect(code!.x + code!.width).toBeLessThanOrEqual(frame!.x + frame!.width);
      expect((await input.boundingBox())!.height).toBeLessThanOrEqual(frame!.height);
    });
  });
}
