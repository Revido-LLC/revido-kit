/** Offset from the track center to the active segment center; the full breakdown stays centered. */
export function meterTooltipOffset(
  segments: readonly { key: string; width: number }[],
  activeKey: string | null,
  scaleMax: number,
  trackWidth: number,
): number {
  if (!activeKey || !Number.isFinite(trackWidth) || trackWidth <= 0 || !Number.isFinite(scaleMax) || scaleMax <= 0) return 0;
  let start = 0;
  for (const segment of segments) {
    if (segment.key === activeKey) return ((start + segment.width / 2) / scaleMax - 0.5) * trackWidth;
    start += segment.width;
  }
  return 0;
}
