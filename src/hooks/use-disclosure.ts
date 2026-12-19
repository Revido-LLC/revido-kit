"use client";

import { useCallback } from "react";
import { useControllableState } from "./use-controllable-state";

/** Options for {@link useDisclosure}. */
export interface UseDisclosureOptions {
  /** Controlled open state; omit to let the hook manage it. */
  isOpen?: boolean;
  /** Initial state while uncontrolled. */
  defaultOpen?: boolean;
  /** Called with the next open state on every change. */
  onOpenChange?: (open: boolean) => void;
}

/** Values returned by {@link useDisclosure}. */
export interface UseDisclosureReturn {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  onToggle: () => void;
  setOpen: (open: boolean) => void;
}

/** Open/close state for dialogs, popovers and other disclosures, controllable or not. */
export function useDisclosure({
  isOpen,
  defaultOpen = false,
  onOpenChange,
}: UseDisclosureOptions = {}): UseDisclosureReturn {
  const [open, setOpenState] = useControllableState<boolean>({
    value: isOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const onOpen = useCallback(() => setOpenState(true), [setOpenState]);
  const onClose = useCallback(() => setOpenState(false), [setOpenState]);
  const onToggle = useCallback(() => setOpenState((prev) => !prev), [setOpenState]);
  const setOpen = useCallback((next: boolean) => setOpenState(next), [setOpenState]);

  return { isOpen: open, onOpen, onClose, onToggle, setOpen };
}
