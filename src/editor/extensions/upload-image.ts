import { Extension, type Editor } from "@tiptap/core";
import { Plugin } from "@tiptap/pm/state";
import { isSafeRichUrl } from "../codec/schema";
import type { EditorProps } from "../types";
/** Upload first; cancellation or failure leaves the existing document intact. */
export async function uploadImage(
  editor: Editor,
  file: File,
  upload: NonNullable<EditorProps["onUploadImage"]>
) {
  if (!file.type.startsWith("image/")) return;
  try {
    const src = await upload(file);
    if (!editor.isDestroyed && editor.isEditable && isSafeRichUrl(src))
      editor.chain().focus().setImage({ src, alt: file.name }).run();
  } catch {
    /* A rejected upload must not insert an invalid image node. */
  }
}
/** Pasted and dropped images use the same optional upload contract as /Image. */
export function uploadImageExtension(get: () => EditorProps["onUploadImage"]) {
  return Extension.create({
    name: "kit-upload-image",
    addProseMirrorPlugins() {
      const insert = (files: FileList | null | undefined) => {
        const upload = get();
        const file = Array.from(files ?? []).find((f) =>
          f.type.startsWith("image/")
        );
        if (!upload || !file || !this.editor.isEditable) return false;
        void uploadImage(this.editor, file, upload);
        return true;
      };
      return [
        new Plugin({
          props: {
            handlePaste: (_, event) => insert(event.clipboardData?.files),
            handleDrop: (_, event) => insert(event.dataTransfer?.files),
          },
        }),
      ];
    },
  });
}
