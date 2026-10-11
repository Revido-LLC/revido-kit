"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import { Extension, type Editor as TiptapEditor } from "@tiptap/core";
import { EditorStarterKit } from "./extensions/starter-kit";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import Image from "@tiptap/extension-image";
import { Table } from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import Highlight from "@tiptap/extension-highlight";
import Typography from "@tiptap/extension-typography";
import CharacterCount from "@tiptap/extension-character-count";
import { useContextMenu } from "../components/menu/menu";
import { cn } from "../lib/cn";
import { fromMarkdown } from "./codec/from-markdown";
import { toMarkdown } from "./codec/to-markdown";
import { isSafeRichUrl, validateRichDoc, type RichDoc } from "./codec/schema";
import { FormatBar } from "./format-bar";
import { SlashMenu } from "./slash-menu";
import { MentionMenu } from "./mention-menu";
import { ContextFormatMenu } from "./context-format-menu";
import { EditorReadOnly } from "./read-only";
import {
  createSuggestion,
  suggestionKeyDown,
  type SuggestionBridge,
  type SuggestionMenuState,
} from "./extensions/suggestions";
import { slashCommands } from "./extensions/slash-commands";
import { Mentions } from "./extensions/mentions";
import { Wikilinks } from "./extensions/wikilinks";
import {
  CommentAnchor,
  commentAnchorExtension,
  commentAnchorKey,
} from "./extensions/comment-anchors";
import { uploadImage, uploadImageExtension } from "./extensions/upload-image";
import { EditorBindings } from "./extensions/editor-bindings";
import { richTextClassName } from "./rich-text-styles";
import type { EditorProps, SlashCommand } from "./types";

