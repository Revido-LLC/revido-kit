"use client";

import { CircleAlert, X } from "lucide-react";
import type { MouseEvent, ReactNode } from "react";
import { useDrag } from "react-aria";
import { Button as AriaButton, Tag } from "react-aria-components";
import { chipSurface, chipText, pressableFill, thingBody, thingFrame, thingLeading, thingSize } from "../../lib/chip-styles";
import { cn } from "../../lib/cn";
import { chipRemoveButton, focusRing, interactiveMotion } from "../../lib/surface-styles";
import { useKitMessages } from "../../providers/kit-messages";
import { Avatar } from "../avatar/avatar";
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

/** One recipient. It looks like Chip, whose styles it shares, and is a Tag for the keyboard. @internal */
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
        thingFrame,
        thingSize.md,
        isValid ? chipSurface.ring : chipSurface.invalid,
        !isDisabled && pressableFill.self,
        interactiveMotion,
        focusRing,
        "select-none",
        className,
      )}
    >
      <ChipContent drag={drag} className={cn(thingBody, isRemovable && "pe-1 pointer-coarse:pe-2.5")}>
        <span data-slot="chip-leading" aria-hidden className={thingLeading}>
          {isValid ? <Avatar size="sm" name={name} src={recipient.avatarSrc} /> : <CircleAlert className="text-destructive" />}
        </span>
        <span data-slot="chip-label" className={chipText}>{name}</span>
      </ChipContent>
      {isRemovable ? (
        // A finger opens the menu of the chip, which has Remove: this target is too small for it.
        // Not a tab stop of its own: on the keyboard Delete does the same on the chip.
        <span className="flex shrink-0 pe-0.75 pointer-coarse:hidden">
          <AriaButton slot="remove" excludeFromTabOrder aria-label={t("Remove")} className={chipRemoveButton}><X aria-hidden /></AriaButton>
        </span>
      ) : null}
    </Tag>
  );
}

/** The part of the chip a mouse can drag. The keyboard and touch have "Move to" in the menu instead. */
function ChipContent({ drag, className, children }: { drag?: RecipientChipProps["drag"]; className: string; children: ReactNode }) {
  const { dragProps } = useDrag({
    isDisabled: !drag,
    // Leaves out the keyboard drag mode, which would take Enter from the chip.
    hasDragButton: true,
    getItems: () => [{ [drag!.type]: String(drag!.index) }],
    getAllowedDropOperations: () => ["move"],
  });
  return <span {...(drag ? dragProps : {})} className={className}>{children}</span>;
}
