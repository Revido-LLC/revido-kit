"use client";

import { createPortal } from "react-dom";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { posToDOMRect, type Editor } from "@tiptap/core";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Code,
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
import type { EditorProps } from "./types";

export function FormatBar({
  editor,
  focus,
  linkRequested,
  onClose,
  commentAnchors,
}: {
  editor: Editor;
  focus: boolean;
  linkRequested: boolean;
  onClose: () => void;
  commentAnchors?: EditorProps["commentAnchors"];
}) {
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
  const formats = [
    {
      name: "Bold",
      mark: "bold",
      icon: Bold,
      run: () => editor.chain().focus().toggleBold().run(),
    },
    {
      name: "Italic",
      mark: "italic",
      icon: Italic,
      run: () => editor.chain().focus().toggleItalic().run(),
    },
    {
      name: "Underline",
      mark: "underline",
      icon: Underline,
      run: () => editor.chain().focus().toggleUnderline().run(),
    },
    {
      name: "Strikethrough",
      mark: "strike",
      icon: Strikethrough,
      run: () => editor.chain().focus().toggleStrike().run(),
    },
    {
      name: "Code",
      mark: "code",
      icon: Code,
      run: () => editor.chain().focus().toggleCode().run(),
    },
  ];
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
        aria-label="Text formatting"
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
          <Toolbar aria-label="Format" className="flex-wrap">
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
            <Button
              aria-label="Link"
              aria-pressed={editor.isActive("link")}
              variant="ghost"
              size="icon-sm"
              onPress={() => setLink((v) => !v)}
            >
              <Link aria-hidden />
            </Button>
            <ToolbarSeparator />
            <MenuTrigger>
              <Button variant="ghost" size="sm">
                Turn into
                <ChevronDown aria-hidden />
              </Button>
              <Menu aria-label="Turn into">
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
              </Menu>
            </MenuTrigger>
            {commentAnchors?.onCommentSelection ? (
              <Button
                aria-label="Comment"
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
          {link ? (
            <LinkField editor={editor} onClose={() => setLink(false)} />
          ) : null}
        </div>
      </EditorPopover>
    </>
  );
}
