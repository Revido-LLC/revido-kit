import { expect, test, type Page } from "@playwright/test";

// A Tooltip around a link-style Button must open on hover and keyboard focus, and React Aria must not warn that the
// trigger is not focusable. The Button forms that render an <a> used to drop the props the Tooltip injects. "Plain"
// (a Button with onPress) is the baseline that always worked.

/** React Aria opens a hover tooltip on pointer movement over the trigger, so move in from outside, as a person does. */
async function hoverOver(page: Page, name: string) {
  const box = (await page.getByRole(name === "Plain" ? "button" : "link", { name }).boundingBox())!;
  await page.mouse.move(box.x - 20, box.y + box.height / 2);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 8 });
  await page.mouse.move(box.x + box.width / 2 + 1, box.y + box.height / 2 + 1);
}

for (const name of ["Plain", "Document link", "Router link", "As child"]) {
  test(`${name}: the tooltip opens on hover and on keyboard focus without a Focusable warning`, async ({ page }) => {
    const warnings: string[] = [];
    page.on("console", (message) => { if (message.text().includes("Focusable")) warnings.push(message.text()); });
    await page.goto("/tooltip-link.html");
    const control = page.getByRole(name === "Plain" ? "button" : "link", { name });
    await expect(control).toBeVisible();
    await expect(control).toHaveAttribute("tabindex", /.*/);
    await hoverOver(page, name);
    await expect(page.getByRole("tooltip")).toHaveText(name);
    await expect(control).toHaveAttribute("aria-describedby", /.+/);
    await page.mouse.move(0, 0, { steps: 4 });
    await expect(page.getByRole("tooltip")).toHaveCount(0);
    await page.keyboard.press("Tab");
    await control.focus();
    await expect(page.getByRole("tooltip")).toHaveText(name);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("tooltip")).toHaveCount(0);
    expect(warnings).toEqual([]);
  });
}
