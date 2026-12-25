import { expect, test } from "./test";

/** Pairs that share their first or last characters: comparing the two texts makes a replacement look like an insertion. */
const replacements = [
  { before: "250.5", text: "1,250.5" },
  { before: "2.5", text: "1,202.5" },
  { before: "10.25", text: "1,000.25" },
];

for (const { before, text } of replacements) {
  test(`${text} replaces the whole of ${before}`, async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/field-format.html");
    const field = page.getByRole("textbox", { name: "Amount" });

    await field.fill(before);
    await page.evaluate((value) => navigator.clipboard.writeText(value), text);
    await field.press("ControlOrMeta+a");
    await field.press("ControlOrMeta+v");
    await expect(field).toHaveValue(text);

    // A phone keyboard's suggestion or dictation replaces the selection without a paste event.
    await field.fill(before);
    await field.press("ControlOrMeta+a");
    await page.keyboard.insertText(text);
    await expect(field).toHaveValue(text);
  });
}

test("a second amount pasted into one that keeps its decimals is refused", async ({ page }) => {
  await page.goto("/field-format.html");
  const field = page.getByRole("textbox", { name: "Amount" });
  await field.fill("7.5");
  await field.press("Home");
  await page.keyboard.insertText("1,250.5");
  await expect(field).toHaveValue("7.5");
});
