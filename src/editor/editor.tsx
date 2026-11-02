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
import { createTemplateHeadingsExtension } from "./extensions/template-headings";
import { EditorStarterKit } from "./extensions/starter-kit";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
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
import { ReferenceMenu } from "./reference-menu";
import { ContextFormatMenu } from "./context-format-menu";
import { EditorReadOnly } from "./read-only";
import {
  createSuggestion,
  suggestionKeyDown,
  type SuggestionBridge,
  type SuggestionMenuState,
} from "./extensions/suggestions";
import { slashCommands } from "./extensions/slash-commands";
import {
  createReferences,
  createReferenceSuggestions,
} from "./extensions/references";
import { useReferenceSources } from "./reference-provider";
import { InlineImage } from "./extensions/inline-image";
import { uploadPlaceholder } from "./extensions/upload-placeholder";
import { Video, VideoPaste } from "./extensions/video";
import { VideoField } from "./video-field";
import { Popover } from "../components/popover/popover";
import { Input } from "../components/input/input";
import {
  CommentAnchor,
  commentAnchorExtension,
  commentAnchorKey,
} from "./extensions/comment-anchors";
import {
  persistedDocument,
  uploadMediaFiles,
  uploadImageExtension,
} from "./extensions/upload-image";
import { EditorBindings } from "./extensions/editor-bindings";
import { MediaSessionProvider, useMediaSession } from "./media-session";
import { richTextClassName } from "./rich-text-styles";
import type { EditorProps, ReferenceAttrs, SlashCommand } from "./types";
import { splitBlock } from "@tiptap/pm/commands";
import { splitListItem } from "@tiptap/pm/schema-list";
import { BlockIds, withBlockIds } from "./extensions/block-ids";
import { EditorAgentTarget } from "./agent-target";
import { editorAgentDecorations } from "./agent-controller";

