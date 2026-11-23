---
"@revido-llc/kit": minor
---

Open the address country picker on focus, show country flags, and accept a host-provided `suggestedCountry` for an untouched address. Improve checkbox outlines, compact the calendar's month and year pickers, give ModelPicker more room, and keep `EditableTitle` aligned in both states with its `align` prop.

Add control-shaped buttons and the Revido assistant glyph. Match reference chips to the surrounding editor text and support optional read-only reference popovers through `ReferenceSource.renderPreview`.

Ship the actual component previews for DateRangePicker, FieldDescription, FieldError, and the editor parts. The Kit catalog, packaged preview, and generated documentation use the designated examples for those exports.

Ship runnable, type-checked recipes for the updated controls. A component part without a dedicated preview links to its parent composition. Use EditableTitle’s `commitMode="blur"` to commit a draft on Enter or blur and discard it on Escape. Apply a portable theme snapshot to a page and its overlays with `createKitThemeSnapshot` and `KitThemeScope`.

Use the Kit checkbox for task items in the editor and read-only documents.

Match default Kit icons to their Button and Link labels in every variant. Explicit semantic icon tones stay available.
