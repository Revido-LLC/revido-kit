import type { Editor as TiptapEditor } from "@tiptap/core";
import type { ReactNode, Ref, RefObject } from "react";
import type { EditorProfileInput } from "./profiles";
import type { RichDoc } from "./codec/schema";
import type { TemplateHeading } from "./extensions/template-headings";
import type { EditorAgentConfig } from "./agent-target";
import type { OptionLeading } from "../components/option/option";
/** The portable identity stored in a reference node. Application data stays in its source. */
export interface ReferenceAttrs {
  type: string;
  id: string;
  label: string;
}
/** One search result; metadata is available to custom menu rows and is never persisted. */
export interface ReferenceItem<T = unknown> {
  id: string;
  label: string;
  description?: string;
  meta?: T;
  avatar?: string;
  /** Leading visual for the menu row, such as a person avatar or a status icon. */
  leading?: OptionLeading;
}
/** A project-configurable reference source. Sources share @ unless given a dedicated trigger. */
export interface ReferenceSource<T = unknown> {
  id: string;
  label: string;
  /** `false`: never offered in a menu; the source only resolves chips already saved with its id (for example a renamed type). */
  trigger?: string | false;
  icon?: ReactNode;
  search: (query: string, ctx: { signal: AbortSignal; types?: string[] }) => Promise<ReferenceItem<T>[]>;
  /** Override the menu's opening rule for this source. */
  canOpen?: (nextChar: string) => boolean;
  renderItem?(item: ReferenceItem<T>): ReactNode;
  renderChip?: (item: ReferenceAttrs) => ReactNode;
  /** Optional context shown in a popover when a reader activates this reference. Return null to use the usual link or label. */
  renderPreview?: (item: ReferenceAttrs) => ReactNode;
  href?: (item: ReferenceAttrs) => string | undefined;
  toMarkdown?: (item: ReferenceAttrs) => string;
}
export interface ReferenceFilter {
  id: string;
  label: string;
  /** Source ids included in this filter. An aggregate source receives these as ctx.types. */
  sourceIds: string[];
  typeWords?: string[];
}
export interface ReferenceTriggerMenu {
  label: string;
  loadingLabel?: string;
  errorLabel?: string;
  /** A selectable row for an empty catalogue, such as an admin setup link. */
  emptyAction?: { label: string; href?: string; onAction: () => void };
  footer?: ReactNode;
  filters?: ReferenceFilter[];
}
/** A remotely stored inline image or uploaded video; local preview URLs are never saved. */
export interface UploadedMedia {
  /** Durable token-free identity saved in JSON and Markdown. */
  src: string;
  /** Optional session-only preview; never becomes a node attribute. */
  displaySrc?: string;
  alt?: string;
  width?: number;
  height?: number;
}
/** Upload progress uses percent (0–100); resolving null reports a retryable failure. */
export type MediaUploader = (file: File, ctx: { onProgress: (progress: number) => void }) => Promise<UploadedMedia | null>;
/** Resolve a durable media identity for display. Return null when access is unavailable. */
export type MediaSrcResolver = (src: string, ctx: { kind: "image" | "video"; signal: AbortSignal }) => Promise<string | null> | string | null;
/** A consumer command in the same slash menu as the built-in blocks. */
export interface SlashCommand {
  id: string;
  label: string;
  keywords?: string[];
  icon?: ReactNode;
  /** One-line explanation shown below the command label. */
  hint?: string;
  /** Markdown insertion shortcut, displayed as a keycap. */
  shortcut?: string;
  /** Consumer commands join Other by default. */
  section?: "Basic blocks" | "Lists" | "Other";
  run: (editor: TiptapEditor) => void;
}
/** Imperative textbox integration; the editor engine stays private. */
export interface EditorHandle {
  /** Focus the editor; `"end"` puts the caret after the last content, as after inserting something. @default keeps the selection */
  focus(position?: "start" | "end"): void;
  blur(): void;
  getText(): string;
}
/** Channel-aware rich text; variants choose the surface and profile chooses its vocabulary. */
export interface EditorProps {
  /** Controlled RichDoc content; provide it when the application owns document state. */
  value?: RichDoc;
  /** Initial Markdown for an uncontrolled editor; use it when no controlled value is supplied. */
  defaultMarkdown?: string;
  /** Receive both RichDoc JSON and Markdown after edits; use it to persist editor content. */
  onChange?: (value: { json: RichDoc; markdown: string }) => void;
  /** Visual treatment for the editor; choose the variant that matches its context and emphasis. */
  variant?: "inline" | "document" | "composer";
  /** Prevent editing the editor while keeping its content visible; use it for view-only contexts. */
  readOnly?: boolean;
  /** Hint shown before a value is entered; use it to suggest the expected editor input. */
  placeholder?: string;
  /** Create-only template headings: protect their text and show a guidance line under each. Read at mount. */
  templateHeadings?: readonly TemplateHeading[] | null;
  /** Extends EditorProvider sources, overriding an existing source with the same id. */
  sources?: ReferenceSource[];
  /** Menu copy and optional type filters, keyed by trigger character. */
  triggerMenus?: Record<string, ReferenceTriggerMenu>;
  /** @default "auto" */
  /** Preferred toolbar placement; choose top or bottom when automatic placement is unsuitable. */
  menuPlacement?: "auto" | "top" | "bottom";
  /** Composer shell used as the top edge when a suggestion menu opens above it. */
  menuAnchorRef?: RefObject<HTMLElement | null>;
  /** Keep the built-in formatting / menu in editors that use it. @default true */
  slashCommands?: boolean;
  /** Comment ranges and selection callbacks; provide them when the document supports anchored discussion. */
  commentAnchors?: {
    anchors: { id: string; from: number; to: number }[];
    onCommentSelection?: (anchor: {
      from: number;
      to: number;
      text: string;
    }) => void;
    onAnchorClick?: (id: string) => void;
  };
  /** Upload inserted images and return their URL; provide it when image insertion is enabled. */
  onUploadImage?: MediaUploader;
  /** Upload inserted videos and return their URL; provide it when video insertion is enabled. */
  onUploadVideo?: MediaUploader;
  /** Overrides the provider's display resolver without changing saved media identities. */
  resolveMediaSrc?: MediaSrcResolver;
  /** Additional app-specific slash commands; provide them to extend the editor command menu. */
  extraSlashCommands?: SlashCommand[];
  /** Keyboard submission receives the original key event, including shiftKey. */
  onSubmit?: (event: KeyboardEvent) => void;
  /** Explicit composer shortcut. Shift+Enter always inserts a newline; Mod+Shift+Enter also submits in mod-enter mode. */
  submitShortcut?: "enter" | "mod-enter" | "none";
  /** Built-in channel or custom allowlists. Omit for the complete editor vocabulary. */
  profile?: EditorProfileInput;
  /** Override the profile's Markdown typing rules. */
  inputRules?: boolean;
  /** Show a fixed, keyboard-accessible formatting toolbar. Default false. */
  toolbar?: boolean;
  /** Disable editing and submission while retaining the textbox for assistive technology. */
  isDisabled?: boolean;
  /** Ref methods target the editable textbox, not the outer surface. */
  ref?: Ref<EditorHandle>;
  /** Applied to the contenteditable textbox; className continues to style the surface. */
  textboxClassName?: string;
  /** Extra DOM attributes on the textbox; Kit owns role, label, multiline and disabled state. */
  textboxAttributes?: Record<string, string>;
  /** Return true or preventDefault to handle paste; otherwise the profile policy runs. */
  onPaste?: (event: ClipboardEvent) => boolean | void;
  /** Legacy option: also submit on Cmd/Ctrl+Enter. submitShortcut takes precedence. Default false. */
  submitOnModEnter?: boolean;
  /** Opt into the mounted agent bridge for this app-authorized record field. */
  agent?: EditorAgentConfig;
  /** Accessible name for the editor; provide it when the control needs a clear label. */
  "aria-label": string;
  className?: string;
}
