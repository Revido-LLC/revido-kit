/** One `rem` in CSS pixels, for a width that JavaScript has to compare with one in a stylesheet. */
export const rootRem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
