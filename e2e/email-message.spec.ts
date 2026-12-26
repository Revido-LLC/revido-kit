import { createRequire } from "node:module";
import { expect, test } from "./test";

const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");

const open = (query: string) => `/email-message.html?${query}`;

for (const width of [360, 390, 600, 900]) for (const dir of ["ltr", "rtl"]) {
  test(`email never widens the page at ${width}px, ${dir}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(open(`dir=${dir}`));
    await page.locator('[data-slot="email-recipients"]').first().waitFor();
    for (const trigger of await page.locator('[data-slot="email-recipients"]').all()) await trigger.click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });
}

test("a wide table scrolls inside the email and takes keyboard focus", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(open("example=HTML with a wide table"));
  const region = page.locator('[data-slot="email-body"] [tabindex="0"]');
  await expect(region).toBeVisible();
  expect(await region.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
});

test("the body lines up with the name on a wide column and with the avatar on a narrow one", async ({ page }) => {
  const start = (slot: string) => page.locator(`[data-slot="${slot}"]`).first().evaluate((element) => Math.round(element.getBoundingClientRect().left));
  await page.setViewportSize({ width: 900, height: 800 });
  await page.goto(open("example=HTML with a wide table"));
  await expect(page.locator('[data-slot="email-address"]')).toBeVisible();
  expect(await start("email-body")).toBe(await start("email-sender"));
  await page.setViewportSize({ width: 390, height: 800 });
  await expect(page.locator('[data-slot="email-address"]')).toBeHidden();
  expect(await start("email-body")).toBe(await start("avatar"));
});

test("opening an email leaves its name and date in place", async ({ page }) => {
  for (const width of [390, 900]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(open("example=Thread"));
    const email = page.locator('[data-slot="email-message"]').first();
    const top = (slot: string) => email.locator(slot).evaluate((element) => element.getBoundingClientRect().top);
    const before = await top('[data-slot="email-sender"]') - await top("time");
    await email.click();
    await expect(email).toHaveAttribute("data-expanded", "true");
    expect(await top('[data-slot="email-sender"]') - await top("time")).toBe(before);
  }
});

for (const [look, query] of [["light", ""], ["dark", "theme=dark"], ["right-to-left", "dir=rtl"]] as const) for (const width of [390, 900]) {
  test(`axe finds nothing in ${look} at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(open(query));
    await page.getByRole("button", { name: "Show quoted text" }).click();
    for (const trigger of await page.locator('[data-slot="email-recipients"]').all()) await trigger.click();
    await page.addScriptTag({ path: axePath });
    const found = await page.evaluate(async () => {
      const { violations } = await (window as unknown as { axe: { run: (selector: string) => Promise<{ violations: { id: string; nodes: { html: string; failureSummary?: string }[] }[] }> } }).axe.run('[data-slot="email-message"], [data-slot="email-thread"]');
      return violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(({ html, failureSummary }) => `${html} ${failureSummary}`) }));
    });
    expect(found).toEqual([]);
  });
}
