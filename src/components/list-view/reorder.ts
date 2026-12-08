import type { Key } from "react-aria-components";

/** Which side of the target row the moved rows land on. */
export type ListReorderPosition = "before" | "after";

const idOf = (item: unknown): Key => (item as { id: Key }).id;

/**
 * Pure helper for `ListView` `onReorder`: returns a new array with `keys` moved before or after
 * `target`, keeping their relative order. An unknown target, or a target that is itself moved,
 * leaves the order unchanged (still a new array). `getKey` defaults to `item.id`.
 */
export function reorderListItems<T>(
  items: readonly T[],
  keys: Iterable<Key>,
  target: Key,
  position: ListReorderPosition,
  getKey: (item: T) => Key = idOf,
): T[] {
  const moved = new Set(keys);
  const rest = items.filter((item) => !moved.has(getKey(item)));
  const at = rest.findIndex((item) => getKey(item) === target);
  const movedItems = items.filter((item) => moved.has(getKey(item)));
  if (at === -1 || movedItems.length === 0 || moved.has(target)) return [...items];
  rest.splice(position === "after" ? at + 1 : at, 0, ...movedItems);
  return rest;
}

/** @internal Maps React Aria's drop event to `onReorder`'s positional arguments. */
export function toReorderArgs(event: { keys: Set<Key>; target: { key: Key; dropPosition: string } }): [Key[], Key, ListReorderPosition] {
  return [[...event.keys], event.target.key, event.target.dropPosition === "after" ? "after" : "before"];
}
