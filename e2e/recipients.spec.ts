import type { RecipientFieldsValue } from "../src";
import { expect, test, type Page } from "./test";

const value = async (page: Page) => JSON.parse((await page.getByTestId("value").textContent())!) as Required<RecipientFieldsValue>;
const emails = async (page: Page, line: "to" | "cc" | "bcc" = "to") => (await value(page))[line].map(({ email }) => email);
const field = (page: Page, name = "To") => page.getByRole("combobox", { name, exact: true });
const chip = (page: Page, name: RegExp | string) => page.getByRole("row", { name });

test("typing makes chips from separators, suggestions and leaving", async ({ page }) => {
  await page.goto("/recipients.html");
  await field(page).pressSequentially("ann@example.com,bob@example.com;cas@example.com dirk");
  expect(await emails(page)).toEqual(["ann@example.com", "bob@example.com", "cas@example.com"]);
  await field(page).fill("");
  await field(page).pressSequentially('"Berg, Eva" <eva@example.com>,');
  expect((await value(page)).to[3]).toEqual({ name: "Berg, Eva", email: "eva@example.com" });
  await field(page).pressSequentially("exam");
  await expect(page.getByRole("option")).toHaveCount(4);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await field(page).pressSequentially("lisa");
  await page.getByRole("option", { name: /Lisa Bos/ }).click();
  await expect(field(page)).toBeFocused();
  await field(page).pressSequentially("last@example.com");
  await page.getByRole("button", { name: "Send" }).click();
  expect(await emails(page)).toEqual(["ann@example.com", "bob@example.com", "cas@example.com", "eva@example.com", "mark@example.com", "lisa@example.com", "last@example.com"]);
  await expect(page.getByTestId("sent")).toContainText("last@example.com");
});

test("a send shortcut sees the address that is still text", async ({ page }) => {
  await page.goto("/recipients.html");
  await field(page).pressSequentially("ann@example.com");
  await page.keyboard.press("Control+Enter");
  await expect(page.getByTestId("sent")).toContainText("ann@example.com");
});

test("suggestions from a search", async ({ page }) => {
  await page.goto("/recipients.html?search&one");
  await field(page, "Send to").pressSequentially("so");
  await expect(page.getByRole("status", { name: "Loading options" })).toBeVisible();
  await expect(page.getByRole("option", { name: /Sofia Romano/ })).toBeVisible();
  await page.keyboard.press("Tab");
  expect(await emails(page)).toEqual(["sofia@example.net"]);
  await expect(field(page, "Send to")).toBeFocused();
});

test("paste reads names and lists, and leaves plain words alone", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const paste = async (text: string) => {
    await page.evaluate((copied) => navigator.clipboard.writeText(copied), text);
    await field(page).press("ControlOrMeta+v");
  };
  // A test that runs next to this one can use the clipboard in between: start again.
  await expect(async () => {
    await page.goto("/recipients.html");
    await paste('Mark Visser <mark@example.com>, "Bos, Lisa" <lisa@example.com>;amir@example.org\nnot an address');
    expect(await emails(page)).toEqual(["mark@example.com", "lisa@example.com", "amir@example.org", "not an address"]);
    await expect(chip(page, "not an address, Not a valid address")).toBeVisible({ timeout: 1000 });
    await paste("sofia");
    await expect(field(page)).toHaveValue("sofia", { timeout: 1000 });
    await paste("@example.net");
    expect(await emails(page)).toHaveLength(5);
  }).toPass({ timeout: 20_000 });
});

