import {test, expect, type Page} from '@playwright/test';
import {expectCopied} from './clipboard';

const choose = (page: Page, name: string) => page.getByRole('radiogroup', {name: 'Sample app'}).getByText(name).click();
const app = (page: Page, name: string) => page.getByRole('group', {name: `${name}, a sample app you can use`});

test('the headline and the first sample app are in the page before any script runs', async ({browser}) => {
  const context = await browser.newContext({javaScriptEnabled: false});
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.getByRole('heading', {level: 1})).toHaveText(/One kit\.\s*Any kind of app\./);
  await expect(app(page, 'Projects').getByText('Trail conditions on the map')).toBeVisible();
  await context.close();
});

test('each sample app has its own theme, and the site around it keeps the site’s', async ({page}) => {
  await page.goto('/');
  const start = page.getByRole('main').getByRole('link', {name: 'Get started'}).first();
  const site = await start.evaluate(link => getComputedStyle(link).backgroundColor);
  const seen = new Set<string>();
  for (const [name, part] of [['Projects', 'All work'], ['Clinic', 'Book a visit'], ['Finance', 'Latest payments'], ['Support', 'Maya Fontaine']] as const) {
    await choose(page, name);
    await expect(app(page, name).getByText(part).first()).toBeVisible({timeout: 30_000});
    seen.add(await app(page, name).evaluate(window => getComputedStyle(window).getPropertyValue('--primary').trim()));
    await expect(page.getByText('Same components, another theme:')).toBeVisible();
  }
  expect(seen.size).toBe(4);
  expect(await start.evaluate(link => getComputedStyle(link).backgroundColor)).toBe(site);
});

test('people can use the sample apps: move a task, book a visit, send a reply', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 1000});
  await page.goto('/');
  const projects = app(page, 'Projects');
  // A click before the page is ready does nothing, so try until the menu is there.
  const done = page.getByRole('menuitem', {name: 'Move to Done'});
  await expect(async () => {
    if (!await done.isVisible()) await projects.getByRole('button', {name: 'Move Trail conditions on the map'}).click({timeout: 2000});
    await expect(done).toBeVisible({timeout: 2000});
  }).toPass();
  await done.click();
  await expect(projects.locator('section').filter({hasText: 'Sign in with a passkey'})).toContainText('Trail conditions on the map');

  await choose(page, 'Clinic');
  const clinic = app(page, 'Clinic');
  await clinic.getByText(/^\d\d:\d\d$/).first().click({timeout: 30_000});
  await clinic.getByRole('button', {name: 'Book Hana'}).click();
  await expect(clinic.getByText(/^Hana Mori is booked for 14 Oct 2026/)).toBeVisible();

  await choose(page, 'Support');
  const support = app(page, 'Support');
  await support.getByRole('button', {name: 'Send', exact: true}).click({timeout: 30_000});
  await expect(support.getByText('I changed it to Rue des Lilas 12.', {exact: false}).first()).toBeVisible();
  await expect(support.getByRole('button', {name: 'Send', exact: true})).toHaveCount(0);
});

for (const width of [320, 390, 820]) {
  test(`nothing makes the home page scroll sideways at ${width} px`, async ({page}) => {
    await page.setViewportSize({width, height: 900});
    await page.goto('/');
    for (const name of ['Projects', 'Clinic', 'Finance', 'Support']) {
      await choose(page, name);
      await expect(app(page, name)).toBeVisible({timeout: 30_000});
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), name).toBeLessThanOrEqual(0);
    }
  });
}

test('the top and the end of the page, and the docs, offer the same one line to set up an app', async ({page, context}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  const copies = page.getByRole('button', {name: 'Copy the setup command'});
  await expect(copies).toHaveCount(2);
  for (const copy of await copies.all()) await expectCopied(page, () => copy.click(), text => expect(text).toBe('npx @revido/kit init'));
  await page.goto('/docs');
  await expect(page.getByRole('figure', {name: 'setup command', exact: true}).locator('code')).toHaveText('npx @revido/kit init');
});
