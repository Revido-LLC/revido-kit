"use client";

import { useKitMessages } from "../providers/kit-messages";
import { createPortal } from "react-dom";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { posToDOMRect, type Editor } from "@tiptap/core";
import {
  Link,
  MessageSquare,
  ChevronDown,
} from "lucide-react";
import { Button } from "../components/button/button";
import { EditorPopover } from "./editor-popover";
import { Toolbar, ToolbarSeparator } from "../components/toolbar/toolbar";
import { Menu, MenuItem, MenuTrigger } from "../components/menu/menu";
import { LinkField } from "./link-field";
import { slashCommands } from "./extensions/slash-commands";
import { markActions, alignmentActions } from "./fixed-toolbar";
import { allowsMark, allowsSlashCommand, type EditorProfile } from "./profiles";
import type { EditorProps } from "./types";

export function FormatBar({
  editor,
  profile = {},
  focus,
  linkRequested,
  onClose,
  commentAnchors,
}: {
  editor: Editor;
  profile?: EditorProfile;
  focus: boolean;
  linkRequested: boolean;
  onClose: () => void;
  commentAnchors?: EditorProps["commentAnchors"];
}) {
  const t = useKitMessages();
  const anchor = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [link, setLink] = useState(linkRequested);
  useEffect(() => {
    if (!focus && !link) editor.view.focus();
  }, [editor, focus, link]);
  useLayoutEffect(() => {
    const { from, to } = editor.state.selection;
    const rect = posToDOMRect(editor.view, from, to);
    if (anchor.current) {
      anchor.current.style.left = `${(rect.left + rect.right) / 2}px`;
      anchor.current.style.top = `${rect.top}px`;
    }
    if (focus) bar.current?.querySelector<HTMLButtonElement>("button")?.focus();
  }, [editor, editor.state.selection.from, editor.state.selection.to, focus]);
  const formats = markActions(editor, t).filter((format) => allowsMark(profile, format.mark));
  return (
    <>
      {typeof document !== "undefined"
        ? createPortal(
            <span
              ref={anchor}
              aria-hidden
              className="pointer-events-none fixed size-0"
              data-slot="editor-format-anchor"
            />,
            document.body
          )
        : null}
      <EditorPopover
        triggerRef={anchor}
        isOpen
        isNonModal
        aria-label={t("Text formatting")}
        placement="top"
        className="max-w-none p-1.5"
        onOpenChange={(open) => {
          if (!open) {
            onClose();
          }
        }}
        shouldCloseOnInteractOutside={(el) => !editor.view.dom.contains(el)}
      >
        <div
          ref={bar}
          className="flex flex-col gap-2"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              event.stopPropagation();
              onClose();
              editor.view.focus();
            }
          }}
        >
          <Toolbar aria-label={t("Format")} className="flex-wrap">
            {formats.map((format) => (
              <Button
                key={format.mark}
                aria-label={format.name}
                aria-pressed={editor.isActive(format.mark)}
                variant="ghost"
                size="icon-sm"
                onPress={format.run}
              >
                <format.icon aria-hidden />
              </Button>
            ))}
            {allowsMark(profile, "link") ? <Button
              aria-label={t("Link")}
              aria-pressed={editor.isActive("link")}
              variant="ghost"
              size="icon-sm"
              onPress={() => setLink((v) => !v)}
            >
              <Link aria-hidden />
            </Button> : null}
            <ToolbarSeparator />
            <MenuTrigger>
              <Button variant="ghost" size="sm">
                {t("Turn into")}<ChevronDown aria-hidden />
              </Button>
              <Menu aria-label={t("Turn into")}>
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
              </Menu>
            </MenuTrigger>
            {profile.alignment !== false ? alignmentActions(editor, t).map((action) => <Button key={action.name} aria-label={action.name} aria-pressed={action.active} variant="ghost" size="icon-sm" onPress={action.run}><action.icon aria-hidden /></Button>) : null}
            {commentAnchors?.onCommentSelection ? (
              <Button
                aria-label={t("Comment")}
                variant="ghost"
                size="icon-sm"
                onPress={() => {
                  const { from, to } = editor.state.selection;
                  commentAnchors.onCommentSelection?.({
                    from,
                    to,
                    text: editor.state.doc.textBetween(from, to, " "),
                  });
                }}
              >
                <MessageSquare aria-hidden />
              </Button>
            ) : null}
          </Toolbar>
          {link && allowsMark(profile, "link") ? (
            <LinkField editor={editor} onClose={() => setLink(false)} />
          ) : null}
        </div>
      </EditorPopover>
    </>
  );
}
