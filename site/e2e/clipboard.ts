import { expect, type Page } from '@playwright/test';

/** Copies, then checks the clipboard. Tests that run side by side can share one clipboard, so when another test wrote in between it copies again. */
export async function expectCopied(page: Page, copy: () => Promise<unknown>, check: (text: string) => unknown) {
  await expect(async () => {
    await copy();
    check(await page.evaluate(() => navigator.clipboard.readText()));
  }).toPass({ timeout: 20_000 });
}
