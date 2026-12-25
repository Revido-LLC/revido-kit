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

    // Some on-screen keyboards and tools replace the selection without a paste event.
    await field.fill(before);
    await field.press("ControlOrMeta+a");
    await page.keyboard.insertText(text);
    await expect(field).toHaveValue(text);
  });
}

for (const { before, text } of replacements) {
  test(`undo and redo bring back ${before} and ${text}`, async ({ page }) => {
    await page.goto("/field-format.html");
    const field = page.getByRole("textbox", { name: "Amount" });
    await field.fill(before);
    await field.press("ControlOrMeta+a");
    await page.keyboard.insertText(text);
    await expect(field).toHaveValue(text);
    await field.press("ControlOrMeta+z");
    await expect(field).toHaveValue(before);
    await field.press("ControlOrMeta+Shift+z");
    await expect(field).toHaveValue(text);
    await field.blur();
    await expect(field).toHaveValue(text);
  });
}

test("undo and redo keep the way a number was typed", async ({ page }) => {
  await page.goto("/field-format.html");
  const field = page.getByRole("textbox", { name: "Amount" });
  await field.fill("");
  await page.keyboard.insertText("1,23");
  await page.keyboard.insertText("4");
  await expect(field).toHaveValue("1,234");
  await field.press("ControlOrMeta+z");
  await expect(field).toHaveValue("1,23");
  await field.blur();
  await expect(field).toHaveValue("1.23");

  await field.fill("1234");
  await field.blur();
  await expect(field).toHaveValue("1,234");
  await field.press("ControlOrMeta+a");
  await page.keyboard.insertText("1,23");
  await field.press("ControlOrMeta+z");
  await expect(field).toHaveValue("1,234");
  await field.press("ControlOrMeta+Shift+z");
  await expect(field).toHaveValue("1,23");
  await field.blur();
  await expect(field).toHaveValue("1.23");
});

test("undo tells two numbers with the same text apart", async ({ page }) => {
  await page.goto("/field-format.html");
  const field = page.getByRole("textbox", { name: "Amount" });
  await field.fill("1234");
  await field.blur();
  await expect(field).toHaveValue("1,234");
  await field.evaluate((input: HTMLInputElement) => { input.focus(); input.setSelectionRange(5, 5); });
  await field.press("Backspace");
  await expect(field).toHaveValue("1,23");
  await page.keyboard.insertText("4");
  await field.press("ControlOrMeta+a");
  await page.keyboard.insertText("1,23");
  await field.press("ControlOrMeta+z");
  await expect(field).toHaveValue("1,234");
  await field.press("ControlOrMeta+z");
  await expect(field).toHaveValue("1,23");
  await field.blur();
  await expect(field).toHaveValue("123");
});

test("a second amount pasted into one that keeps its decimals is refused", async ({ page }) => {
  await page.goto("/field-format.html");
  const field = page.getByRole("textbox", { name: "Amount" });
  for (const caret of [0, 3]) {
    await field.fill("7.5");
    // Not the Home key: the field uses it for its smallest value.
    await field.evaluate((input: HTMLInputElement, at) => input.setSelectionRange(at, at), caret);
    await page.keyboard.insertText("1,250.5");
    await expect(field).toHaveValue("7.5");
  }
});

test("a refused edit does not change how the next one is read", async ({ page }) => {
  await page.goto("/field-format.html");
  const field = page.getByRole("textbox", { name: "Amount" });
  await field.fill("250.5");
  await field.press("ControlOrMeta+a");
  await field.press("x");
  await expect(field).toHaveValue("250.5");
  // Extensions and on-screen keyboards insert this way; the browser sends no `beforeinput` for it.
  await field.evaluate((input: HTMLInputElement) => { input.setSelectionRange(0, 0); document.execCommand("insertText", false, "100,"); });
  await expect(field).toHaveValue("250.5");
});

test("Backspace brings back the number that was there", async ({ page }) => {
  await page.goto("/field-format.html");
  const field = page.getByRole("textbox", { name: "Amount" });
  await field.fill("");
  await field.pressSequentially("1,234");
  await field.press("Backspace");
  await expect(field).toHaveValue("1,23");
  await field.blur();
  await expect(field).toHaveValue("1.23");
});

test("undo and redo leave a number alone once the field has written it", async ({ page }) => {
  await page.goto("/field-format.html");
  const field = page.getByRole("textbox", { name: "Amount" });
  await field.fill("");
  await field.pressSequentially("1234");
  await field.blur();
  await expect(field).toHaveValue("1,234");
  await field.focus();
  for (const keys of ["ControlOrMeta+z", "ControlOrMeta+z", "ControlOrMeta+Shift+z", "ControlOrMeta+Shift+z"]) {
    await field.press(keys);
    await expect(field).toHaveValue("1,234");
  }
  await field.blur();
  await expect(field).toHaveValue("1,234");
});
