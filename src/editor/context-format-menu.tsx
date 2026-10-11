"use client";

import type { Editor } from "@tiptap/core";
import {
  ContextMenu,
  MenuItem,
  MenuSection,
  MenuSeparator,
  type ContextMenuProps,
} from "../components/menu/menu";
import { slashCommands } from "./extensions/slash-commands";
/** Mirrors selection formatting and block actions for pointer and context-menu-key users. */
export function ContextFormatMenu({
  editor,
  position,
  onClose,
  onLink,
  onComment,
}: {
  editor: Editor;
  position: ContextMenuProps["position"];
  onClose: () => void;
  onLink: () => void;
  onComment?: () => void;
}) {
  return (
    <ContextMenu position={position} onClose={onClose} aria-label="Format text">
      <MenuSection title="Format">
        <MenuItem
          onAction={() => editor.chain().focus().toggleBold().run()}
          shortcut="⌘B"
        >
          Bold
        </MenuItem>
        <MenuItem
          onAction={() => editor.chain().focus().toggleItalic().run()}
          shortcut="⌘I"
        >
          Italic
        </MenuItem>
        <MenuItem
          onAction={() => editor.chain().focus().toggleUnderline().run()}
          shortcut="⌘U"
        >
          Underline
        </MenuItem>
        <MenuItem
          onAction={() => editor.chain().focus().toggleStrike().run()}
          shortcut="⌘⇧X"
        >
          Strikethrough
        </MenuItem>
        <MenuItem
          onAction={() => editor.chain().focus().toggleCode().run()}
          shortcut="⌘E"
        >
          Code
        </MenuItem>
        <MenuItem onAction={onLink} shortcut="⌘K">
          Link
        </MenuItem>
        {onComment ? <MenuItem onAction={onComment}>Comment</MenuItem> : null}
      </MenuSection>
      <MenuSeparator />
      <MenuSection title="Turn into">
        {slashCommands()
          .slice(0, 9)
          .map((command) => (
            <MenuItem
              key={command.id}
              id={command.id}
              onAction={() => command.run(editor)}
            >
              {command.label}
            </MenuItem>
          ))}
      </MenuSection>
    </ContextMenu>
  );
}
