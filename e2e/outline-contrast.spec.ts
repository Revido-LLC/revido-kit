import { test, expect, type Page } from "@playwright/test";

/**
 * The outline lines are meaning-bearing graphics with no text beside them (WCAG 1.4.11, 3:1).
 * A class string cannot prove that: a missing token resolves to nothing and Tailwind drops the
 * utility silently. So this renders the real component, screenshots each line, and measures the
 * painted pixels against the surface behind them.
 */
const luminance = ([r, g, b]: number[]) => {
  const lin = (v: number) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(r!) + 0.7152 * lin(g!) + 0.0722 * lin(b!);
};
const ratio = (a: number[], b: number[]) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};

async function pixelAt(page: Page, x: number, y: number): Promise<number[]> {
  const png = await page.screenshot({ clip: { x: Math.floor(x), y: Math.floor(y), width: 1, height: 1 } });
  return page.evaluate(async (base64) => {
    const image = new Image();
    image.src = `data:image/png;base64,${base64}`;
    await image.decode();
    const ctx = document.createElement("canvas").getContext("2d")!;
    ctx.canvas.width = 1; ctx.canvas.height = 1;
    ctx.drawImage(image, 0, 0);
    return Array.from(ctx.getImageData(0, 0, 1, 1).data.slice(0, 3));
  }, png.toString("base64"));
}

for (const theme of ["light", "dark"] as const) {
  test(`every outline line is at least 3:1 on the log surface at 1440 (${theme})`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/?outline&theme=${theme}`);
    const lines = page.locator('[data-slot="conversation-outline"] ol button');
    await expect(lines).toHaveCount(6);
    await page.mouse.move(2, 2);
    // Colour and width ease between current and resting; measure the settled state, not a frame of it.
    await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== "running"));
    await expect.poll(() => lines.evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node.querySelector("span")!).backgroundColor).join("|")), { intervals: [100, 200, 400] }).toBe(await lines.evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node.querySelector("span")!).backgroundColor).join("|")));
    const results: { index: number; ink: number[]; surface: number[]; current: boolean; ratio: number }[] = [];
    for (let index = 0; index < 6; index++) {
      const line = lines.nth(index);
      const current = (await line.getAttribute("aria-current")) === "location";
      const tick = (await line.locator("span").first().boundingBox())!;
      const button = (await line.boundingBox())!;
      const ink = await pixelAt(page, tick.x + tick.width / 2, tick.y + tick.height / 2 - 0.1);
      // Surface: the log's own background, a little left of the outline, on the same row.
      const surface = await pixelAt(page, button.x - 40, tick.y + tick.height / 2 - 0.1);
      results.push({ index, ink, surface, current, ratio: Math.round(ratio(ink, surface) * 100) / 100 });
    }
    const resting = results.filter((line) => !line.current);
    const current = results.filter((line) => line.current);
    expect(current, "exactly one current line").toHaveLength(1);
    expect(resting, "five resting lines").toHaveLength(5);
    for (const line of results) expect(line.ratio, `line ${line.index} (${line.current ? "current" : "resting"}) in ${theme}: ${JSON.stringify(results)}`).toBeGreaterThanOrEqual(3);
    for (const line of resting) expect(current[0]!.ratio, `current line stronger than resting line ${line.index}`).toBeGreaterThan(line.ratio);
    // The current line stays clearly the stronger mark: wider, and not weaker than any resting line by colour alone.
    const widths = await lines.evaluateAll((nodes) => nodes.map((node) => node.querySelector("span")!.getBoundingClientRect().width));
    const currentIndex = results.find((line) => line.current)!.index;
    for (const [index, width] of widths.entries()) if (index !== currentIndex) expect(widths[currentIndex]!, `current line wider than line ${index}`).toBeGreaterThan(width);
    console.log(`${theme} outline contrast`, JSON.stringify(results));
  });
}
