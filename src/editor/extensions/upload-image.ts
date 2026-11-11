import { createKitMessageFormatter, type KitMessageFormatter } from "../../lib/messages";
import { Extension, type Editor } from "@tiptap/core";
import { Plugin } from "@tiptap/pm/state";
import { toast } from "../../components/toast/toast";
import type { RichDoc, RichNode } from "../codec/schema";
import { isSafeMediaUrl } from "../media-url";
import { isSafeRichUrl } from "../codec/schema";
import type { MediaSession } from "../media-session";
import type { EditorProps, MediaUploader } from "../types";

type UploadKind = "image" | "video";
interface PendingUpload {
  file: File;
  upload: MediaUploader;
  preview: string;
  kind: UploadKind;
  running: boolean;
}
const pending = new WeakMap<Editor, Map<string, PendingUpload>>();
let sequence = 0;
function uploads(editor: Editor) {
  let map = pending.get(editor);
  if (!map) {
    map = new Map();
    pending.set(editor, map);
  }
  return map;
}
function locate(editor: Editor, id: string) {
  let found:
    | { pos: number; size: number; attrs: Record<string, unknown> }
    | undefined;
  editor.state.doc.descendants((node, pos) => {
    if (node.attrs.uploadId === id)
      found = { pos, size: node.nodeSize, attrs: node.attrs };
  });
  return found;
}
function release(editor: Editor, id: string) {
  const entry = pending.get(editor)?.get(id);
  if (entry?.preview && typeof URL !== "undefined")
    URL.revokeObjectURL?.(entry.preview);
  pending.get(editor)?.delete(id);
}
function update(editor: Editor, id: string, attrs: Record<string, unknown>) {
  if (editor.isDestroyed) return;
  const node = locate(editor, id);
  if (node)
    editor.view.dispatch(
      editor.state.tr
        .setNodeMarkup(node.pos, undefined, { ...node.attrs, ...attrs })
        .setMeta("addToHistory", false)
    );
}
/** Retrying uses the original File rather than the local preview URL. */
export async function retryUpload(editor: Editor, id: string) {
  const entry = pending.get(editor)?.get(id);
  if (
    !entry ||
    entry.running ||
    editor.isDestroyed ||
    !editor.isEditable ||
    !locate(editor, id)
  )
    return;
  entry.running = true;
  update(editor, id, { status: "uploading", progress: 0 });
  try {
    const result = await entry.upload(entry.file, {
      onProgress: (value) => {
        if (pending.get(editor)?.get(id) !== entry || !Number.isFinite(value))
          return;
        update(editor, id, {
          progress: Math.round(Math.max(0, Math.min(100, value))),
        });
      },
    });
    if (editor.isDestroyed || pending.get(editor)?.get(id) !== entry) return;
    const node = locate(editor, id);
    if (!node) {
      release(editor, id);
      return;
    }
    if (!editor.isEditable) {
      removeUpload(editor, id);
      return;
    }
    if (!result || !isSafeMediaUrl(result.src) || !isSafeRichUrl(result.src))
      throw new Error("Invalid upload URL");
    const media = (editor.storage as { kitMedia?: { session: MediaSession } }).kitMedia;
    media?.session.seed(result.src, entry.kind, result.displaySrc);
    const dimensions = Object.fromEntries(
      ["width", "height"].flatMap((key) => {
        const value = result[key as "width" | "height"];
        return typeof value === "number" && Number.isFinite(value) && value > 0
          ? [[key, Math.max(1, Math.round(value))]]
          : [];
      })
    );
    const attrs =
      entry.kind === "image"
        ? { src: result.src, alt: result.alt ?? entry.file.name, ...dimensions }
        : {
            src: result.src,
            title: result.alt ?? entry.file.name,
            provider: "file",
            ...dimensions,
          };
    // Completion belongs to the insertion's undo event. Undo must remove the
    // media rather than bring back a placeholder whose preview was released.
    editor.view.dispatch(
      editor.state.tr
        .replaceWith(
          node.pos,
          node.pos + node.size,
          editor.schema.nodes[entry.kind]!.create(attrs)
        )
        .setMeta("addToHistory", false)
    );
    release(editor, id);
  } catch {
    if (!editor.isDestroyed && pending.get(editor)?.get(id) === entry)
      update(editor, id, { status: "error" });
  } finally {
    entry.running = false;
  }
}
/** Remove a transient placeholder and its local preview, including during an upload. */
export function removeUpload(editor: Editor, id: string) {
  if (!editor.isDestroyed) {
    const node = locate(editor, id);
    if (node)
      editor.view.dispatch(
        editor.state.tr.delete(node.pos, node.pos + node.size)
      );
  }
  release(editor, id);
}
/** JSON sent to consumers never contains transient files, progress, errors or blob previews. */
export function persistedDocument(doc: RichDoc): RichDoc {
  const clean = (node: RichNode): RichNode | null => {
    if (node.type === "imageUpload" || node.type === "videoUpload") return null;
    if (!node.content) return node;
    const content = node.content
      .map(clean)
      .filter((child): child is RichNode => child !== null);
    const copy = { ...node };
    if (content.length || node.type === "doc") copy.content = content;
    else delete copy.content;
    return copy;
  };
  const result = clean(doc) as RichDoc;
  if (!result.content.length) result.content = [{ type: "paragraph" }];
  return result;
}
/** Insert all placeholders together so completion order cannot reorder the document. */
export async function uploadMediaFiles(
  editor: Editor,
  files: File[],
  upload: MediaUploader | undefined,
  kind: UploadKind = "image",
  position?: number,
  t: KitMessageFormatter = createKitMessageFormatter()
) {
  if (editor.isDestroyed || !editor.isEditable || !files.length) return;
  const valid = files.filter((file) => file.type.startsWith(`${kind}/`));
  if (valid.length !== files.length)
    toast.error(
      kind === "image" ? t("Choose an image file") : t("Choose a video file")
    );
  if (!valid.length) return;
  if (!upload) {
    toast.error(
      kind === "image"
        ? t("Image upload isn't enabled here")
        : t("Video upload isn't enabled here")
    );
    return;
  }
  const ids: string[] = [];
  const nodes = valid.map((file) => {
    const id = `kit-upload-${++sequence}`;
    const preview =
      typeof URL !== "undefined" && typeof URL.createObjectURL === "function"
        ? URL.createObjectURL(file)
        : "";
    uploads(editor).set(id, { file, upload, preview, kind, running: false });
    ids.push(id);
    return {
      type: `${kind}Upload`,
      attrs: {
        uploadId: id,
        src: preview,
        alt: file.name,
        status: "uploading",
        progress: 0,
      },
    };
  });
  editor.commands.insertContentAt(position ?? editor.state.selection, nodes);
  await Promise.all(ids.map((id) => retryUpload(editor, id)));
}
/** One-image convenience used by integrations; all entry points share the same upload pipeline. */
export function uploadImage(
  editor: Editor,
  file: File,
  upload: NonNullable<EditorProps["onUploadImage"]>
) {
  return uploadMediaFiles(editor, [file], upload);
}
/** Paste/drop files are always consumed to prevent browser base64 image insertion. */
export function uploadImageExtension(get: () => EditorProps["onUploadImage"], getMessages: () => KitMessageFormatter = () => createKitMessageFormatter()) {
  return Extension.create({
    name: "kit-upload-image",
    addProseMirrorPlugins() {
      const insert = (
        files: FileList | null | undefined,
        position?: number
      ) => {
        if (!files?.length || !this.editor.isEditable) return false;
        void uploadMediaFiles(
          this.editor,
          Array.from(files),
          get(),
          "image",
          position,
          getMessages()
        );
        return true;
      };
      return [
        new Plugin({
          props: {
            handlePaste: (_, event) => insert(event.clipboardData?.files),
            // Consume file drops before ProseMirror's text/HTML drop parser. Its
            // parser can exit early over padding with no text insertion point.
            handleDOMEvents: {
              drop: (view, event) => {
                if (!event.dataTransfer?.files.length) return false;
                let position: number | undefined;
                try {
                  position = view.posAtCoords({
                    left: event.clientX,
                    top: event.clientY,
                  })?.pos;
                } catch {
                  /* An offscreen drop uses the existing insertion point. */
                }
                const handled = insert(event.dataTransfer.files, position);
                if (handled) event.preventDefault();
                return handled;
              },
            },
          },
          view: () => ({
            update: () => {
              for (const id of pending.get(this.editor)?.keys() ?? [])
                if (!locate(this.editor, id)) release(this.editor, id);
            },
            destroy: () => {
              for (const id of pending.get(this.editor)?.keys() ?? [])
                release(this.editor, id);
            },
          }),
        }),
      ];
    },
  });
}
