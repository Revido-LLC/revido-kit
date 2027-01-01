"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/** False on the server and during hydration, true afterwards. */
export function useMounted() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}
