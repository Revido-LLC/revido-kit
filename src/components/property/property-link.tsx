"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { useContext, useRef, useState } from "react";
import { cn } from "../../lib/cn";
import { controlVariants, type ControlSize, type ControlVariant } from "../../lib/control-styles";
import { Button } from "../button/button";
import { TextField } from "../input/text-field";
import { Popover } from "../popover/popover";
import { PropertyControlContext } from "./property-field";

export interface PropertyLinkProps {
  label: string;
  /** A URL or a short reference such as a branch name. */
  value: string;
  onChange: (value: string) => void;
  /** Existing auto-save consumers can commit on editor blur. */
  onBlur?: () => void;
  placeholder?: string;
  emptyLabel?: string;
  isDisabled?: boolean;
  isRequired?: boolean;
  size?: ControlSize;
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
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const display = value.trim().replace(/^https?:\/\//i, "").replace(/\/$/, "");
  return <span data-slot="property-link" className="min-w-0">
    <Button ref={triggerRef} id={controlId} variant={variant === "ghost" ? "ghost" : "outline"} size={size === "compact" ? "sm" : size} aria-label={t("Edit {label}", { label })} title={value || emptyLabel} aria-haspopup="dialog" aria-expanded={open} disabled={isDisabled} onPress={() => setOpen(true)} className={cn(controlVariants({ size, variant }), "max-w-full min-w-0 justify-start leading-4 font-normal", !display && "text-foreground-tertiary")}>
      <span className="truncate">{display || emptyLabel}</span>
    </Button>
    <Popover triggerRef={triggerRef} isOpen={open} onOpenChange={setOpen} aria-label={t("Edit {label}", { label })} placement="bottom start" size="xs" className="p-2">
      <TextField aria-label={label} value={value} onChange={onChange} onBlur={onBlur} autoFocus isRequired={isRequired} placeholder={placeholder} size={size} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); onBlur?.(); setOpen(false); } }} />
    </Popover>
  </span>;
}
