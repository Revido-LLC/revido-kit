import { expect, test, type Page } from "./test";

// The look is a set of theme values. These check what the browser paints, because the class names stay the same.

const style = (page: Page, selector: string, property: string) =>
  page.locator(selector).first().evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);
const TRACK = '[role="radiogroup"]';
const isPill = (radius: string) => parseFloat(radius) > 100;

test("the default theme has 8px buttons and tabs, pill badges and a lifted card", async ({ page }) => {
  await page.goto("/theme-look.html");
  for (const selector of ['button:text-is("Save")', '[aria-label="Add"]', TRACK]) {
    expect(await style(page, selector, "border-top-left-radius"), selector).toBe("8px");
  }
  expect(isPill(await style(page, '[data-slot="badge"]', "border-top-left-radius"))).toBe(true);
  expect(await style(page, '[data-testid="card"]', "box-shadow")).toMatch(/1px 2px/);
});

test("one theme restyles buttons, tabs, badges, cards, fields and the page", async ({ page }) => {
  await page.goto("/theme-look.html?soft");
  for (const selector of ['button:text-is("Save")', 'button:text-is("Assign")', '[aria-label="Add"]', TRACK, '[aria-label="Search"]']) {
    expect(await style(page, selector, "border-top-left-radius"), selector).toBe("8px");
  }
  expect(await style(page, '[data-slot="badge"]', "border-top-left-radius")).toBe("6px");
  // The selected tab sits 2px inside its track, so its corner is 2px tighter.
  expect(await style(page, `${TRACK} [role="radio"]`, "border-top-left-radius")).toBe("6px");
  // An attached group rounds only its outer edge; a button that asks for a pill stays one.
  expect(await style(page, 'button:text-is("Previous")', "border-top-left-radius")).toBe("8px");
  expect(await style(page, 'button:text-is("Previous")', "border-top-right-radius")).toBe("0px");
  expect(await style(page, 'button:text-is("Next")', "border-top-right-radius")).toBe("8px");
  expect(isPill(await style(page, 'button:text-is("Always round")', "border-top-left-radius"))).toBe(true);

  const visibleShadow = /rgba?\([^)]*[^0)]\) [-\d]/;
  expect(await style(page, '[data-testid="card"]', "box-shadow")).not.toMatch(/[1-9]\d*px/);
  expect(await style(page, '[data-testid="page"]', "background-color")).toBe(await style(page, '[data-testid="card"]', "background-color"));
  await page.getByLabel("Name").hover();
  expect(await style(page, '[aria-label="Name"]', "box-shadow")).not.toMatch(visibleShadow);
});

for (const query of ["", "?dark", "?soft", "?soft&dark"]) {
  test(`a card shows its focus ring beside a flat or lifted shadow (${query || "default"})`, async ({ page }) => {
    await page.goto(`/theme-look.html${query}`);
    await page.getByRole("button", { name: "Invoice 104" }).focus();
    await expect.poll(() => style(page, '[data-testid="card"]', "box-shadow")).toMatch(/0px 0px 0px 2px/);
  });
}
