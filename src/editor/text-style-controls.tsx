"use client";

import type { Editor } from "@tiptap/core";
import { useRef } from "react";
import { parseColor } from "react-aria-components";
import { useKitMessages } from "../providers/kit-messages";
import { Select } from "../components/select/select";
import { ColorPicker } from "../components/color-picker/color-picker";
import { FONT_FAMILY_PRESETS, FONT_SIZE_PRESETS, safeTextColor } from "./codec/text-style";

const DEFAULT = "default";
// BUZ's colour inputs start from black text and a white highlight.
const hex = (value: unknown, fallback: string) => {
  const color = safeTextColor(value);
  try { return color ? parseColor(color).toString("hex") : fallback; } catch { return fallback; }
};
const options = (current: unknown, presets: readonly string[], label: string) => [
  { id: DEFAULT, label },
  ...(typeof current === "string" && current && !presets.includes(current) ? [{ id: current, label: current }] : []),
  ...presets.map((value) => ({ id: value, label: value.replace(/px$/, "") })),
];
/**
 * Font family, font size, text colour and highlight for profiles that list the `textStyle` mark (the email
 * profile). Values come from the presets or the colour picker and pass through the validated `setTextStyle`.
 */
export function TextStyleControls({ editor, isDisabled }: { editor: Editor; isDisabled?: boolean }) {
  const t = useKitMessages();
  const style = editor.getAttributes("textStyle") as Record<string, unknown>;
  // Closing after a pick returns focus to the text so typing continues in the new colour; closing without one (Escape)
  // leaves focus on the picker's trigger, where the popover restores it.
  const picked = useRef(false);
  const onOpenChange = (isOpen: boolean) => {
    if (isOpen) { picked.current = false; return; }
    if (!picked.current || isDisabled) return;
    picked.current = false;
    setTimeout(() => { if (!editor.isDestroyed) editor.commands.focus(); }, 0);
  };
  const pickColor = (key: "color" | "backgroundColor") => (value: string) => {
    if (isDisabled) return;
    picked.current = true;
    editor.chain().setTextStyle({ [key]: value }).run();
  };
  const pick = (key: "fontFamily" | "fontSize") => (value: unknown) => {
    if (value == null) return;
    editor.chain().focus().setTextStyle({ [key]: value === DEFAULT ? null : String(value) }).run();
  };
  return <>
    <Select aria-label={t("Font")} size="compact" className="w-(--size-step-32)" isDisabled={isDisabled} selectedKey={typeof style.fontFamily === "string" && style.fontFamily ? style.fontFamily : DEFAULT} items={options(style.fontFamily, FONT_FAMILY_PRESETS, t("Default"))} onSelectionChange={pick("fontFamily")} />
    <Select aria-label={t("Font size")} size="compact" className="w-(--size-step-20)" isDisabled={isDisabled} selectedKey={typeof style.fontSize === "string" && style.fontSize ? style.fontSize : DEFAULT} items={options(style.fontSize, FONT_SIZE_PRESETS, t("Default"))} onSelectionChange={pick("fontSize")} />
    {/* Picking keeps the picker open (dragging sends many values); focus returns to the text when it closes. */}
    <ColorPicker aria-label={t("Text color")} className="size-(--size-step-7)" isDisabled={isDisabled} onOpenChange={onOpenChange} value={hex(style.color, "#000000")} onChange={pickColor("color")} />
    <ColorPicker aria-label={t("Highlight color")} className="size-(--size-step-7)" isDisabled={isDisabled} onOpenChange={onOpenChange} value={hex(style.backgroundColor, "#FFFFFF")} onChange={pickColor("backgroundColor")} />
  </>;
}
