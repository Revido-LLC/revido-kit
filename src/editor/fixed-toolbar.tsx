"use client";

import { createKitMessageFormatter, type KitMessageFormatter } from "../lib/messages";
import { useKitMessages } from "../providers/kit-messages";
import type { Editor } from "@tiptap/core";
import { useRef } from "react";
import { Bold, Italic, Underline, Strikethrough, Code, List, ListOrdered, Quote, Link, Undo, Redo, RemoveFormatting, AlignLeft, AlignCenter, AlignRight, AlignJustify } from "lucide-react";
import { Toolbar } from "../components/toolbar/toolbar";
import { Button } from "../components/button/button";
import { Tooltip } from "../components/tooltip/tooltip";
import { Select } from "../components/select/select";
import { ColorPicker } from "../components/color-picker/color-picker";
import { parseColor } from "react-aria-components";
import { allowsMark, allowsNode, type EditorProfile } from "./profiles";
import { FONT_FAMILY_PRESETS, FONT_SIZE_PRESETS, safeTextColor } from "./codec/text-style";

/** Shared mark actions keep selection, context and fixed controls on the same vocabulary. */
export function markActions(editor: Editor, t: KitMessageFormatter = createKitMessageFormatter()) {
  return [
    { name: t("Bold"), mark: "bold", icon: Bold, run: () => editor.chain().focus().toggleBold().run() },
    { name: t("Italic"), mark: "italic", icon: Italic, run: () => editor.chain().focus().toggleItalic().run() },
    { name: t("Underline"), mark: "underline", icon: Underline, run: () => editor.chain().focus().toggleUnderline().run() },
    { name: t("Strikethrough"), mark: "strike", icon: Strikethrough, run: () => editor.chain().focus().toggleStrike().run() },
    { name: t("Code"), mark: "code", icon: Code, run: () => editor.chain().focus().toggleCode().run() },
  ];
}
/** Paragraph alignment is an allowlisted attribute, never arbitrary CSS from a pasted document. */
export function alignmentActions(editor: Editor, t: KitMessageFormatter = createKitMessageFormatter()) {
  return ([{ value: "left", icon: AlignLeft }, { value: "center", icon: AlignCenter }, { value: "right", icon: AlignRight }, { value: "justify", icon: AlignJustify }]).map(({ value, icon }) => ({ name: ({ left: t("Align left"), center: t("Align center"), right: t("Align right"), justify: t("Align justify") })[value as "left" | "center" | "right" | "justify"], icon, run: () => editor.chain().focus().updateAttributes("paragraph", { textAlign: value }).run(), active: editor.isActive("paragraph", { textAlign: value }) }));
}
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
    <Select aria-label={t("Font")} size="compact" className="w-32" isDisabled={isDisabled} selectedKey={typeof style.fontFamily === "string" && style.fontFamily ? style.fontFamily : DEFAULT} items={options(style.fontFamily, FONT_FAMILY_PRESETS, t("Default"))} onSelectionChange={pick("fontFamily")} />
    <Select aria-label={t("Font size")} size="compact" className="w-20" isDisabled={isDisabled} selectedKey={typeof style.fontSize === "string" && style.fontSize ? style.fontSize : DEFAULT} items={options(style.fontSize, FONT_SIZE_PRESETS, t("Default"))} onSelectionChange={pick("fontSize")} />
    {/* Picking keeps the picker open (dragging sends many values); focus returns to the text when it closes. */}
    <ColorPicker aria-label={t("Text color")} className="size-7" isDisabled={isDisabled} onOpenChange={onOpenChange} value={hex(style.color, "#000000")} onChange={pickColor("color")} />
    <ColorPicker aria-label={t("Highlight color")} className="size-7" isDisabled={isDisabled} onOpenChange={onOpenChange} value={hex(style.backgroundColor, "#FFFFFF")} onChange={pickColor("backgroundColor")} />
  </>;
}
/** Persistent formatting controls using Kit's React Aria roving-focus toolbar and tooltips. */
export function FixedToolbar({ editor, profile, isDisabled, onLink }: { editor: Editor; profile: EditorProfile; isDisabled?: boolean; onLink: () => void }) {
  const t = useKitMessages();
  const controls = [
    ...markActions(editor, t).filter((action) => allowsMark(profile, action.mark)).map((action) => ({ ...action, active: editor.isActive(action.mark) })),
    ...[
      { name: t("Bullet list"), node: "bulletList", icon: List, run: () => editor.chain().focus().toggleBulletList().run() },
      { name: t("Numbered list"), node: "orderedList", icon: ListOrdered, run: () => editor.chain().focus().toggleOrderedList().run() },
      { name: t("Quote"), node: "blockquote", icon: Quote, run: () => editor.chain().focus().toggleBlockquote().run() },
    ].filter((action) => allowsNode(profile, action.node)).map((action) => ({ ...action, active: editor.isActive(action.node) })),
    ...(allowsMark(profile, "link") ? [{ name: t("Link"), icon: Link, run: onLink, active: editor.isActive("link") }] : []),
    ...(profile.alignment !== false ? alignmentActions(editor, t) : []),
    { name: t("Undo"), icon: Undo, run: () => editor.chain().focus().undo().run(), disabled: !editor.can().undo() },
    { name: t("Redo"), icon: Redo, run: () => editor.chain().focus().redo().run(), disabled: !editor.can().redo() },
    { name: t("Clear formatting"), icon: RemoveFormatting, run: () => editor.chain().focus().unsetAllMarks().clearNodes().updateAttributes("paragraph", { textAlign: null }).run() },
  ];
  return <Toolbar aria-label={t("Editor formatting")} data-slot="editor-toolbar" className="mb-2 flex-wrap border-b border-border-subtle pb-2">
    {/* Only a profile that lists textStyle (email) adds the controls; an editor without a profile keeps styles without them. */}
    {profile.allowedMarks?.includes("textStyle") ? <TextStyleControls editor={editor} isDisabled={isDisabled} /> : null}
    {controls.map((control) => <Tooltip key={control.name} content={control.name}><Button aria-label={control.name} aria-pressed={"active" in control ? control.active : undefined} disabled={isDisabled || ("disabled" in control && control.disabled)} variant="ghost" size="icon-sm" onPress={control.run}><control.icon aria-hidden /></Button></Tooltip>)}
  </Toolbar>;
}
