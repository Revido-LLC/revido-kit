"use client";

import { createContext, useId, useState } from "react";

interface DescriptionContextValue {
  id: string;
  register: (present: boolean) => void;
}

/** Read by `DialogDescription`, which reports that it is there. @internal */
export const DialogDescriptionContext = createContext<DescriptionContextValue | null>(null);

/**
 * Internal: gives a dialog surface an `aria-describedby` that points at its
 * `DialogDescription`, but only while one is actually rendered.
 * @internal
 */
export function useDescriptionWiring() {
  const id = useId();
  const [present, setPresent] = useState(false);
  const value: DescriptionContextValue = { id, register: setPresent };
  return { describedBy: present ? id : undefined, value };
}

/** @internal */
export const DialogDescriptionProvider = DialogDescriptionContext.Provider;
