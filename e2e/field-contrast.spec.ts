import { test, expect } from "@playwright/test";

/** Painted pixels of real fields: a border class that resolves to nothing would pass every other test. */
for (const theme of ["light", "dark"] as const) {
  test(`placeholders are 4.5:1${theme === "dark" ? " and control borders 3:1" : ""} on every surface (${theme})`, async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 900 });
    await page.goto(`/field-parts.html?theme=${theme}`);
    await expect(page.locator("[data-surface]")).toHaveCount(6);
    await page.mouse.move(0, 0);
    const png = (await page.screenshot({ fullPage: true, animations: "disabled" })).toString("base64");
    const results = await page.evaluate(async (base64) => {
      const image = new Image();
      image.src = `data:image/png;base64,${base64}`;
      await image.decode();
      const context = Object.assign(document.createElement("canvas"), { width: image.width, height: image.height }).getContext("2d", { willReadFrequently: true })!;
      context.drawImage(image, 0, 0);
      const at = (x: number, y: number) => Array.from(context.getImageData(Math.floor(x + scrollX), Math.floor(y + scrollY), 1, 1).data.slice(0, 3));
      const swatch = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true })!;
      const rgb = (color: string) => { swatch.fillStyle = color; swatch.fillRect(0, 0, 1, 1); return Array.from(swatch.getImageData(0, 0, 1, 1).data.slice(0, 3)); };
      const luminance = (color: number[]) => color.map((v) => v / 255).map((c) => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i]!, 0);
      const ratio = (a: number[], b: number[]) => { const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y); return Math.round((high! + 0.05) / (low! + 0.05) * 100) / 100; };
      const texts: [string, number][] = [];
      const borders: [string, number][] = [];
      for (const section of document.querySelectorAll<HTMLElement>("[data-surface]")) {
        for (const input of section.querySelectorAll<HTMLElement>("input[placeholder], [data-placeholder]")) {
          const box = input.getBoundingClientRect();
          if (box.width < 10) continue;
          const color = input instanceof HTMLInputElement ? getComputedStyle(input, "::placeholder").color : getComputedStyle(input).color;
          // Clear of the text and of a rounded border: near the end of a long box, in the corner of a date segment.
          texts.push([`${section.dataset.surface} ${input.getAttribute("aria-label") ?? input.textContent}`, ratio(rgb(color), box.width > 80 ? at(box.right - 12, box.top + box.height / 2) : at(box.right - 2, box.top + 3))]);
        }
        for (const node of section.querySelectorAll<HTMLElement>("[data-variant=default] *, label *")) {
          const style = getComputedStyle(node);
          const box = node.getBoundingClientRect();
          if (parseFloat(style.borderLeftWidth) < 1 || box.width < 14) continue;
          const y = box.top + box.height / 2;
          borders.push([`${section.dataset.surface} ${node.getAttribute("aria-label") ?? node.dataset.slot ?? node.tagName}`, ratio(at(box.left + 0.5, y), at(box.left - 3, y))]);
        }
      }
      return { texts, borders };
    }, png);
    expect(results.texts.length).toBeGreaterThan(50);
    expect(results.borders.length).toBeGreaterThan(40);
    expect(results.texts.filter(([, ratio]) => ratio < 4.5)).toEqual([]);
    if (theme === "dark") expect(results.borders.filter(([, ratio]) => ratio < 3)).toEqual([]);
    const lowest = (list: [string, number][]) => Math.min(...list.map(([, ratio]) => ratio));
    console.log(`${theme}: lowest placeholder ${lowest(results.texts)}, lowest border ${lowest(results.borders)}`);
  });
}