test("the keyboard walks, edits, moves and removes chips", async ({ page }) => {
  await page.goto("/recipients.html?count=3");
  await field(page).focus();
  await page.keyboard.press("Backspace");
  await expect(chip(page, /Amir/)).toBeFocused();
  await expect(page.getByRole("tooltip")).toHaveText("Amir Haddad 3 <person3@example.com>");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  await expect(chip(page, /Amir/)).toBeFocused();
  await page.keyboard.press("Backspace");
  await expect(field(page)).toBeFocused();
  expect(await emails(page)).toEqual(["person1@example.com", "person2@example.com"]);
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(chip(page, /Mark/)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(field(page)).toHaveValue("Mark Visser 1 <person1@example.com>");
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("new@example.com");
  await page.keyboard.press("Enter");
  expect(await emails(page)).toEqual(["new@example.com", "person2@example.com"]);
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Space");
  await expect(page.getByRole("menuitem", { name: "Edit" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(chip(page, /Lisa/)).toBeFocused();
  await page.keyboard.press("Space");
  await page.getByRole("menuitem", { name: "Move to Bcc" }).press("Enter");
  expect(await emails(page, "bcc")).toEqual(["person2@example.com"]);
  await expect(field(page)).toBeFocused();
  // One tab stop for the chips and one for the input.
  await page.keyboard.press("Shift+Tab");
  await expect(chip(page, /new@/)).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(page.getByRole("button", { name: "Before" })).toBeFocused();
});

test("the arrow keys follow right-to-left text", async ({ page }) => {
  await page.goto("/recipients.html?count=2&rtl");
  await field(page).focus();
  await page.keyboard.press("ArrowRight");
  await expect(chip(page, /Lisa/)).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(chip(page, /Mark/)).toBeFocused();
  const [first, second] = [await chip(page, /Mark/).boundingBox(), await chip(page, /Lisa/).boundingBox()];
  expect(first!.x).toBeGreaterThan(second!.x);
});

test("a mouse edits with a double click, removes, and moves by the menu and by dragging", async ({ page }) => {
  await page.goto("/recipients.html?count=3&cc=1");
  await chip(page, /Mark Visser 1,/).dblclick();
  await expect(field(page)).toHaveValue(/person1@example.com/);
  await expect(field(page)).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(chip(page, /Mark Visser 1,/)).toBeFocused();
  await page.getByRole("button", { name: /Remove Lisa/ }).click();
  expect(await emails(page)).toEqual(["person1@example.com", "person3@example.com"]);
  await chip(page, /Amir/).click({ button: "right" });
  await page.getByRole("menuitem", { name: "Edit" }).click();
  await expect(field(page)).toBeFocused();
  await expect(field(page)).toHaveValue(/person3@example.com/);
  await page.keyboard.press("Escape");
  await chip(page, /Amir/).getByText(/Amir/).dragTo(field(page, "Cc"));
  await expect.poll(() => emails(page, "cc")).toEqual(["person41@example.com", "person3@example.com"]);
  expect(await emails(page)).toEqual(["person1@example.com"]);
});

test("Cc and Bcc open, fold away empty, and all lines fold to one", async ({ page }) => {
  await page.goto("/recipients.html?count=5&bcc=2&fold&variant=plain");
  const folded = page.getByRole("button", { name: "Mark, Lisa and 3 more · 2 in Bcc" });
  await folded.click();
  await expect(field(page)).toBeFocused();
  await page.getByRole("button", { name: "Before" }).focus();
  // Folded, Cc stays in reach and opens at once.
  await expect(folded).toBeVisible();
  await expect(page.getByRole("button", { name: "Add Bcc" })).toHaveCount(0);
  await page.getByRole("button", { name: "Add Cc" }).click();
  await expect(field(page, "Cc")).toBeFocused();
  // Menus and suggestions live elsewhere in the page but belong to the field.
  await chip(page, /Mark Visser 1,/).click({ button: "right" });
  await expect(page.getByRole("menu")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(field(page, "Cc")).toBeVisible();
  await page.getByRole("button", { name: "Before" }).focus();
  await expect(folded).toBeVisible();
  await expect(field(page, "Cc")).toHaveCount(0);
});

test("a click on a button under the field arrives although the lines fold and grow", async ({ page }) => {
  await page.goto("/recipients.html?count=5&bcc=2&fold&variant=plain");
  await page.getByRole("button", { name: /and 3 more/ }).click();
  await field(page).pressSequentially("last@example.com");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByTestId("sent")).toContainText("last@example.com");
  await expect(page.getByRole("button", { name: /and 4 more/ })).toBeVisible();
});

test("a plain row is 40px and its buttons stay on the To line", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const count of [0, 1]) {
    await page.goto(`/recipients.html?count=${count}&variant=plain`);
    expect((await page.locator('[data-slot="recipient-field"]').boundingBox())!.height).toBe(40);
  }
  await page.goto("/recipients.html?count=8&variant=plain&long");
  const row = (await page.locator('[data-slot="recipient-field"]').boundingBox())!;
  const cc = (await page.getByRole("button", { name: "Add Cc" }).boundingBox())!;
  expect(cc.y - row.y).toBeLessThan(40);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("a chip as wide as the row ends in an ellipsis and keeps its focus ring", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const query of ["variant=plain&composer", "variant=plain&composer&cc=5&bcc=5", "wrong"]) {
    await page.goto(`/recipients.html?count=5&long&${query}`);
    const chips = page.locator('[data-slot="recipient-field-chip"]');
    await expect(chips.first()).toBeVisible();
    for (const { start, end, height } of await chips.evaluateAll((all) => all.map((element) => {
      const chip = element.getBoundingClientRect();
      const row = element.closest('[data-slot="recipient-field-control"]')!.firstElementChild!.getBoundingClientRect();
      return { start: chip.left - row.left, end: row.right - chip.right, height: chip.height };
    }))) {
      // 2px for the ring: the row scrolls when it grows tall, so it cuts off whatever is outside.
      expect(start).toBeGreaterThanOrEqual(2);
      expect(end).toBeGreaterThanOrEqual(2);
      expect(height).toBe(28);
    }
    const long = chips.filter({ hasText: "very-long-mailbox" }).locator('[data-slot="chip-label"]');
    expect(await long.evaluate((label) => label.scrollWidth > label.clientWidth && getComputedStyle(label).textOverflow === "ellipsis")).toBe(true);
  }
});

test("on a phone an empty input takes no row, and a status with To and Cc fits the composer", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  for (const query of ["count=2&cc=2&status", "count=1&long&cc=5", "count=5", "count=8&cc=1"].flatMap((people) => [`variant=plain&composer&${people}`, people])) {
    await page.goto(`/recipients.html?${query}`);
    await expect(chip(page, /Mark Visser 1,/)).toBeVisible();
    const lines = await page.locator('[data-slot="recipient-field-control"]').evaluateAll((all) => all.map((control) => {
      const box = (element: Element) => element.getBoundingClientRect();
      const last = [...control.querySelectorAll('[data-slot="recipient-field-chip"]')].at(-1)!;
      return { below: box(control).bottom - box(last).bottom, input: box(control.querySelector("input")!).top - box(last).top };
    }));
    for (const { below, input } of lines) {
      expect(below, query).toBeLessThan(8);
      expect(Math.abs(input), query).toBeLessThan(2);
    }
  }
  await page.goto("/recipients.html?variant=plain&composer&count=2&cc=2&status");
  const header = page.locator('[data-slot="composer-surface-header"] > div > div');
  await expect(header.getByText("Mark Visser 1")).toBeVisible();
  expect(await header.evaluate((element) => element.scrollHeight - element.clientHeight)).toBeLessThanOrEqual(0);
  // The focus moves nothing, so a click on a button below it is never lost.
  const height = (await header.boundingBox())!.height;
  await field(page).focus();
  expect((await header.boundingBox())!.height).toBe(height);
});

test("the keyboard scrolls a prepared reply that is taller than its composer", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 500 });
  await page.goto("/recipients.html?variant=plain&composer&tall");
  const text = page.locator('[data-slot="composer-surface-text"]');
  await expect(text).toHaveAttribute("tabindex", "0");
  await text.focus();
  await page.keyboard.press("End");
  await expect.poll(() => text.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
  await page.goto("/recipients.html?variant=plain&composer&count=1");
  await expect(chip(page, /Mark Visser 1,/)).toBeVisible();
  await expect(text).not.toHaveAttribute("tabindex");
});

