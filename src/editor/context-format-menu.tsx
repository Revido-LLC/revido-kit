"use client";

import { useKitMessages } from "../providers/kit-messages";
import type { Editor } from "@tiptap/core";
import {
  ContextMenu,
  MenuItem,
  MenuSection,
  MenuSeparator,
  type ContextMenuProps,
} from "../components/menu/menu";
import { markActions, alignmentActions } from "./fixed-toolbar";
import { allowsMark, allowsSlashCommand, type EditorProfile } from "./profiles";
import { slashCommands } from "./extensions/slash-commands";
/** Mirrors selection formatting and block actions for pointer and context-menu-key users. */
export function ContextFormatMenu({
  editor,
  profile = {},
  position,
  onClose,
  onLink,
  onComment,
}: {
  editor: Editor;
  profile?: EditorProfile;
  position: ContextMenuProps["position"];
  onClose: () => void;
  onLink: () => void;
  onComment?: () => void;
}) {
  const t = useKitMessages();
  return (
    <ContextMenu position={position} onClose={onClose} aria-label={t("Format text")}>
      <MenuSection title={t("Format")}>
        {markActions(editor, t).filter((action) => allowsMark(profile, action.mark)).map((action) => <MenuItem key={action.mark} onAction={action.run}>{action.name}</MenuItem>)}
        {allowsMark(profile, "link") ? <MenuItem onAction={onLink} shortcut="⌘K">{t("Link")}</MenuItem> : null}
        {profile.alignment !== false ? alignmentActions(editor, t).map((action) => <MenuItem key={action.name} onAction={action.run}>{action.name}</MenuItem>) : null}
        {onComment ? <MenuItem onAction={onComment}>{t("Comment")}</MenuItem> : null}
      </MenuSection>
      <MenuSeparator />
      <MenuSection title={t("Turn into")}>
        {slashCommands([], undefined, undefined, undefined, t)
          .slice(0, 9)
          .filter((command) => allowsSlashCommand(profile, command.id))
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
