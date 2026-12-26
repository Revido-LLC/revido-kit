import { expect, test } from "./test";

test("375px bottom sheet keeps its footer visible and vetoes a swipe close", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/decision-sheet.html");
  const dialog = page.getByRole("dialog", { name: "Estimate review" });
  const grabber = page.locator('[data-slot="sheet-grabber"]');
  const panel = page.locator('[data-slot="sheet-panel"]');
  const body = page.locator('[data-slot="dialog-body"]');
  const footer = page.locator('[data-slot="sheet-footer"]');
  await expect(dialog).toBeVisible();
  await expect(grabber).toBeVisible();
  // At rest: the sheet has finished sliding in and its end sits on the bottom of the screen.
  await expect.poll(async () => { const box = (await panel.boundingBox())!; return Math.abs(box.y + box.height - 812); }).toBeLessThan(0.5);
  expect((await panel.boundingBox())!.y).toBeLessThan(100);
  expect((await panel.boundingBox())!.height).toBeLessThanOrEqual(812 * 0.95 + 1);
  expect(Number.parseFloat(await panel.evaluate((element) => getComputedStyle(element).maxHeight))).toBeCloseTo(812 * 0.95, 0);

  const footerBefore = await footer.boundingBox();
  await body.evaluate((element) => { element.scrollTop = element.scrollHeight; });
  await expect.poll(() => body.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
  const footerAfter = await footer.boundingBox();
  expect(footerAfter!.y).toBeCloseTo(footerBefore!.y, 0);
  expect(footerAfter!.y + footerAfter!.height).toBeLessThanOrEqual(812);
  await expect(footer.getByRole("button", { name: "Approve" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Decide" })).toBeVisible();

  const swipeDown = async () => {
    const box = (await grabber.boundingBox())!;
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    // Past a quarter of the sheet's height, so it counts as a drag however slowly a busy machine moves the mouse.
    await page.mouse.move(x, y + 240, { steps: 5 });
    await page.mouse.up();
  };
  await swipeDown();
  await expect(page.getByTestId("close-requests")).toHaveText("1");
  await expect(dialog).toBeVisible();
  await body.getByRole("button", { name: "Allow close" }).click();
  await swipeDown();
  await expect(page.getByTestId("close-requests")).toHaveText("2");
  await expect(dialog).not.toBeVisible();
});

test("citation marker previews on focus and opens its source with Enter", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/decision-sheet.html");
  const marker = page.getByRole("button", { name: "Source 2: Planning call" });
  await marker.focus();
  await expect(page.getByText("The listing pages were added.")).toBeVisible();
  await marker.press("Enter");
  await expect(page.getByRole("status")).toHaveText("Opened source 2");
});
