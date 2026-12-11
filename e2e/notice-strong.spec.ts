import { test, expect, type Page } from "@playwright/test";

/** A strong Notice is one page-level row when wide, and drops its button below the sentence when narrow; it never clips. */
async function measure(page: Page, width: number) {
  const root = page.locator(`[data-fixture="strong-${width}"] [data-slot="notice"]`);
  return root.evaluate((el) => {
    const rect = (n: Element) => n.getBoundingClientRect();
    const button = el.querySelector("a,button")!;
    const text = el.querySelector('[data-part="notice-text"]');
    const box = rect(el);
    // The first rendered line of the sentence, not the (min-height) box that holds it.
    const range = document.createRange(); range.selectNodeContents(text!);
    const first = range.getClientRects()[0];
    const line = first.height;
    const t = text ? { top: first.top, bottom: rect(text).bottom } : null;
    const b = rect(button);
    return {
      strong: el.getAttribute("data-emphasis"), box: { l: box.left, r: box.right },
      button: { top: b.top, bottom: b.bottom, right: b.right, name: button.textContent },
      text: t ? { top: t.top, bottom: t.bottom } : null, line,
      clipped: text ? text.scrollWidth > text.clientWidth : true,
    };
  });
}

test("wide: icon, sentence and button share one row, the button at the inline end", async ({ page }) => {
  await page.goto("/?notice-strong");
  const m = await measure(page, 900);
  expect(m.strong).toBe("strong");
  expect(m.text, "text part exists").not.toBeNull();
  const buttonMid = (m.button.top + m.button.bottom) / 2;
  const firstLineMid = m.text!.top + m.line / 2;
  expect(Math.abs(buttonMid - firstLineMid), "button centre vs first line").toBeLessThanOrEqual(6);
  expect(m.box.r - m.button.right, "button near the inline end").toBeLessThanOrEqual(24);
  expect(m.clipped).toBe(false);
});

test("narrow: the button moves below the sentence, still at the inline end", async ({ page }) => {
  await page.goto("/?notice-strong");
  const m = await measure(page, 340);
  expect(m.text).not.toBeNull();
  expect(m.button.top, "button below text").toBeGreaterThanOrEqual(m.text!.bottom - 0.5);
  expect(m.box.r - m.button.right, "button near the inline end").toBeLessThanOrEqual(24);
  expect(m.clipped).toBe(false);
});

test("every tone renders a strong treatment with an accent and a filled icon circle", async ({ page }) => {
  await page.goto("/?notice-strong");
  const tones = await page.locator('[data-slot="notice"][data-emphasis="strong"]').evaluateAll((els) => els.map((el) => {
    const s = getComputedStyle(el); const circle = el.querySelector('[data-part="notice-icon"]');
    const c = circle ? getComputedStyle(circle) : null; const r = circle?.getBoundingClientRect();
    return { tone: el.getAttribute("data-tone"), accent: parseFloat(s.borderInlineStartWidth), bg: s.backgroundColor, circleBg: c?.backgroundColor, w: r?.width, h: r?.height };
  }));
  expect(tones.length).toBeGreaterThanOrEqual(8);
  for (const t of tones) {
    expect(t.accent, `${t.tone} accent`).toBeGreaterThanOrEqual(3);
    expect(t.circleBg, `${t.tone} circle filled`).not.toBe("rgba(0, 0, 0, 0)");
    expect(Math.round(t.w!), `${t.tone} circle size`).toBe(32);
    expect(Math.round(t.h!)).toBe(32);
  }
});
