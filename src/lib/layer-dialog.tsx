"use client";

import type { Ref } from "react";
import { Dialog, type DialogProps } from "react-aria-components";
import { useOpenerDirection } from "./local-direction";

/** React Aria's Dialog, reading in the direction of the part of the page it was opened from. No look of its own. @internal */
export function LayerDialog(props: DialogProps & { ref?: Ref<HTMLElement> }) {
  return <Dialog dir={useOpenerDirection()} {...props} />;
}
