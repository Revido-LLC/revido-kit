"use client";

import { useKitMessages } from "../providers/kit-messages";
import {
  useEffect,
  useImperativeHandle,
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
import { TextStyle } from "./extensions/text-style";
import { TEXT_ALIGNMENTS, dropUnsafePresentation, elementAlignment } from "./codec/text-style";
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
import { applyEditorProfile, resolveEditorProfile, allowsMark, allowsNode, allowsSlashCommand, hasDisallowedContent, richText } from "./profiles";
import { withProfileRules } from "./extensions/profile-rules";
import { profileExtension } from "./extensions/profile";
import { FixedToolbar } from "./fixed-toolbar";
import { DOMParser as ProseMirrorDOMParser, Fragment, Slice, type Mark as ProseMirrorMark, type Node as ProseMirrorNode } from "@tiptap/pm/model";
import { BlockIds, withBlockIds } from "./extensions/block-ids";
import { EditorAgentTarget } from "./agent-target";
import { editorAgentDecorations } from "./agent-controller";

// Cell alignment is read only as left/center/right/justify (from text-align or the align attribute), like paragraphs.
// TipTap's own `align` cell attribute is rendered into CSS too, so it gets the same validation.
const cellAlignment = (key: "textAlign" | "align") => ({
  default: null,
  parseHTML: (element: HTMLElement) => elementAlignment({ style: element.getAttribute("style"), align: element.getAttribute("align") }),
  renderHTML: (attrs: Record<string, unknown>) => (TEXT_ALIGNMENTS as readonly unknown[]).includes(attrs[key]) ? { style: `text-align: ${attrs[key]}` } : {},
});
// A pasted slice keeps what the profile can show: text style the profile does not allow and alignment it does not
// allow are stripped, so the rest of the paste (marks, lists) stays instead of degrading to plain text.
function profilePastedSlice(slice: Slice, profile: ReturnType<typeof resolveEditorProfile>): Slice {
  const dropStyle = !allowsMark(profile, "textStyle"), dropAlign = profile.alignment === false;
  if (!dropStyle && !dropAlign) return slice;
  const marks = (list: readonly ProseMirrorMark[]) => dropStyle ? list.filter((mark) => mark.type.name !== "textStyle") : list;
  const clean = (fragment: Fragment): Fragment => {
    const nodes: ProseMirrorNode[] = [];
    fragment.forEach((node) => {
      if (node.isText) { nodes.push(node.mark(marks(node.marks))); return; }
      // Paragraph `textAlign` and table-cell `align` both become CSS.
      const attrs = dropAlign && (node.attrs.textAlign || node.attrs.align)
        ? { ...node.attrs, ...("textAlign" in node.attrs ? { textAlign: null } : {}), ...("align" in node.attrs ? { align: null } : {}) }
        : node.attrs;
      nodes.push(node.type.create(attrs, clean(node.content), marks(node.marks)));
    });
    return Fragment.fromArray(nodes);
  };
  return new Slice(clean(slice.content), slice.openStart, slice.openEnd);
}

/**
 * Channel-aware rich text with selection formatting and / commands. Use toolbar for persistent controls, or EditorReadOnly for display.
 * Localize toolbar, menu, media and announcement copy through `KitProvider messages`
 * or nested `KitProvider messages`. App-authored document content, references,
 * extra slash commands and errors remain app owned. See `@revido-llc/kit/docs/localization.md`.
 */
export function Editor(props: EditorProps) {
  const t = useKitMessages();
  const messagesRef = useRef(t);
  messagesRef.current = t;
  const {
    variant = "inline",
    readOnly = false,
    placeholder = t("Write, or type / for commands"),
  } = props;
  const profileKey = JSON.stringify(props.profile ?? {});
  const profile = useMemo(() => resolveEditorProfile(props.profile), [profileKey]);
  const disabled = readOnly || Boolean(props.isDisabled);
  const inheritedSources = useReferenceSources(props.sources);
  const sources = useMemo(() => allowsNode(profile, "reference") ? inheritedSources : [], [profile, inheritedSources]);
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
  const [menuAnnouncement, setMenuAnnouncement] = useState("");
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
        if (state) setMenuAnnouncement("");
        setMenu(state);
      },
      announce(message) { setMenuAnnouncement(message); },
    }),
    []
  );
  const content = useMemo(() => {
    // Stored text style or alignment that cannot be shown safely is dropped rather than failing to render.
    const doc = dropUnsafePresentation(props.value ?? fromMarkdown(props.defaultMarkdown ?? ""));
    const result = validateRichDoc(doc);
    if (!result.ok) throw new Error(result.reason);
    return result.doc;
  }, [props.value, props.defaultMarkdown]);
  const initialContent = useMemo(() => withBlockIds(applyEditorProfile(content, profile)), [content, profile]);
  const lastContentSource = useRef<RichDoc | null>(null);
  const extensions = useMemo(
    () => [
      Extension.create({ name: "kitMedia", addStorage: () => ({ get session() { return mediaBindingRef.current; } }) }),
      // Commands offer H1–H3; older stored documents may contain H4–H6.
      EditorStarterKit.extend({
        addExtensions() {
          return (this.parent?.() ?? []).map((extension) => withProfileRules(extension, () => latest.current));
        },
      }).configure({
        link: false,
        heading: { levels: [1, 2, 3, 4, 5, 6] },
        trailingNode: false,
      }),
      ...(props.templateHeadings?.length ? [createTemplateHeadingsExtension(props.templateHeadings)] : []),
      BlockIds,
      profileExtension(() => resolveEditorProfile(latest.current.profile)),
      editorAgentDecorations,
      Link.configure({
        openOnClick: false,
        defaultProtocol: "https",
        isAllowedUri: (url) => isSafeRichUrl(url),
      }),
      Placeholder.configure({
        placeholder: () =>
          latest.current.placeholder ?? messagesRef.current("Write, or type / for commands"),
      }),
      InlineImage,
      uploadPlaceholder("image"),
      uploadPlaceholder("video"),
      Video,
      VideoPaste.configure({
        allowVideo: () => allowsNode(resolveEditorProfile(latest.current.profile), "video"),
        allowLink: () => allowsMark(resolveEditorProfile(latest.current.profile), "link"),
      }),
      Table,
      TableRow,
      TableCell.extend({
        addAttributes() {
          return { ...this.parent?.(), textAlign: cellAlignment("textAlign"), align: cellAlignment("align") };
        },
      }),
      TableHeader.extend({
        addAttributes() {
          return { ...this.parent?.(), textAlign: cellAlignment("textAlign"), align: cellAlignment("align") };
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
      TextStyle.configure({ isAllowed: () => allowsMark(resolveEditorProfile(latest.current.profile), "textStyle") }),
      Typography,
      CharacterCount,
      createReferences(() => latest.current.sources ?? []),
      createReferenceSuggestions({
        bridge,
        sources: () => latest.current.sources ?? [],
        menus: () => latest.current.triggerMenus ?? {},
      }),
      CommentAnchor,
      commentAnchorExtension(() => latest.current.commentAnchors),
      uploadImageExtension(() => allowsNode(resolveEditorProfile(latest.current.profile), "image") ? latest.current.onUploadImage : undefined, () => messagesRef.current),
      Extension.create({
        name: "kit-format-shortcuts",
        addKeyboardShortcuts() {
          return {
            "Mod-k": () => {
              if (!allowsMark(resolveEditorProfile(latest.current.profile), "link")) return false;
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
        enabled: () => latest.current.slashCommands !== false,
        items: (query) =>
          slashCommands(
            latest.current.extraSlashCommands,
            latest.current.onUploadImage
              ? () => input.current?.click()
              : undefined,
            () => setVideoField(true),
            latest.current.onUploadVideo
              ? () => videoInput.current?.click()
              : undefined,
            messagesRef.current
          ).filter((c) => allowsSlashCommand(resolveEditorProfile(latest.current.profile), c.id)).filter((c) =>
            `${c.label} ${c.keywords?.join(" ") ?? ""}`
              .toLowerCase()
              .includes(query.toLowerCase())
          ),
        select: (editor, range, item: SlashCommand) => {
          editor.chain().focus().deleteRange(range).run();
          item.run(editor);
        },
      }),
    ].map((extension) => withProfileRules(extension, () => latest.current)),
    [bridge, latest, setFormat, props.templateHeadings]
  );
  const editor = useEditor({
    extensions,
    content: initialContent,
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    editable: !disabled,
    editorProps: {
      attributes: {
        ...props.textboxAttributes,
        role: "textbox",
        "aria-label": props["aria-label"],
        "aria-multiline": "true",
        "aria-disabled": props.isDisabled ? "true" : "false",
        "data-placeholder": placeholder,
        class: cn(richTextClassName, "min-h-(--size-step-16)", props.textboxClassName),
      },
      // The browser parses pasted and dropped HTML; the profile then strips what it cannot show from the slice.
      transformPasted: (slice) => profilePastedSlice(slice, resolveEditorProfile(latest.current.profile)),
      handlePaste: (view, event) => {
        if (!view.editable) return true;
        if (latest.current.onPaste?.(event) === true || event.defaultPrevented) return true;
        const policy = resolveEditorProfile(latest.current.profile);
        const data = event.clipboardData;
        if (!data) return false;
        const filesDisallowed = Boolean(data.files?.length && !allowsNode(policy, "image"));
        const html = data.getData?.("text/html");
        const plain = data.getData?.("text/plain") ?? "";
        const plainNeedsDegradation = filesDisallowed || (!html && plain && ((policy.pasteRules ?? latest.current.inputRules ?? policy.inputRules) === false || hasDisallowedContent(fromMarkdown(plain), policy)));
        if (!html && !plainNeedsDegradation) return false;
        // Parse clipboard HTML in an inert document: a live-document element would
        // start loading <img onerror> etc. before any cleanup below runs.
        const container = new DOMParser().parseFromString(html ?? "", "text/html").body;
        container.querySelectorAll("script,style,iframe,object,embed,template").forEach((element) => element.remove());
        const slice = profilePastedSlice(ProseMirrorDOMParser.fromSchema(view.state.schema).parseSlice(container), policy);
        const json = { type: "doc", content: slice.content.toJSON() ?? [] } as RichDoc;
        // Unknown HTML such as SVG/iframe/table must also degrade, even if PM silently drops it.
        const unsupported = Boolean(policy.allowedNodes && container.querySelector("img,svg,iframe,video,table,h1,h2,h3,h4,h5,h6,hr,input") && [...container.querySelectorAll("img,svg,iframe,video,table,h1,h2,h3,h4,h5,h6,hr,input")].some((element) => {
          const type = ({ IMG: "image", VIDEO: "video", TABLE: "table", HR: "horizontalRule", INPUT: "taskList" } as Record<string, string>)[element.tagName] ?? (/^H[1-6]$/.test(element.tagName) ? "heading" : "unsupported");
          return !allowsNode(policy, type);
        }));
        if (!plainNeedsDegradation && !unsupported && !hasDisallowedContent(json, policy)) return false;
        container.querySelectorAll("script,style,iframe,object,template").forEach((element) => element.remove());
        const text = data.getData?.("text/plain") || richText(json) || container.textContent || "";
        if (!text) return true;
        const nodes = text.replace(/\r\n?/g, "\n").split("\n").map((line) => view.state.schema.nodes.paragraph!.create(null, line ? view.state.schema.text(line, []) : undefined));
        view.dispatch(view.state.tr.replaceSelection(new Slice(Fragment.fromArray(nodes), 1, 1)).setStoredMarks([]).setMeta("paste", true));
        return true;
      },
      handleKeyDown: (view, event) => {
        if (!view.editable) return false;
        if (event.isComposing || event.keyCode === 229) return false;
        if (suggestionKeyDown(bridge, event)) return true;
        if (event.altKey && event.key === "F10") {
          setFormat({ focus: true, link: false });
          return true;
        }
        if (
          latest.current.variant === "composer" &&
          event.key === "Enter" &&
          !event.altKey &&
          (latest.current.submitShortcut === "none" ? false :
            latest.current.submitShortcut === "mod-enter" ? (event.ctrlKey || event.metaKey) :
            latest.current.submitShortcut === "enter" ? (!event.shiftKey && !event.ctrlKey && !event.metaKey) :
            !event.shiftKey && ((!event.ctrlKey && !event.metaKey) || latest.current.submitOnModEnter)) &&
          latest.current.onSubmit
        ) {
          latest.current.onSubmit(event);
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
  useImperativeHandle(props.ref, () => ({
    focus: (position?: "start" | "end") => { if (editor?.isEditable) editor.commands.focus(position); },
    blur: () => { editor?.commands.blur(); },
    getText: () => editor?.getText() ?? "",
  }), [editor]);
  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    const current = persistedDocument(editor.getJSON() as RichDoc);
    const canonical = JSON.stringify(current);
    // Compare the schema-normalized value: optional attrs and empty child
    // arrays have a different JSON shape after passing through ProseMirror.
    // Records saved before block IDs were introduced still echo equivalent JSON.
    // Reuse their mounted identities so that an echo cannot reset the selection.
    const sourceChanged = lastContentSource.current !== content;
    lastContentSource.current = content;
    const allowedContent = applyEditorProfile(props.value || sourceChanged ? content : current, profile);
    const anchoredContent = withBlockIds(allowedContent, current);
    const incoming = JSON.stringify(editor.schema.nodeFromJSON(anchoredContent).toJSON());
    lastEmitted.current = incoming;
    if (canonical !== incoming) {
      // React node views (reference chips, media) render with flushSync, which
      // React refuses while it is committing; apply the new value just after.
      // Skip it if the document changed meanwhile, so typing is never lost.
      queueMicrotask(() => {
        if (editor.isDestroyed) return;
        if (JSON.stringify(persistedDocument(editor.getJSON() as RichDoc)) !== canonical) return;
        editor.commands.setContent(anchoredContent, { emitUpdate: false });
      });
    }
    const storedMarks = editor.state.storedMarks;
    const allowedMarks = storedMarks?.filter((mark) => allowsMark(profile, mark.type.name));
    if (storedMarks && allowedMarks && storedMarks.length !== allowedMarks.length)
      editor.view.dispatch(editor.state.tr.setStoredMarks(allowedMarks));
  }, [editor, content, profile, props.value]);
  useEffect(() => {
    if (editor?.isDestroyed) return;
    editor?.setEditable(!disabled, false);
    if (disabled) {
      bridge.current?.dismiss();
      closeContext();
    }
  }, [editor, disabled, bridge, closeContext]);
  useEffect(() => {
    if (editor && !editor.isDestroyed)
      editor.view.dispatch(editor.state.tr.setMeta(commentAnchorKey, true));
  }, [editor, props.commentAnchors]);
  useEffect(() => {
    if (editor && !editor.isDestroyed)
      editor.view.dispatch(
        editor.state.tr.setMeta("kit-reference-sources", true)
      );
  }, [editor, sources]);
  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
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
        variant === "document" && "w-full max-w-3xl self-center",
        variant === "composer" &&
          "rounded-card border border-border bg-background-raised p-3",
        props.className
      )}
      {...(!disabled ? context.triggerProps : {})}
    >
      {props.toolbar && !readOnly && editor ? <div className="pb-2"><FixedToolbar editor={editor} profile={profile} isDisabled={props.isDisabled} onLink={() => setFormat({ focus: false, link: true })} /></div> : null}
      {readOnly ? (
        <EditorReadOnly
          value={applyEditorProfile(content, profile)}
          sources={sources}
          commentAnchors={props.commentAnchors}
        />
      ) : (
        <EditorContent editor={editor} />
      )}
      {!disabled && editor && format && (!props.toolbar || format.link || format.focus) && !menu ? (
        <FormatBar
          key={format.link ? "link" : "format"}
          editor={editor}
          profile={profile}
          focus={format.focus}
          linkRequested={format.link}
          onClose={() => setFormat(null)}
          commentAnchors={props.commentAnchors}
        />
      ) : null}
      {!disabled && menu ? (
        menu.kind === "slash" ? (
          <SlashMenu state={menu} optionPrefix={optionPrefix} placement={props.menuPlacement} anchorRef={props.menuAnchorRef} />
        ) : (
          <ReferenceMenu state={menu} optionPrefix={optionPrefix} placement={props.menuPlacement} anchorRef={props.menuAnchorRef} />
        )
      ) : null}
      {menuAnnouncement ? <span role="status" aria-live="polite" className="sr-only">{menuAnnouncement}</span> : null}
      {!disabled && editor ? (
        <ContextFormatMenu
          editor={editor}
          profile={profile}
          {...context.menuProps}
          onLink={() => setFormat({ focus: false, link: true })}
          onComment={
            props.commentAnchors?.onCommentSelection
              ? () => comment(editor)
              : undefined
          }
        />
      ) : null}
      {props.onUploadImage && !disabled && allowsNode(profile, "image") ? (
        <Input
          ref={input}
          type="file"
          multiple
          accept="image/*"
          aria-label={t("Upload image")}
          className="hidden"
          onChange={(event) => {
            if (editor)
              void uploadMediaFiles(
                editor,
                Array.from(event.target.files ?? []),
                props.onUploadImage, "image", undefined, t
              );
            event.target.value = "";
          }}
        />
      ) : null}
      {!disabled && allowsNode(profile, "video") && editor && videoField ? (
        <Popover
          isOpen
          onOpenChange={setVideoField}
          triggerRef={surface}
          aria-label={t("Embed video")}
        >
          <VideoField editor={editor} onClose={() => setVideoField(false)} />
        </Popover>
      ) : null}
      {props.onUploadVideo && !disabled && allowsNode(profile, "video") ? (
        <Input
          ref={videoInput}
          type="file"
          accept="video/*"
          multiple
          aria-label={t("Upload video")}
          className="hidden"
          onChange={(event) => {
            if (editor)
              void uploadMediaFiles(
                editor,
                Array.from(event.target.files ?? []),
                props.onUploadVideo,
                "video", undefined, t
              );
            event.target.value = "";
          }}
        />
      ) : null}
      {variant === "document" && editor && !readOnly ? (
        <p className="pt-3 text-xs text-foreground-tertiary" aria-live="off">
          {t("{count} words", { count: editor.storage.characterCount.words() })}
        </p>
      ) : null}
      {editor && !readOnly && props.agent ? <EditorAgentTarget key={props.agent.instanceId} editor={editor} {...props.agent} /> : null}
    </div>
    </MediaSessionProvider>
  );
}
