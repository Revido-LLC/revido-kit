import type { Editor as TiptapEditor } from "@tiptap/core";
import type { ReactNode } from "react";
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
  trigger?: string;
  icon?: ReactNode;
  search: (query: string, ctx: { signal: AbortSignal }) => Promise<ReferenceItem<T>[]>;
  renderItem?(item: ReferenceItem<T>): ReactNode;
  renderChip?: (item: ReferenceAttrs) => ReactNode;
  href?: (item: ReferenceAttrs) => string | undefined;
  toMarkdown?: (item: ReferenceAttrs) => string;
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
/** Formatting is identical in all variants; variants only choose the surface. */
export interface EditorProps {
  value?: RichDoc;
  defaultMarkdown?: string;
  onChange?: (value: { json: RichDoc; markdown: string }) => void;
  variant?: "inline" | "document" | "composer";
  readOnly?: boolean;
  placeholder?: string;
  /** Create-only template headings: protect their text and show a guidance line under each. Read at mount. */
  templateHeadings?: readonly TemplateHeading[] | null;
  /** Extends EditorProvider sources, overriding an existing source with the same id. */
  sources?: ReferenceSource[];
  commentAnchors?: {
    anchors: { id: string; from: number; to: number }[];
    onCommentSelection?: (anchor: {
      from: number;
      to: number;
      text: string;
    }) => void;
    onAnchorClick?: (id: string) => void;
  };
  onUploadImage?: MediaUploader;
  onUploadVideo?: MediaUploader;
  /** Overrides the provider's display resolver without changing saved media identities. */
  resolveMediaSrc?: MediaSrcResolver;
  extraSlashCommands?: SlashCommand[];
  onSubmit?: () => void;
  /** Composer integration: reserve Cmd/Ctrl+Enter for submission instead of a hard break. Default false. */
  submitOnModEnter?: boolean;
  /** Opt into the mounted agent bridge for this app-authorized record field. */
  agent?: EditorAgentConfig;
  "aria-label": string;
  className?: string;
}
