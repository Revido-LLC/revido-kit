"use client";

import { CircleAlert, X } from "lucide-react";
import { Children, type HTMLAttributes, type KeyboardEvent, type ReactNode, type Ref } from "react";
import { Button as AriaButton } from "react-aria-components";
import { chipSurface, chipText, pressableFill, pressableFrame, thingBody, thingFrame, thingLeading, thingSize } from "../../lib/chip-styles";
import { cn } from "../../lib/cn";
import { chipRemoveButton } from "../../lib/surface-styles";
import { Avatar } from "../avatar/avatar";
import { isOptionLeading, OptionLeadingContent, type LeadingVisual } from "../option";
import { useKitMessages } from "../../providers/kit-messages";

export interface ChipProps extends Omit<HTMLAttributes<HTMLSpanElement>, "onClick"> {
  ref?: Ref<HTMLSpanElement>;
  /** Avatar, tiny picture or icon at the start, or a semantic visual such as `{ kind: "avatar", name }`, as in `ListRow`. Decorative: the text names the chip. */
  leading?: LeadingVisual;
  /** Shows a remove button. Delete and Backspace on the chip do the same. */
  onRemove?: () => void;
  /** Name of the remove button. Default "Remove" and the text. */
  removeLabel?: string;
  /** Makes the chip a button, e.g. to open the person. */
  onPress?: () => void;
  /** Danger ring and icon, e.g. for a wrong address. */
  isInvalid?: boolean;
  /** Dims the chip and stops its actions. */
  isDisabled?: boolean;
  /** Brand fill. With `onPress` the chip is a toggle. */
  isSelected?: boolean;
}

/** A chip shows its avatar at 20px, up to the edge; every other semantic visual is the one of a list. */
function chipLeading(leading: LeadingVisual): ReactNode {
  if (!isOptionLeading(leading)) return leading;
  return leading.kind === "avatar" ? <Avatar size="sm" name={leading.name} src={leading.src} shape={leading.shape} /> : <OptionLeadingContent leading={leading} />;
}

/**
 * One thing in a list of things: a person, a tag, a picked value. It can be
 * pressed, removed or both; long text ends in an ellipsis. Corners follow the
 * theme's `radius.badge`.
 *
 * For a read-only label use Badge, for a file AttachmentChip, for filters
 * FilterBar. To let people type or pick the values use TagField or MultiComboBox.
 */
export function Chip({ leading, onRemove, removeLabel, onPress, isInvalid, isDisabled, isSelected, children, className, ref, ...props }: ChipProps) {
  const t = useKitMessages();
  const name = Children.toArray(children).filter((child) => typeof child === "string" || typeof child === "number").join("");
  const removeOnKey = onRemove && ((event: Pick<KeyboardEvent, "key">) => {
    if (!isDisabled && (event["key"] === "Delete" || event["key"] === "Backspace")) onRemove();
  });
  const start = isInvalid ? <CircleAlert role="img" aria-label={t("Invalid")} className="text-destructive" /> : chipLeading(leading);
  const body = (
    <>
      {/* The space keeps "Invalid" apart from the text in the accessible name. */}
      {start ? <><span data-slot="chip-leading" aria-hidden={isInvalid ? undefined : true} className={thingLeading}>{start}</span>{" "}</> : null}
      <span data-slot="chip-label" className={chipText}>{children}</span>
    </>
  );
  const bodyClass = cn(thingBody, onRemove && "pe-1");
  return (
    <span
      ref={ref}
      data-slot="chip"
      data-selected={isSelected || undefined}
      data-invalid={isInvalid || undefined}
      data-disabled={isDisabled || undefined}
      className={cn(
        thingFrame,
        thingSize.md,
        isInvalid ? chipSurface.invalid : isSelected ? chipSurface.selected : chipSurface.ring,
        onPress && [pressableFrame, isSelected && !isInvalid ? pressableFill.on : pressableFill.off],
        isDisabled && "opacity-50",
        className,
      )}
      {...props}
    >
      {onPress ? (
        <AriaButton data-press="" onPress={onPress} onKeyDown={removeOnKey} isDisabled={isDisabled} aria-pressed={isSelected} className={cn(bodyClass, "cursor-pointer outline-none disabled:cursor-not-allowed")}>
          {body}
        </AriaButton>
      ) : <span className={bodyClass}>{body}</span>}
      {onRemove ? (
        <span className="flex shrink-0 pe-0.75">
          <button
            type="button"
            data-slot="chip-remove"
            disabled={isDisabled}
            aria-label={removeLabel ?? (name ? t("Remove {name}", { name }) : t("Remove"))}
            onClick={onRemove}
            onKeyDown={removeOnKey}
            className={cn(chipRemoveButton, isSelected && "text-primary-text")}
          >
            <X aria-hidden />
          </button>
        </span>
      ) : null}
    </span>
  );
}
