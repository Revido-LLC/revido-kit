import { expect, test } from "./test";

/** `useConfirm` opens its dialog from code, so the places it can be asked from decide where focus goes back to. */
for (const reducedMotion of ["reduce", "no-preference"] as const) {
  for (const where of ["page", "sheet"]) {
    for (const from of ["button", "menu"]) {
      test(`asks from a ${from} on the ${where} and goes back there, motion ${reducedMotion}`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion });
        await page.goto("/confirm.html");
        if (where === "sheet") {
          await page.getByRole("button", { name: "Open sheet" }).click();
          await expect(page.getByRole("dialog", { name: "Task" })).toBeVisible();
          // React Aria focuses a new dialog again after 500ms. A question closed in that very moment leaves focus on the sheet.
          await page.waitForTimeout(700);
        }
        const opener = page.getByRole("button", { name: from === "button" ? `Delete on the ${where}` : `Actions on the ${where}` });
        const question = page.getByRole("alertdialog", { name: "Delete the task?" });
        const ask = async () => {
          await opener.click();
          if (from === "menu") await page.getByRole("menuitem", { name: "Delete" }).click();
          await expect(question).toBeVisible();
          await expect.poll(() => question.evaluate((el) => el.contains(document.activeElement))).toBe(true);
        };

        await ask();
        await page.keyboard.press("Escape");
        await expect(page.locator("output")).toHaveText(`${where}: false`);
        await expect(question).toHaveCount(0);
        await expect(opener).toBeFocused();

        await ask();
        await question.getByRole("button", { name: "Delete" }).click();
        await expect(page.locator("output")).toHaveText(`${where}: true`);
        await expect(question).toHaveCount(0);
        await expect(opener).toBeFocused();
        if (where === "sheet") await expect(page.getByRole("dialog", { name: "Task" })).toBeVisible();
      });
    }
  }
}
