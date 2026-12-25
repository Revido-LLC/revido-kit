"use client";

import { TriangleAlert, X } from "lucide-react";
import type { MouseEvent, ReactNode } from "react";
import { useDrag } from "react-aria";
import { Button as AriaButton, Tag } from "react-aria-components";
import { cn } from "../../lib/cn";
import { chipRemoveButton } from "../../lib/surface-styles";
import { useKitMessages } from "../../providers/kit-messages";
import { Avatar } from "../avatar/avatar";
import { badgeVariants } from "../badge/badge";
import { isEmailAddress, recipientName, type Recipient } from "./recipients";

export interface RecipientChipProps {
  id: string;
  recipient: Recipient;
  isDisabled?: boolean;
  isRemovable: boolean;
  /** Data type and position for dragging to another line. */
  drag?: { type: string; index: number };
  className?: string;
  onContextMenu?: (event: MouseEvent) => void;
  onDoubleClick?: () => void;
}

/** One recipient. The only place that styles recipient chips. @internal */
export function RecipientChip({ id, recipient, isDisabled, isRemovable, drag, className, ...events }: RecipientChipProps) {
  const t = useKitMessages();
  const { email } = recipient;
  const name = recipientName(recipient);
  const isValid = isEmailAddress(email);
  return (
    <Tag
      {...events}
      id={id}
      isDisabled={isDisabled}
      // The whole address in the accessible name: hover and tooltips do not reach every screen reader.
      textValue={[name, name === email ? "" : email, isValid ? "" : t("Not a valid address")].filter(Boolean).join(", ")}
      data-slot="recipient-field-chip"
      data-invalid={isValid ? undefined : ""}
      className={cn(
        badgeVariants(isValid ? undefined : { variant: "outline", tone: "danger" }),
        "h-(--size-step-7) max-w-full shrink select-none gap-1.5 rounded-pill ps-1 pe-1.5 text-body text-foreground outline-none focus:bg-background-active focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
        !isValid && "border-destructive ps-2",
        !isRemovable && "pe-2.5",
        className,
      )}
    >
      <ChipContent drag={drag}>
        {isValid
          ? <Avatar size="sm" name={name} src={recipient.avatarSrc} aria-hidden />
          : <TriangleAlert aria-hidden className="size-(--size-step-3-5) text-destructive" />}
        <span className="min-w-0 truncate">{name}</span>
      </ChipContent>
      {isRemovable ? (
        // A finger opens the menu of the chip, which has Remove: this target is too small for it.
        <AriaButton slot="remove" aria-label={t("Remove")} className={cn(chipRemoveButton, "pointer-coarse:hidden")}>
          <X aria-hidden />
        </AriaButton>
      ) : null}
    </Tag>
  );
}

/** The part of the chip a mouse can drag. The keyboard and touch have "Move to" in the menu instead. */
function ChipContent({ drag, children }: { drag?: RecipientChipProps["drag"]; children: ReactNode }) {
  const { dragProps } = useDrag({
    isDisabled: !drag,
    // Leaves out the keyboard drag mode, which would take Enter from the chip.
    hasDragButton: true,
    getItems: () => [{ [drag!.type]: String(drag!.index) }],
    getAllowedDropOperations: () => ["move"],
  });
  return <span {...(drag ? dragProps : {})} className="flex min-w-0 items-center gap-1.5">{children}</span>;
}
