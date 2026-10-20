/**
 * A small least-recently-used cache for values that are costly to build and keyed by
 * caller input (for example `Intl` formatters per locale and options). The cap keeps a
 * long-lived page from growing the cache without bound when keys vary.
 */
export interface BoundedCache<V> {
  /** Returns the cached value for `key`, building it with `create` on a miss. A throwing `create` caches nothing. */
  get(key: string, create: () => V): V;
  /** Number of cached entries; never above the cap. */
  readonly size: number;
}

/** Creates a least-recently-used cache holding at most `max` entries. */
export function createBoundedCache<V>(max: number): BoundedCache<V> {
  if (!Number.isInteger(max) || max < 1) throw new RangeError("Cache size must be a positive integer");
  const entries = new Map<string, V>();
  return {
    get(key, create) {
      if (entries.has(key)) {
        const value = entries.get(key)!;
        // Map keeps insertion order: re-inserting marks the entry as most recently used.
        entries.delete(key);
        entries.set(key, value);
        return value;
      }
      const value = create();
      entries.set(key, value);
      if (entries.size > max) entries.delete(entries.keys().next().value!);
      return value;
    },
    get size() {
      return entries.size;
    },
  };
}
