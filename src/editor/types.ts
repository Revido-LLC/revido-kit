import type { Editor as TiptapEditor } from "@tiptap/core";
import type { ReactNode } from "react";
import type { RichDoc } from "./codec/schema";
/** A searchable identity supplied by the consuming application. */
export interface MentionItem {
  id: string;
  label: string;
  kind: "user" | "issue" | "project" | "doc" | string;
  avatar?: string;
}
/** A consumer command in the same slash menu as the built-in blocks. */
export interface SlashCommand {
  id: string;
  label: string;
  keywords?: string[];
  icon?: ReactNode;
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
  mentionProvider?: (query: string) => Promise<MentionItem[]>;
  wikilinks?: {
    search: (query: string) => Promise<{ id: string; title: string }[]>;
  };
  commentAnchors?: {
    anchors: { id: string; from: number; to: number }[];
    onCommentSelection?: (anchor: {
      from: number;
      to: number;
      text: string;
    }) => void;
    onAnchorClick?: (id: string) => void;
  };
  onUploadImage?: (file: File) => Promise<string | null>;
  extraSlashCommands?: SlashCommand[];
  onSubmit?: () => void;
  "aria-label": string;
  className?: string;
}
