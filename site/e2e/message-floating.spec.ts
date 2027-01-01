import { expect, test, type Page } from '@playwright/test';

/** One example of the page, by its name. It starts when it comes near the window. */
const example = (page: Page, name: string) => page.getByRole('region', { name, exact: true });

test('message toolbars do not add height or cover the next message', async ({ page }) => {
  await page.goto('/components/message');
  const themes = example(page, 'User and assistant in both themes');
  await themes.scrollIntoViewIfNeeded();
  await expect(themes.locator('[data-slot="message"]')).toHaveCount(4, { timeout: 15000 });
  const user = themes.locator('[data-slot="message"][data-from="user"]').first();
  const bubble = user.locator('[data-slot="message-bubble"]');
  const userToolbar = user.locator('[data-slot="message-meta"]');
  const assistant = themes.locator('[data-slot="message"][data-from="assistant"]').first();
  const userHeight = await user.evaluate((el) => el.getBoundingClientRect().height);
  const bubbleHeight = await bubble.evaluate((el) => el.getBoundingClientRect().height);
  expect(Math.abs(userHeight - bubbleHeight)).toBeLessThan(1);

  await example(page, 'Copy a reply').scrollIntoViewIfNeeded();
  const reply = example(page, 'Copy a reply').locator('[data-slot="message"]');
  await expect(reply).toBeVisible();
  const replyHeight = await reply.evaluate((el) => el.getBoundingClientRect().height);
  const bodyHeight = await reply.locator('[data-slot="message-body"]').evaluate((el) => el.getBoundingClientRect().height);
  expect(Math.abs(replyHeight - bodyHeight)).toBeLessThan(1);

  await expect(userToolbar).toHaveCSS('opacity', '0');
  await user.hover();
  await expect(userToolbar).toHaveCSS('opacity', '1');
  const toolbarBottom = await userToolbar.evaluate((el) => el.getBoundingClientRect().bottom);
  const nextTextTop = await assistant.locator('[data-slot="message-body"]').evaluate((el) => el.getBoundingClientRect().top);
  expect(toolbarBottom).toBeLessThanOrEqual(nextTextTop);

  await example(page, 'Grouped answer and model switch').scrollIntoViewIfNeeded();
  const grouped = example(page, 'Grouped answer and model switch').locator('[data-slot="message-group"]').first();
  const groupedMessages = grouped.locator('[data-slot="message"]');
  await expect(groupedMessages).toHaveCount(3);
  const firstGroupedToolbarBottom = await groupedMessages.nth(0).locator('[data-slot="message-meta"]').evaluate((el) => el.getBoundingClientRect().bottom);
  const secondGroupedTextTop = await groupedMessages.nth(1).locator('[data-slot="message-body"]').evaluate((el) => el.getBoundingClientRect().top);
  expect(firstGroupedToolbarBottom).toBeLessThanOrEqual(secondGroupedTextTop);

  await page.mouse.move(0, 0);
  await user.focus();
  await expect(userToolbar).toHaveCSS('opacity', '1');
  await page.keyboard.press('Tab');
  await expect(userToolbar.getByRole('button', { name: 'Edit' })).toBeFocused();
});

test.describe('touch', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test('a tap toggles the user toolbar and an outside tap closes it', async ({ page }) => {
    await page.goto('/components/message');
    await example(page, 'User and assistant in both themes').scrollIntoViewIfNeeded();
    const user = example(page, 'User and assistant in both themes').locator('[data-slot="message"][data-from="user"]').first();
    const toolbar = user.locator('[data-slot="message-meta"]');
    await expect(toolbar).toHaveCSS('opacity', '0');
    await user.locator('[data-slot="message-body"]').tap();
    await expect(toolbar).toHaveCSS('opacity', '1');
    await page.getByRole('heading', { name: 'Message', exact: true }).first().tap();
    await expect(toolbar).toHaveCSS('opacity', '0');
  });
});