/** Rich text with selection formatting and / commands. The resting editor has no toolbar. */
export function Editor(props: EditorProps) {
  const {
    variant = "inline",
    readOnly = false,
    placeholder = "Write, or type / for commands",
  } = props;
  const [latest] = useState(() => new EditorBindings(props));
  useLayoutEffect(() => {
    latest.update(props);
  }, [latest, props]);
  const input = useRef<HTMLInputElement>(null);
  const [menu, setMenu] = useState<SuggestionMenuState | null>(null);
  const [format, setFormat] = useState<{
    focus: boolean;
    link: boolean;
  } | null>(null);
  const context = useContextMenu();
  const closeContext = context.close;
  const optionPrefix = useId();
  const bridge = useMemo<SuggestionBridge>(
    () => ({
      current: null,
      publish(state) {
        this.current = state;
        setMenu(state);
      },
    }),
    []
  );
  const content = useMemo(() => {
    const doc = props.value ?? fromMarkdown(props.defaultMarkdown ?? "");
    const result = validateRichDoc(doc);
    if (!result.ok) throw new Error(result.reason);
    return result.doc;
  }, [props.value, props.defaultMarkdown]);
  const extensions = useMemo(
    () => [
      // Commands offer H1–H3; older stored documents may contain H4–H6.
      EditorStarterKit.configure({
        link: false,
        heading: { levels: [1, 2, 3, 4, 5, 6] },
        trailingNode: false,
      }),
      Link.configure({
        openOnClick: false,
        defaultProtocol: "https",
        isAllowedUri: (url) => isSafeRichUrl(url),
      }),
      Placeholder.configure({
        placeholder: () =>
          latest.current.placeholder ?? "Write, or type / for commands",
      }),
      Image.configure({ inline: true, allowBase64: false }),
      Table,
      TableRow,
      TableCell.extend({
        addAttributes() {
          return { ...this.parent?.(), textAlign: { default: null } };
        },
      }),
      TableHeader.extend({
        addAttributes() {
          return { ...this.parent?.(), textAlign: { default: null } };
        },
      }),
      TaskList,
      // TipTap's interactive node view omits renderHTML's data-type attribute.
      // Keep the editing and read-only task rows on the same token styling.
      TaskItem.configure({
        nested: true,
        HTMLAttributes: { "data-type": "taskItem" },
      }),
      Highlight,
      Typography,
      CharacterCount,
      Mentions,
      Wikilinks,
      CommentAnchor,
      commentAnchorExtension(() => latest.current.commentAnchors),
      uploadImageExtension(() => latest.current.onUploadImage),
      Extension.create({
        name: "kit-format-shortcuts",
        addKeyboardShortcuts() {
          return {
            "Mod-k": () => {
              setFormat({ focus: false, link: true });
              return true;
            },
            "Mod-e": () => this.editor.commands.toggleCode(),
          };
        },
      }),
      createSuggestion({
        kind: "slash",
        char: "/",
        bridge,
        items: (query) =>
          slashCommands(
            latest.current.extraSlashCommands,
            latest.current.onUploadImage
              ? () => input.current?.click()
              : undefined
          ).filter((c) =>
            `${c.label} ${c.keywords?.join(" ") ?? ""}`
              .toLowerCase()
              .includes(query.toLowerCase())
          ),
        select: (editor, range, item: SlashCommand) => {
          editor.chain().focus().deleteRange(range).run();
          item.run(editor);
        },
      }),
      createSuggestion({
        kind: "mention",
        char: "@",
        bridge,
        enabled: () => Boolean(latest.current.mentionProvider),
        items: (q) => latest.current.mentionProvider?.(q) ?? [],
        select: (editor, range, item) => {
          editor
            .chain()
            .focus()
            .insertContentAt(range, [
              { type: "mention", attrs: item },
              { type: "text", text: " " },
            ])
            .run();
        },
      }),
      createSuggestion({
        kind: "wikilink",
        char: "[[",
        bridge,
        enabled: () => Boolean(latest.current.wikilinks),
        items: async (q) =>
          ((await latest.current.wikilinks?.search(q)) ?? []).map((d) => ({
            id: d.id,
            label: d.title,
          })),
        select: (editor, range, item) => {
          editor
            .chain()
            .focus()
            .insertContentAt(range, {
              type: "wikilink",
              attrs: {
                id: item.id,
                target: `id:${item.id}`,
                label: item.label,
                alias: item.label,
              },
            })
            .run();
        },
      }),
    ],
    [bridge, latest, setFormat]
  );
  const editor = useEditor({
    extensions,
    content,
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    editable: !readOnly,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-label": props["aria-label"],
        "aria-multiline": "true",
        "data-placeholder": placeholder,
        class: cn(richTextClassName, "min-h-16"),
      },
      handleKeyDown: (_, event) => {
        if (event.isComposing || event.keyCode === 229) return false;
        if (suggestionKeyDown(bridge, event)) return true;
        if (event.altKey && event.key === "F10") {
          setFormat({ focus: true, link: false });
          return true;
        }
        if (
          latest.current.variant === "composer" &&
          event.key === "Enter" &&
          !event.shiftKey &&
          !event.altKey &&
          !event.ctrlKey &&
          !event.metaKey &&
          latest.current.onSubmit
        ) {
          latest.current.onSubmit();
          return true;
        }
        return false;
      },
    },
    onUpdate: ({ editor: instance }) => {
      const json = instance.getJSON() as RichDoc;
      latest.current.onChange?.({ json, markdown: toMarkdown(json) });
    },
    onSelectionUpdate: ({ editor: instance }) => {
      setFormat(
        instance.isEditable && !instance.state.selection.empty
          ? { focus: false, link: false }
          : null
      );
    },
  });
  useEffect(() => {
    if (!editor) return;
    if (JSON.stringify(editor.getJSON()) !== JSON.stringify(content))
      editor.commands.setContent(content, { emitUpdate: false });
  }, [editor, content]);
  useEffect(() => {
    editor?.setEditable(!readOnly, false);
    if (readOnly) {
      bridge.current?.dismiss();
      closeContext();
    }
  }, [editor, readOnly, bridge, closeContext]);
  useEffect(() => {
    if (editor)
      editor.view.dispatch(editor.state.tr.setMeta(commentAnchorKey, true));
  }, [editor, props.commentAnchors]);
  useEffect(() => {
    if (!editor) return;
    const dom = editor.view.dom;
    if (menu) dom.setAttribute("aria-expanded", "true");
    else dom.removeAttribute("aria-expanded");
  }, [editor, menu, optionPrefix]);
  const comment = (instance: TiptapEditor) => {
    const { from, to } = instance.state.selection;
    props.commentAnchors?.onCommentSelection?.({
      from,
      to,
      text: instance.state.doc.textBetween(from, to, " "),
    });
  };
  return (
    <div
      data-slot="editor"
      data-variant={variant}
      className={cn(
        "relative min-w-0",
        variant === "document" && "mx-auto w-full max-w-3xl",
        variant === "composer" &&
          "rounded-card border border-border bg-background-raised p-3",
        props.className
      )}
      {...(!readOnly ? context.triggerProps : {})}
    >
      {readOnly ? (
        <EditorReadOnly value={content} commentAnchors={props.commentAnchors} />
      ) : (
        <EditorContent editor={editor} />
      )}
      {!readOnly && editor && format && !menu ? (
        <FormatBar
          key={format.link ? "link" : "format"}
          editor={editor}
          focus={format.focus}
          linkRequested={format.link}
          onClose={() => setFormat(null)}
          commentAnchors={props.commentAnchors}
        />
      ) : null}
      {!readOnly && menu ? (
        menu.kind === "slash" ? (
          <SlashMenu state={menu} optionPrefix={optionPrefix} />
        ) : (
          <MentionMenu state={menu} optionPrefix={optionPrefix} />
        )
      ) : null}
      {!readOnly && editor ? (
        <ContextFormatMenu
          editor={editor}
          {...context.menuProps}
          onLink={() => setFormat({ focus: false, link: true })}
          onComment={
            props.commentAnchors?.onCommentSelection
              ? () => comment(editor)
              : undefined
          }
        />
      ) : null}
      {props.onUploadImage && !readOnly ? (
        <input
          ref={input}
          type="file"
          accept="image/*"
          aria-label="Upload image"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file && editor && props.onUploadImage)
              void uploadImage(editor, file, props.onUploadImage);
            event.target.value = "";
          }}
        />
      ) : null}
      {variant === "document" && editor && !readOnly ? (
        <p className="mt-3 text-xs text-foreground-tertiary" aria-live="off">
          {editor.storage.characterCount.words()} words
        </p>
      ) : null}
    </div>
  );
}
