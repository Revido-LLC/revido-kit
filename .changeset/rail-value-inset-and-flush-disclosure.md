---
"@revido-llc/kit": minor
---

Rail values share one content inset, and Disclosure nests inside padded content.

- Every RecordDrawer rail value now starts its content at `--size-step-2` (8px) inside the value track: `PropertyValue`, `PropertySelect`, `PropertyLink`, `PropertyToggle`, a bare `Switch`, the `DatePicker` ghost trigger, a text `Button` placed in a `PropertyField`, and `StatGroup layout="rows"` values. Previously the value containers lined up while the content inside them started at +0, +8, +9 or +12px. `StatGroup` rows inset every value; only a direct text `Button` carries the inset itself. An `outline` Button keeps its 1px border, so its padding is the inset minus that border. Ghost select, link and date triggers in a rail no longer reserve a transparent start border, so padding alone places their content. The shared constants live in `src/lib/rail-value.ts`.
- `Disclosure` gains `inset?: "section" | "none"` (default `"section"`, today's behaviour). `"none"` removes the inline padding of the header and panel so a disclosure inside padded content or inside another disclosure no longer indents at every level.
- `Disclosure` gains `description?: ReactNode`: one quiet secondary line under the title, clamped to two lines, starting at the title text and visible while collapsed. It sits outside the trigger, which references it with `aria-describedby`, so the button's accessible name stays the title.
- The `Disclosure` chevron (and count) now align to the first line of a wrapped title instead of centring on the whole paragraph.

- `Disclosure` marks its title with `data-slot="disclosure-title"`, a stable hook for finding a section by name.
