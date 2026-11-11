/** Measured scroll state; keep pure math independent of React and layout APIs. */
export interface ChatScrollMetrics { scrollTop: number; scrollHeight: number; clientHeight: number }
/** Within 48px of the end counts as pinned, including short histories and browser overscroll. */
export function isChatPinned({ scrollTop, scrollHeight, clientHeight }: ChatScrollMetrics, threshold = 48) {
  return scrollHeight - clientHeight - scrollTop <= threshold;
}
/** Preserve the visible anchor on prepends/resizes, or follow the bottom when pinned.
 * Supply current scrollTop when measuring an anchor: the browser may already have clamped it after a resize. */
export function chatScrollTop(before: ChatScrollMetrics, after: Omit<ChatScrollMetrics, "scrollTop"> & { scrollTop?: number }, { pinned, prepended = false, anchorDelta }: { pinned: boolean; prepended?: boolean; anchorDelta?: number }) {
  const bottom = Math.max(0, after.scrollHeight - after.clientHeight);
  const target = pinned ? bottom : anchorDelta !== undefined ? (after.scrollTop ?? before.scrollTop) + anchorDelta : prepended ? before.scrollTop + after.scrollHeight - before.scrollHeight : before.scrollTop;
  return Math.max(0, Math.min(bottom, target));
}
/** Count arrivals after the previous last message; historical prepends/edits must not inflate unread counts. */
export function chatMessageChanges(before: readonly string[], after: readonly string[]) {
  const old = new Set(before);
  const overlap = after.some((id) => old.has(id));
  const reset = (before.length > 0 || after.length > 0) && (before.length === 0 || !overlap);
  const first = after.indexOf(before[0] ?? "");
  const last = after.indexOf(before.at(-1) ?? "");
  return { prepended: !reset && first > 0, appended: reset || last < 0 ? 0 : after.slice(last + 1).filter((id) => !old.has(id)).length, reset };
}
