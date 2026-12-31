# Component consistency rules

## Inputs and controls

`src/lib/control-styles.ts` owns the input-like visual contract. Use `size="sm" | "md" | "lg"` for a semantic height and `variant="default" | "subtle" | "ghost"` for the resting surface. `compact` and DatePicker `outline` are compatibility aliases; prefer `sm` and `default` in new code. The balanced heights are 28, 32 and 40px. Compact density is 24, 28 and 32px; comfortable density is 32, 36 and 36px. Icons are 14, 16 and 20px. Affordance buttons use 20, 20 and 24px. The same focus-visible ring, disabled opacity, invalid border, placeholder color and read-only treatment apply to bare and grouped fields. Textarea keeps its content height while using the same width, padding, states and type scale.

## Surface tiers

| Tier | Token | Components |
|---|---|---|
| Page/content | `background` | Page |
| App canvas/sidebar | `background-canvas` | App shell, sidebar |
| Raised | `background-raised` | Card, panels, notices and framed tables |
| Inset | `background-sunken` | Wells and code |
| Control | `background-control` | Inputs, select and picker triggers, number and date fields |
| Quiet control | `background-input-subtle` | `variant="subtle"` inside raised panels |
| Popover | `popover` | Popover, Menu, Command, Tooltip and option lists |
| Overlay | `background-dialog` | Dialog, Sheet, RecordDrawer and Peek |
| Row states | `background-hover`, `background-active`, `background-selected` | Menu items, option items, list and table rows |
| Backdrop | `overlay`, `overlay-heavy` | Modal backdrops |

Choose a tier through `src/lib/surface-styles.ts`; do not choose a neighboring fill in each component. Controls use `radius-control`, cards `radius-card`, overlays `radius-dialog`, buttons, segmented tabs and button toolbars `radius-button`, and badges, tags and chips `radius-badge`. A theme can change each one. `radius-pill` is only for parts that are round in every theme: avatars, counts, switches, sliders, calendar days and progress bars. Interactive controls use `focus-visible:ring-2 focus-visible:ring-ring` and disabled opacity 50%. The hover fill for interactive rows is `background-hover`.

## Motion

Server-rendered content must be visible without JavaScript. For an entrance, use `<Reveal as="section">…</Reveal>` or `animate-enter`; add `animate-enter-stagger` to a parent for a sequence. The CSS keyframes finish at full opacity, and reduced-motion users see content immediately. Never set initial opacity to zero with `motion` on content that is present at first paint. Interaction-mounted overlays may use it with a `// motion-exception: mounts after interaction` comment. Hover-revealed controls must also appear through `focus-visible` or `focus-within`.

## Tables and compact labels

DataTable, DataGrid and plain Table share `tableStyle`: 12px medium header and footer labels. The table stands in the frame of a Card (`tableFrame`); inside a Card it has no frame of its own. The header band uses `background-input-subtle`, group headings `background-sunken`, and body and footer rows `background-raised`; hover, press and selection use the shared row state tokens. `striped` still marks alternating rows for compatibility but no longer tints them. Every chip takes its look from `src/lib/chip-styles.ts`: labels (Badge, CountChip) share `labelSize` (`sm` 20px, `md` 24px, 12px text), things (Chip, TagField, MultiComboBox, files) share one ring, and controls (FilterBar, choices) share one selected fill. Avatar has a separate 16–40px identity scale because it represents an image, not a text label.

The source and slot guards live in `src/consistency-guard.test.ts`.

## RecordDrawer rail

`RecordDrawer` owns one rail label track (`--record-label-width`, backed by `size-step-28`), a 28px single-line row, a 14px compact trigger chevron, and the tertiary empty-value tone. `PropertyGrid`, `PropertyField`, direct `PropertySelect layout="field"`, and `StatGroup layout="rows"` consume the same track. `DatePicker`, `DateRangePicker`, and `Switch` consume the rail's compact size. Mark app-supplied empty date, credential, or inline controls with `PropertyField isEmpty`; use `PropertyValue isEmpty` for read-only placeholders. Kit-owned `PropertySelect`, `PropertyLink`, and the ghost date control set `data-empty` from their value.

The drawer columns own insets and section dividers. `RecordSection` inherits rail or main placement through wrapper components and fragments. Direct sections take the full column width; a section inside another section body is indented one step and has no own divider. The first top-level section has no divider, and each boundary touching a section has exactly one. Plain content gets the column inset. Do not add outer section padding or margins in an app.

### Motion audit

| Kit file | Hidden state | Resolution |
|---|---|---|
| `sheet/sheet.tsx` | JS opacity zero on the backdrop | Interaction-mounted overlay; marked `motion-exception`. |
| `chat/chat.tsx`, `message/message.tsx`, `message/message-group.tsx`, `record-drawer/record-header.tsx` | Hover-revealed actions | Also revealed on `focus-within`; keyboard and touch paths remain visible. |
| `editor/composer.tsx` | Hover-revealed resize handle | Also revealed on `focus-visible` and coarse pointers. |
| `date-picker/date-picker.tsx` | Hidden editing segments behind a visible formatted date | The visible date is server-rendered; segments become visible when focused. |
| `top-progress-bar/top-progress-bar.tsx` | Fade-out after completion | Only a progress indicator exits; no content is hidden initially. |
