/** Convert a CSS hex color to OKLCH without adding a runtime dependency. */
export function hexToOklch(hex: string): { l: number; c: number; h: number } {
  const match = /^#(?:([\da-f]{3})|([\da-f]{6}))$/i.exec(hex);
  if (!match) throw new Error(`Expected #RGB or #RRGGBB hex color, received ${hex}`);
  const digits = match[1]
    ? [...match[1]].map((digit) => digit + digit).join("")
    : match[2]!;
  const channel = (offset: number) => {
    const srgb = Number.parseInt(digits.slice(offset, offset + 2), 16) / 255;
    return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = [channel(0), channel(2), channel(4)];

  // Björn Ottosson's linear sRGB → LMS → OKLab matrices.
  const lRoot = Math.cbrt(0.4122214708 * r! + 0.5363325363 * g! + 0.0514459929 * b!);
  const mRoot = Math.cbrt(0.2119034982 * r! + 0.6806995451 * g! + 0.1073969566 * b!);
  const sRoot = Math.cbrt(0.0883024619 * r! + 0.2817188376 * g! + 0.6299787005 * b!);
  const l = 0.2104542553 * lRoot + 0.793617785 * mRoot - 0.0040720468 * sRoot;
  const a = 1.9779984951 * lRoot - 2.428592205 * mRoot + 0.4505937099 * sRoot;
  const labB = 0.0259040371 * lRoot + 0.7827717662 * mRoot - 0.808675766 * sRoot;
  const c = Math.hypot(a, labB);
  const h = c < 0.0005 ? 0 : (Math.atan2(labB, a) * 180 / Math.PI + 360) % 360;
  return { l, c, h };
}
