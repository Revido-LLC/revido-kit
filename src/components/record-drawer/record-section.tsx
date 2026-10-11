"use client";

import { cn } from "../../lib/cn";
import { Disclosure, type DisclosureProps } from "../disclosure/disclosure";

export interface RecordSectionProps extends Omit<DisclosureProps, "density"> {
  placement?: "main" | "rail";
}

/** Collapsible child lists or compact property groups in a RecordDrawer. */
export function RecordSection({ placement = "main", className, ...props }: RecordSectionProps) {
  return <Disclosure density={placement === "rail" ? "compact" : "default"} className={cn("border-t border-border-subtle", placement === "main" && "-mx-6", className)} {...props} />;
}
