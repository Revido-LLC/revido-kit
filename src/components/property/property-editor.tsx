import type { HTMLAttributes, Ref } from "react";
import { cn } from "../../lib/cn";
import { controlVariants, type ControlSize, type ControlVariant } from "../../lib/control-styles";

export interface PropertyEditorProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  /** Control size for the property editor; choose a compact size in dense layouts or a larger size for touch targets. */
  size?: ControlSize;
  /** Visual treatment for the property editor; choose the variant that matches its context and emphasis. */
  variant?: ControlVariant;
}

/**
 * Compact rich-text value surface for a PropertyField. Its content grows in
 * the space the parent provides without unmounting the editor or its draft.
 * Pass Editor from the Kit /editor entry as its child; the surface itself
 * does not load that optional engine. Use the regular Editor surface for
 * descriptions and documents, and a Dialog for comfortable expanded editing.
 */
export function PropertyEditor({ className, ref, size = "sm", variant = "ghost", ...props }: PropertyEditorProps) {
  return <div ref={ref} data-slot="property-editor" className={cn(
    controlVariants({ size: null, variant }),
    "min-w-0 flex-1 overflow-y-auto px-2 leading-4 scrollbar-subtle",
    size === "sm" || size === "compact" ? "text-xs" : size === "lg" ? "text-sm" : "text-body",
    // Unlayered ProseMirror prose rules need explicit overrides to align the first control line.
    "[&_.tiptap]:gap-0 [&_.tiptap]:py-1.5 [&_.tiptap]:leading-4 [&_[data-slot=editor]_p]:leading-4! pointer-coarse:[&_.tiptap]:text-base",
    size === "sm" || size === "compact" ? "[&_.tiptap]:min-h-control-height-sm [&_.tiptap]:text-xs" : size === "lg" ? "[&_.tiptap]:min-h-control-height-lg [&_.tiptap]:text-sm" : "[&_.tiptap]:min-h-control-height-md [&_.tiptap]:text-body",
    className,
  )} {...props} />;
}
