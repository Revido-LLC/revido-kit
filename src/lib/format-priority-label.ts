/**
 * Human-readable priority label for chips and badges.
 * Sort/filter keys stay lowercase; only use this at display time.
 */
export function formatPriorityLabel(value: string | null | undefined): string {
  if (value == null || value === "") return value ?? "";
  const trimmed = value.trim();
  if (trimmed !== trimmed.toLowerCase()) return trimmed;
  return trimmed[0]!.toUpperCase() + trimmed.slice(1);
}
