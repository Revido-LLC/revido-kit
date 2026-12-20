"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { useContext, useRef, useState } from "react";
import { cn } from "../../lib/cn";
import { controlVariants, type ControlSize, type ControlVariant } from "../../lib/control-styles";
import { railValueControl } from "../../lib/rail-value";
import { Button } from "../button/button";
import { TextField } from "../input/text-field";
import { Popover } from "../popover/popover";
import { PropertyControlContext, PropertyRailContext } from "./property-field";

export interface PropertyLinkProps {
  /** Accessible name for the property link; provide it when the control needs a clear label. */
  label: string;
  /** A URL or a short reference such as a branch name. */
  value: string;
  /** Receive changes from the property link; use it to update controlled application state. */
  onChange: (value: string) => void;
  /** Existing auto-save consumers can commit on editor blur. */
  onBlur?: () => void;
  /** Hint shown before a value is entered; use it to suggest the expected property link input. */
  placeholder?: string;
  /** Text for the empty control in the property link; customize it for the surrounding action. */
  emptyLabel?: string;
  /** Disable interaction with the property link; use it when the action is unavailable. */
  isDisabled?: boolean;
  /** Controls whether the property link required is shown or enabled; set it when that state applies. */
  isRequired?: boolean;
  /** Control size for the property link; choose a compact size in dense layouts or a larger size for touch targets. */
  size?: ControlSize;
  /** Visual treatment for the property link; choose the variant that matches its context and emphasis. */
  variant?: ControlVariant;
}

/**
 * Ghost link/reference value with a compact TextField popover. Use inside
 * PropertyField for preview URLs, branches and evidence links; use Link for
 * navigation without editing and TextField for conventional forms.
 */
export function PropertyLink({ label, value, onChange, onBlur, placeholder: placeholderMessageOverride, emptyLabel: emptyLabelMessageOverride, isDisabled, isRequired, size = "sm", variant = "ghost" }: PropertyLinkProps) {
  const t = useKitMessages();
  const placeholder = placeholderMessageOverride === undefined ? t("https://…") : placeholderMessageOverride;
  const emptyLabel = emptyLabelMessageOverride === undefined ? t("Add link") : emptyLabelMessageOverride;
  const controlId = useContext(PropertyControlContext);
  const inRail = useContext(PropertyRailContext);
  const controlSize = inRail ? "sm" : size;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const display = value.trim().replace(/^https?:\/\//i, "").replace(/\/$/, "");
  return <span data-slot="property-link" data-empty={!display || undefined} className="min-w-0">
    <Button ref={triggerRef} id={controlId} data-empty={!display || undefined} variant={variant === "ghost" ? "ghost" : "outline"} size={controlSize === "compact" ? "sm" : controlSize} aria-label={t("Edit {label}", { label })} title={value || emptyLabel} aria-haspopup="dialog" aria-expanded={open} disabled={isDisabled} onPress={() => setOpen(true)} className={cn(controlVariants({ size: controlSize, variant }), "max-w-full min-w-0 justify-start leading-4 font-normal", inRail && variant === "ghost" && railValueControl, !display && "text-foreground-quaternary")}>
      <span className="truncate">{display || emptyLabel}</span>
    </Button>
    <Popover triggerRef={triggerRef} isOpen={open} onOpenChange={setOpen} aria-label={t("Edit {label}", { label })} placement="bottom start" size="xs" className="p-2">
      <TextField aria-label={label} value={value} onChange={onChange} onBlur={onBlur} autoFocus isRequired={isRequired} placeholder={placeholder} size={size} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); onBlur?.(); setOpen(false); } }} />
    </Popover>
  </span>;
}
