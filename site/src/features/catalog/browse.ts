/** `data-display` as people read it: "Data display". */
export function categoryLabel(category: string): string {
  const text = category.replace(/-/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}
