import type { HTMLAttributes, Ref } from "react";
import { cn } from "../../lib/cn";

export interface PropertyEditorProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
}

/**
 * Compact rich-text value surface for a PropertyField. Resting content stays
 * at 28px; focus expands to 64px without unmounting the editor or its draft.
 * Pass Editor from the Kit /editor entry as its child; the surface itself
 * does not load that optional engine. Use the regular Editor surface for
 * descriptions and documents, and a Dialog for comfortable expanded editing.
 */
export function PropertyEditor({ className, ref, ...props }: PropertyEditorProps) {
  return <div ref={ref} data-slot="property-editor" className={cn(
    "min-h-control-compact max-h-control-compact min-w-0 flex-1 overflow-y-auto rounded-control bg-transparent px-2 text-xs leading-4 hover:bg-background-hover focus-within:max-h-16 scrollbar-subtle",
    // Unlayered ProseMirror prose rules need explicit overrides to align the first control line.
    "[&_.tiptap]:min-h-control-compact [&_.tiptap]:py-1.5 [&_.tiptap]:text-xs [&_.tiptap]:leading-4 [&_[data-slot=editor]_p]:my-0! [&_[data-slot=editor]_p]:leading-4! [&_[data-slot=editor]_ul]:my-0! [&_[data-slot=editor]_ol]:my-0!",
    className,
  )} {...props} />;
}