test("a header that scrolls shows its focus ring, which its fade would cut off", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 500 });
  await page.goto("/recipients.html?variant=plain&composer&note");
  const region = page.locator('[data-slot="composer-surface-header"] [tabindex="0"]');
  await expect(region).toBeVisible();
  await page.getByRole("button", { name: "Before" }).focus();
  const ring = () => region.evaluate((element) => getComputedStyle(element.parentElement!).boxShadow);
  const idle = await ring();
  await page.keyboard.press("Tab");
  await expect(region).toBeFocused();
  expect(await ring()).not.toBe(idle);
  expect(await ring()).toContain("0px 0px 0px 2px");
  expect(await region.evaluate((element) => getComputedStyle(element.parentElement!).maskImage)).toBe("none");
});

test("a suggestion has no tick box: choosing it makes a chip", async ({ page }) => {
  await page.goto("/recipients.html?variant=plain");
  await field(page).pressSequentially("lisa");
  await expect(page.getByRole("option", { name: /Lisa Bos/ })).toBeVisible();
  await expect(page.locator('[data-slot="option-selection"]')).toBeHidden();
  // Not its box: that still grows with the list.
  const avatar = await page.getByRole("option", { name: /Lisa Bos/ }).locator('[data-slot="avatar"]').evaluate((element: HTMLElement) => [element.offsetWidth, element.offsetHeight]);
  expect(avatar[0]).toBe(avatar[1]);
});

