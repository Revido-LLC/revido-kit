import type { Mark } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";

/** Legacy Markdown can emphasize inline code; retain those marks in canonical JSON. */
export const EditorStarterKit = StarterKit.extend({
  addExtensions() {
    return (this.parent?.() ?? []).map((extension) =>
      extension.name === "code"
        ? (extension as Mark).extend({ excludes: "" })
        : extension
    );
  },
});
