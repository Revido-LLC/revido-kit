import { test, expect } from "@playwright/test";

/** A self-padded Card owns its padding: composed with CardHeader, CardContent and CardFooter, the content is inset once, never twice. */
const PAD = { sm: 12, md: 16, lg: 24 } as const;

test("a padded Card insets its header, body and footer once, and spaces them by its own gap", async ({ page }) => {
  await page.goto("/?card-padding");
  for (const [padding, px] of Object.entries(PAD)) {
    const card = page.locator(`[data-fixture="card-${padding}"]`);
    const box = (await card.boundingBox())!;
    const inset = async (part: string) => {
      const part_ = (await card.locator(`[data-part="${part}"]`).boundingBox())!;
      return Math.round(part_.x - box.x - 1); // minus the 1px border
    };
    for (const part of ["title", "body"]) expect(await inset(part), `${padding} ${part} inset`).toBe(px);
    // The footer ends its row (actions on the right): its inset is measured at the end.
    const foot = (await card.locator('[data-part="foot"]').boundingBox())!;
    expect(Math.round(box.x + box.width - 1 - (foot.x + foot.width)), `${padding} footer end inset`).toBe(px);
    const header = (await card.locator('[data-slot="card-header"]').boundingBox())!;
    const content = (await card.locator('[data-slot="card-content"]').boundingBox())!;
    expect(Math.round(header.y - box.y - 1), `${padding} top inset`).toBe(px);
    expect(Math.round(content.y - (header.y + header.height)), `${padding} gap between header and body`).toBe(px);
  }
});