test("a screen reader gets names, states and changes", async ({ page }) => {
  await page.goto("/recipients.html?count=1&wrong&cc=1");
  await expect(page.getByRole("group", { name: "Recipients" }).first()).toMatchAriaSnapshot(`
    - group "Recipients":
      - text: To
      - grid "Recipients":
        - row "Mark Visser 1, person1@example.com"
        - row "mark@example, Not a valid address"
      - combobox "To"
      - button "Add Bcc"
  `);
  await expect(field(page)).toHaveAccessibleDescription(/“mark@example” is not a valid email address/);
  await field(page).pressSequentially("person41@example.com,");
  await expect(page.getByRole("status").filter({ hasText: "person41@example.com is already in Cc" })).toHaveCount(1);
  await field(page).pressSequentially("ann@example.com,");
  await expect(page.getByRole("status").filter({ hasText: "ann@example.com added" })).toHaveCount(1);
});

test.describe("touch @webkit", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test("a tap opens the chip's menu, and Cc opens with the focus in it", async ({ page }) => {
    await page.goto("/recipients.html?count=2&variant=plain");
    await expect(page.getByRole("button", { name: /Remove/ })).toHaveCount(0);
    await chip(page, /Mark/).tap();
    await page.getByRole("menuitem", { name: "Move to Cc" }).tap();
    await expect.poll(() => emails(page, "cc")).toEqual(["person1@example.com"]);
    await chip(page, /Lisa/).tap();
    await page.getByRole("menuitem", { name: "Remove" }).tap();
    await expect.poll(() => emails(page)).toEqual([]);
    await page.getByRole("button", { name: "Add Bcc" }).tap();
    await expect(field(page, "Bcc")).toBeFocused();
    // An on-screen keyboard inserts text without telling which key was pressed.
    await page.keyboard.insertText("ann@example.com,");
    await expect.poll(() => emails(page, "bcc")).toEqual(["ann@example.com"]);
    await field(page, "Bcc").pressSequentially("lis");
    await page.getByRole("option", { name: /Lisa/ }).tap();
    await expect.poll(() => emails(page, "bcc")).toEqual(["ann@example.com", "lisa@example.com"]);
  });

  test("the text of the input is large enough that a phone does not zoom in", async ({ page }) => {
    await page.goto("/recipients.html?variant=plain");
    expect(await field(page).evaluate((input) => parseFloat(getComputedStyle(input).fontSize))).toBeGreaterThanOrEqual(16);
  });
});
