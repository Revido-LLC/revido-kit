import { test, expect, type Page } from "@playwright/test";

/**
 * WCAG contrast of the Kit's real rendering: every Button variant in every state, every Badge and Callout tone, in both
 * themes on every surface tier. Colours come from the browser's resolved styles (CSS variables, color-mix and alpha
 * composited down the ancestor chain), not from token tables, so a state that only exists as a hover layer is measured too.
 * Text needs 4.5:1 (1.4.3); icons and dots need 3:1 (1.4.11). Disabled controls are exempt. Border contrast is reported, not asserted.
 */
const TIERS = ["background", "raised", "sunken", "canvas", "popover", "dialog"] as const;
const VARIANTS = ["primary", "secondary", "outline", "ghost", "quiet", "danger", "link"] as const;
const STATES = ["rest", "hover", "pressed", "focus-visible"] as const;
const BADGE_VARIANTS = ["soft", "outline", "dot"] as const;
const BADGE_TONES = ["neutral", "primary", "success", "warning", "danger", "info"] as const;
const CALLOUTS = ["neutral", "info", "success", "warning", "danger"] as const;

type Rgba = [number, number, number, number];
const lin = (v: number) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = ([r, g, b]: number[]) => 0.2126 * lin(r!) + 0.7152 * lin(g!) + 0.0722 * lin(b!);
const ratio = (a: number[], b: number[]) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return Math.round(((hi! + 0.05) / (lo! + 0.05)) * 100) / 100; };

/** Foreground, border and effective background (composited down the tree) of an element, as 8-bit sRGB. */
async function sample(page: Page, selector: string) {
  return page.evaluate((sel) => {
    const el = document.querySelector(sel) as HTMLElement | null;
    if (!el) return null;
    const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const rgba = (css: string): number[] => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = "#000"; ctx.fillStyle = css; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; return [d[0]!, d[1]!, d[2]!, d[3]! / 255]; };
    const over = (top: number[], base: number[]) => { const a = top[3]!; return [0, 1, 2].map((i) => top[i]! * a + base[i]! * (1 - a)).concat(1); };
    const layers: number[][] = [];
    for (let node: Element | null = el; node; node = node.parentElement) layers.push(rgba(getComputedStyle(node).backgroundColor));
    let bg = [255, 255, 255, 1];
    for (const layer of layers.reverse()) bg = over(layer, bg);
    const style = getComputedStyle(el);
    return { fg: over(rgba(style.color), bg), bg, border: style.borderTopWidth !== "0px" ? over(rgba(style.borderTopColor), bg) : null };
  }, selector) as Promise<{ fg: Rgba; bg: Rgba; border: Rgba | null } | null>;
}

const rows: { theme: string; tier: string; item: string; state: string; kind: string; ratio: number; need: number }[] = [];
let flushed = 0;
/** Append this test's rows to CONTRAST_TABLE (one JSON array per line), so the table survives worker restarts. */
async function flush() {
  if (!process.env.CONTRAST_TABLE) return;
  const { appendFileSync } = await import("node:fs");
  appendFileSync(process.env.CONTRAST_TABLE, `${JSON.stringify(rows.slice(flushed))}\n`);
  flushed = rows.length;
}
const record = (theme: string, tier: string, item: string, state: string, kind: string, value: number, need: number) => rows.push({ theme, tier, item, state, kind, ratio: value, need });

for (const theme of ["light", "dark"] as const) {
  test(`every Button variant, state and surface tier has AA text (${theme})`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto(`/contrast.html?theme=${theme}`);
    await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
    for (const tier of TIERS) {
      for (const variant of VARIANTS) {
        const selector = `[data-tier="${tier}"] [data-m="button:${variant}"]`;
        const button = page.locator(selector);
        for (const state of STATES) {
          await page.mouse.move(0, 0);
          await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
          if (state === "hover") await button.hover();
          if (state === "pressed") { await button.hover(); await page.mouse.down(); }
          if (state === "focus-visible") { await page.keyboard.press("Shift"); await button.focus(); }
          const s = await sample(page, selector);
          if (state === "pressed") await page.mouse.up();
          if (!s) continue;
          record(theme, tier, `button:${variant}`, state, "text", ratio(s.fg, s.bg), 4.5);
          if (variant === "outline" && s.border) record(theme, tier, `button:${variant}`, state, "border (informational)", ratio(s.border, s.bg), 0);
        }
      }
    }
    await flush();
    const failing = rows.filter((row) => row.theme === theme && row.item.startsWith("button") && row.ratio < row.need);
    expect(failing, `Button text below 4.5:1 in ${theme}:\n${failing.map((row) => `${row.tier} ${row.item} ${row.state} ${row.ratio}`).join("\n")}`).toEqual([]);
  });

  test(`every Badge and Callout tone has AA text and 3:1 icons and dots (${theme})`, async ({ page }) => {
    await page.goto(`/contrast.html?theme=${theme}`);
    for (const tier of TIERS) {
      for (const variant of BADGE_VARIANTS) for (const tone of BADGE_TONES) {
        const selector = `[data-tier="${tier}"] [data-m="badge:${variant}:${tone}"]`;
        const s = await sample(page, selector);
        if (s) record(theme, tier, `badge:${variant}:${tone}`, "rest", "text", ratio(s.fg, s.bg), 4.5);
        if (variant === "dot") {
          const dot = await sample(page, `${selector} [data-slot="badge-dot"]`);
          if (dot) record(theme, tier, `badge:${variant}:${tone}`, "rest", "dot", ratio(dot.bg, s!.bg), 3);
        }
      }
      for (const tone of CALLOUTS) {
        const root = `[data-tier="${tier}"] [data-m="callout:${tone}"]`;
        const body = await sample(page, `${root} [data-slot="callout-title"], ${root} > div`);
        const icon = await sample(page, `${root} svg`);
        if (body) record(theme, tier, `callout:${tone}`, "rest", "text", ratio(body.fg, body.bg), 4.5);
        if (icon && tone !== "neutral") record(theme, tier, `callout:${tone}`, "rest", "icon", ratio(icon.fg, icon.bg), 3);
      }
    }
    await flush();
    const failing = rows.filter((row) => row.theme === theme && !row.item.startsWith("button") && row.need > 0 && row.ratio < row.need);
    expect(failing, `Badge/Callout below threshold in ${theme}:\n${failing.map((row) => `${row.tier} ${row.item} ${row.kind} ${row.ratio}`).join("\n")}`).toEqual([]);
  });
}