/** Rich text with selection formatting and / commands. The resting editor has no toolbar. */
export function Editor(props: EditorProps) {
  const {
    variant = "inline",
    readOnly = false,
    placeholder = "Write, or type / for commands",
  } = props;
  const sources = useReferenceSources(props.sources);
  const media = useMediaSession(props.resolveMediaSrc);
  const mediaBindingRef = useRef(media);
  const [latest] = useState(() => new EditorBindings({ ...props, sources }));
  useLayoutEffect(() => {
    latest.update({ ...props, sources });
    mediaBindingRef.current = media;
  }, [latest, props, sources, media]);
  const input = useRef<HTMLInputElement>(null);
  const videoInput = useRef<HTMLInputElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const [videoField, setVideoField] = useState(false);
  const lastEmitted = useRef<string | null>(null);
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
  const initialContent = useMemo(() => withBlockIds(content), [content]);
  const extensions = useMemo(
    () => [
      Extension.create({ name: "kitMedia", addStorage: () => ({ get session() { return mediaBindingRef.current; } }) }),
      // Commands offer H1–H3; older stored documents may contain H4–H6.
      EditorStarterKit.configure({
        link: false,
        heading: { levels: [1, 2, 3, 4, 5, 6] },
        trailingNode: false,
      }),
      ...(props.templateHeadings?.length ? [createTemplateHeadingsExtension(props.templateHeadings)] : []),
      BlockIds,
      editorAgentDecorations,
      Link.configure({
        openOnClick: false,
        defaultProtocol: "https",
        isAllowedUri: (url) => isSafeRichUrl(url),
      }),
      Placeholder.configure({
        placeholder: () =>
          latest.current.placeholder ?? "Write, or type / for commands",
      }),
      InlineImage,
      uploadPlaceholder("image"),
      uploadPlaceholder("video"),
      Video,
      VideoPaste,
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
      createReferences(() => latest.current.sources ?? []),
      createReferenceSuggestions({
        bridge,
        sources: () => latest.current.sources ?? [],
      }),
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
              : undefined,
            () => setVideoField(true),
            latest.current.onUploadVideo
              ? () => videoInput.current?.click()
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
    ],
    [bridge, latest, setFormat, props.templateHeadings]
  );
  const editor = useEditor({
    extensions,
    content: initialContent,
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
      handleKeyDown: (view, event) => {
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
          ((!event.ctrlKey && !event.metaKey) || latest.current.submitOnModEnter) &&
          latest.current.onSubmit
        ) {
          latest.current.onSubmit();
          return true;
        }
        // Composer Shift+Enter starts a new block (a new list item inside lists),
        // like Slack/Linear, so block shortcuts such as "- " and "## " keep working.
        // Code blocks keep TipTap's own newline handling.
        if (
          latest.current.variant === "composer" &&
          event.key === "Enter" &&
          event.shiftKey &&
          !event.altKey &&
          !event.ctrlKey &&
          !event.metaKey &&
          view.state.selection.$from.parent.type.name !== "codeBlock"
        ) {
          const { listItem, taskItem } = view.state.schema.nodes;
          for (const item of [listItem, taskItem]) {
            if (item && splitListItem(item)(view.state, view.dispatch)) return true;
          }
          return splitBlock(view.state, view.dispatch);
        }
        return false;
      },
    },
    onUpdate: ({ editor: instance }) => {
      const json = persistedDocument(instance.getJSON() as RichDoc);
      const serialized = JSON.stringify(json);
      // Progress-only transactions must not echo a controlled value and erase previews.
      if (serialized === lastEmitted.current) return;
      lastEmitted.current = serialized;
      const referenceSerializers = Object.fromEntries(
        (latest.current.sources ?? [])
          .filter((source) => source.toMarkdown)
          .map((source) => [
            source.id,
            (attrs: Record<string, unknown>) =>
              source.toMarkdown!(attrs as unknown as ReferenceAttrs),
          ])
      );
      latest.current.onChange?.({
        json,
        markdown: toMarkdown(json, { referenceSerializers }),
      });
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
    const current = persistedDocument(editor.getJSON() as RichDoc);
    const canonical = JSON.stringify(current);
    // Compare the schema-normalized value: optional attrs and empty child
    // arrays have a different JSON shape after passing through ProseMirror.
    // Records saved before block IDs were introduced still echo equivalent JSON.
    // Reuse their mounted identities so that an echo cannot reset the selection.
    const anchoredContent = withBlockIds(content, current);
    const incoming = JSON.stringify(editor.schema.nodeFromJSON(anchoredContent).toJSON());
    if (canonical !== incoming)
      editor.commands.setContent(anchoredContent, { emitUpdate: false });
    lastEmitted.current = incoming;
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
    if (editor)
      editor.view.dispatch(
        editor.state.tr.setMeta("kit-reference-sources", true)
      );
  }, [editor, sources]);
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
    <MediaSessionProvider value={media}>
    <div
      ref={surface}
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
        <EditorReadOnly
          value={content}
          sources={sources}
          commentAnchors={props.commentAnchors}
        />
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
          <ReferenceMenu state={menu} optionPrefix={optionPrefix} />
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
        <Input
          ref={input}
          type="file"
          multiple
          accept="image/*"
          aria-label="Upload image"
          className="hidden"
          onChange={(event) => {
            if (editor)
              void uploadMediaFiles(
                editor,
                Array.from(event.target.files ?? []),
                props.onUploadImage
              );
            event.target.value = "";
          }}
        />
      ) : null}
      {!readOnly && editor && videoField ? (
        <Popover
          isOpen
          onOpenChange={setVideoField}
          triggerRef={surface}
          aria-label="Embed video"
        >
          <VideoField editor={editor} onClose={() => setVideoField(false)} />
        </Popover>
      ) : null}
      {props.onUploadVideo && !readOnly ? (
        <Input
          ref={videoInput}
          type="file"
          accept="video/*"
          multiple
          aria-label="Upload video"
          className="hidden"
          onChange={(event) => {
            if (editor)
              void uploadMediaFiles(
                editor,
                Array.from(event.target.files ?? []),
                props.onUploadVideo,
                "video"
              );
            event.target.value = "";
          }}
        />
      ) : null}
      {variant === "document" && editor && !readOnly ? (
        <p className="mt-3 text-xs text-foreground-tertiary" aria-live="off">
          {editor.storage.characterCount.words()} words
        </p>
      ) : null}
      {editor && !readOnly && props.agent ? <EditorAgentTarget key={props.agent.instanceId} editor={editor} {...props.agent} /> : null}
    </div>
    </MediaSessionProvider>
  );
}
