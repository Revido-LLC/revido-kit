# Kit consistency matrix

Inventory captured on `claude/kit-conversation-components` before the consistency changes (2026-11-16). `—` means the component has no such visual slot; `implicit` means an inner Button or field supplies it. Heights are balanced density; compact and comfortable alter the semantic control tokens. State order in the background column is **rest / hover / focus / disabled / invalid / read-only**. A transparent state retains the surface underneath.

| Input-like member / slot | Sizes | Variants | Height per size | Padding | Radius | Border token | Background tokens (rest / hover / focus / disabled / invalid / read-only) | Focus ring | Text size | Placeholder | Icon size | Clear / affordance |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Input | compact, md; numeric native size | one bordered look | 28, 32 | x 8/10 | control | input; hover border-strong; focus ring; invalid destructive | raised / raised / raised / raised / raised / raised | `ring-3 ring/35` on focus | xs/body | foreground-quaternary | — | — |
| TextField input | implicit md | one bordered look | 32 | x 10 | control | input; hover border-strong; focus ring; invalid destructive | raised / raised / raised / raised / raised / raised | `ring-3 ring/35` on focus | body | foreground-quaternary | — | — |
| TextField multiline | implicit md | one bordered look | min 80 | x 10, y 6 | control | input; state as Input | raised / raised / raised / raised / raised / raised | `ring-3 ring/35` on focus | body | foreground-quaternary | — | — |
| Textarea | no size | one bordered look | content/rows | x 10, y 6 | control | input; state as Input | raised / raised / raised / raised / raised / raised | `ring-3 ring/35` on focus | body | foreground-quaternary | — | — |
| Select trigger | compact, md | one bordered look | 28, 32 | x 8/10 | control | input; hover border-strong; focus ring; invalid destructive | raised / raised / raised / raised / raised / raised | `ring-3 ring/35` within | xs/body | foreground-tertiary | 16 | chevron unscaled |
| ComboBox frame | compact, md | one bordered look | 28, 32 | x 8/10 | control | input; state as Select | raised / raised / raised / raised / raised / raised | `ring-3 ring/35` within | xs/body | foreground-tertiary | 16 | clear button 20 |
| MultiComboBox frame | implicit md | one bordered look | min 32, wraps | x 10, y 4 | control | input; state as Select | raised / raised / raised / raised / raised / raised | `ring-3 ring/35` within | body | foreground-tertiary | 16 | tag remove / chevron unscaled |
| DatePicker / RangeCalendar trigger | compact, md; ghost fixed compact | outline, ghost | 28, 32; ghost 28 | x 8/10 | control | input, ghost transparent | raised or transparent / same / same / same / same / same | `ring-3 ring/35` within | xs/body | foreground-tertiary | 14/16 | calendar button 20; ghost trigger 28 |
| NumberField | compact, md | one bordered look | 28, 32 | x 8/10 | control | input; state as Select | raised / raised / raised / raised / raised / raised | `ring-3 ring/35` within | xs/body | foreground-tertiary | 16 | steppers 20 |
| SearchField | compact, md | one bordered look | 28, 32 | x 8/10 | control | input; state as Select | raised / raised / raised / raised / raised / raised | `ring-3 ring/35` within | xs/body | foreground-tertiary | 16 | clear 20 |
| ColorPicker swatch / hex input | Button icon (32); hex md | Button outline; hex bordered | 32; 32 | 0; x 10 | control | input | raised / hover / raised / raised / raised / raised | Button / Input ring | swatch —; hex body | hex quaternary | full swatch | swatch 32 |
| ModelPicker trigger | sm, md | Button ghost | 28, 32 | custom x 6/8 | pill (Button) | none | transparent / hover / transparent / transparent / — / — | Button ring | xs/sm | — | 12/14 | chevron 12/14 |
| PropertySelect trigger | xs, sm | Button ghost | 24, 28 | custom | pill/control override | none | transparent / hover / transparent / transparent / — / — | Button ring | xs | foreground-tertiary | 12/14 | chevron 12 |
| PropertyNumber | compact | NumberField with overrides | 28 | x 8; suffix inset 8 | control | transparent or input | transparent / hover / transparent / transparent / transparent / transparent | NumberField ring | xs | foreground-tertiary | 16 | suffix; no clear |
| PropertyLink | sm Button | ghost | 28 | x 8 | control override | none | transparent / hover / transparent / transparent / — / — | Button ring | xs | foreground-tertiary | — | popover trigger 28 |
| PropertyEditor | no size | inline | min 28 | x 8, y 6 | control | none | transparent / hover / transparent / transparent / — / transparent | editor-owned | xs | editor-owned | — | — |
| PropertyValue | no size | read-only | content | x 8, y 6 | control | none | transparent / hover / transparent / transparent / — / transparent | — | xs | — | 16 | — |
| PropertyField | layout row/stack | container only | child-owned | none | — | — | child-owned | child-owned | label xs | — | 16 label | child-owned |
| PropertyToggle | child-owned | child-owned | child-owned | child-owned | child-owned | child-owned | child-owned | child-owned | child-owned | — | child-owned | child-owned |
| InlineRichText | display text, not an editable control | link variant | line-height inherited | none | — | — | parent surface | link-owned | inherited | — | — | — |
| EditableTitle | default, compact | inline editor | content; title typography | none | — | — | transparent / transparent / transparent / transparent / — / transparent | editor-owned | 2xl/lg | foreground-tertiary | — | — |

## Drift observed before changes

- `fieldControlVariants` and `inputStyles` duplicate the control frame, with different placeholder colors and focus selectors.
- Field sizes use `compact/md`; Button uses `xs/sm/md/lg`, and the large Button height is fixed at 36px instead of a density token.
- Ghost property editors choose transparent backgrounds and custom heights individually. ModelPicker and ColorPicker use Button as their triggers, and InlineRichText is display-only.
- Table headers use `muted` and `text-xs`; some body cells choose a different surface.
- Badge, CountChip, Chip and Avatar have independent size scales; inspect and consolidate where their roles overlap.

## After-state (2026-11-17)

All ordinary input frames below consume `src/lib/control-styles.ts` directly or through `fieldControlVariants`. **D** means `background-control` for rest/hover/focus/disabled/invalid/read-only; **S** means `background-input-subtle` at rest and `background-control` on focus; **G** means transparent at rest, `background-hover` on hover, and transparent otherwise. The focused border is `ring`, the invalid border is `destructive`, and disabled opacity is 50% in every variant. Bare fields use `:focus-visible`; grouped fields use `:has(:focus-visible)` for the same 3px `ring/35` halo. `compact` and DatePicker `outline` are retained only as compatibility aliases. Balanced heights are **sm 28 / md 32 / lg 40px**; compact density is **24 / 28 / 32px** and comfortable density **32 / 36 / 36px**, as specified by the token proposal. Text and icon sizes are sm `text-xs`/14px, md `text-body`/16px, lg `text-sm`/20px. Affordances are 20/20/24px.

| Input-like member / slot | Sizes | Variants | Height per size | Padding | Radius | Border token | Background (rest / hover / focus / disabled / invalid / read-only) | Focus ring | Text size | Placeholder | Icon size | Clear / affordance |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Input | sm/md/lg (`compact` alias) | default/subtle/ghost | 28/32/40 | x 8/10/12 | control | input or subtle; transparent ghost | D, S or G by variant | shared | xs/body/sm | foreground-quaternary | — | — |
| TextField input | sm/md/lg | default/subtle/ghost | 28/32/40 | x 8/10/12 | control | shared | D/S/G | shared | xs/body/sm | foreground-quaternary | — | — |
| TextField multiline | sm/md/lg | default/subtle/ghost | min 80; grows | x 8/10/12, y 6 | control | shared | D/S/G | shared | xs/body/sm | foreground-quaternary | — | — |
| Textarea | sm/md/lg | default/subtle/ghost | content/rows; size sets base | x 8/10/12, y 6 | control | shared | D/S/G | shared | xs/body/sm | foreground-quaternary | — | — |
| Select trigger | sm/md/lg | default/subtle/ghost | 28/32/40 | x 8/10/12 | control | shared | D/S/G | shared | xs/body/sm | foreground-quaternary | 14/16/20 | chevron inherits icon size |
| ComboBox frame | sm/md/lg | default/subtle/ghost | 28/32/40 | x 8/10/12 | control | shared | D/S/G | shared | xs/body/sm | foreground-quaternary | 14/16/20 | option button 20/20/24 |
| MultiComboBox frame | sm/md/lg | default/subtle/ghost | min 28/32/40; wraps | x 8/10/12, y 4 | control | shared | D/S/G | shared | xs/body/sm | foreground-quaternary | 14/16/20 | remove/options 20/20/24 |
| DatePicker / DateRangePicker trigger | sm/md/lg | default/subtle/ghost (`outline` alias) | 28/32/40 | x 8/10/12 | control | shared | D/S/G | shared | xs/body/sm | foreground-quaternary | 14/16/20 | calendar 20/20/24 |
| NumberField | sm/md/lg | default/subtle/ghost | 28/32/40 | x 8/10/12 | control | shared | D/S/G | shared | xs/body/sm | foreground-quaternary | 14/16/20 | steppers 20/20/24 |
| SearchField | sm/md/lg | default/subtle/ghost | 28/32/40 | x 8/10/12 | control | shared | D/S/G | shared | xs/body/sm | foreground-quaternary | 14/16/20 | clear 20/20/24 |
| ColorPicker swatch / hex | sm/md/lg; hex md | default/subtle/ghost | 28/32/40; hex 32 | swatch 0; hex x 10 | control | shared | D/S/G; hex D | shared | hex body | foreground-quaternary | swatch fills trigger | 28/32/40 swatch |
| ModelPicker trigger | sm/md/lg | default/subtle/ghost | 28/32/40 | x 6 or 8; shared frame | control | shared | G/D/S | shared | xs/body/sm | — | 14/16/20 | chevron inherits icon size |
| PropertySelect trigger | sm/md/lg (`xs` alias) | default/subtle/ghost | 28/32/40 | shared; icon 0 | control | shared | D/S/G; icon G | shared | xs/body/sm | foreground-tertiary display text | 14/16/20 | chevron inherits icon size |
| PropertyNumber | sm via NumberField | default/ghost by placement | 28 | x 8 | control | shared | D or G | shared | xs | foreground-quaternary | 14 | suffix overlay |
| PropertyLink | sm via Button; editor sm | ghost; editor default | 28 | x 8 | control | transparent / input | G; editor D | shared | xs | foreground-quaternary | — | trigger 28 |
| PropertyEditor | inline, content height | ghost | editor content | x 8 | control | transparent | G | editor-owned, shared field halo when focused | xs | editor-owned | — | — |
| PropertyToggle | sm chip; Switch sm/md/lg labelled target | default chip | 28; 28/32/40 | x 8 | control/pill track | input chip | D chip; track state fill | shared | xs/body/sm | — | track thumb 12/14 | track within target |
| PropertyValue | read-only display | — | content | x 8, y 6 | control | — | transparent | — | xs | — | 16 | — |
| PropertyField | layout container | — | child-owned | — | — | — | child-owned | child-owned | label xs | — | label 16 | child-owned |
| InlineRichText | display text, not editor | link variant | inherited | — | — | — | parent surface | link-owned | inherited | — | — | — |
| EditableTitle | title typography, content height | inline ghost input | content | 0 | control while editing | transparent | G | shared | compact lg / default 2xl title | foreground-tertiary | — | — |

### Surface and other-family result

Page/content `background`; shell/sidebar `background-canvas`; cards `background-raised`; controls `background-control`; quiet controls `background-input-subtle`; popovers/menus/commands/tooltips `popover`; dialogs/sheets/record drawers/peek `background-dialog`; inset code/wells/table headers `background-sunken`; rows `background-hover` / `background-active` / `background-selected`; backdrop `overlay` / `overlay-heavy`. Badge and CountChip now share sm/md compact-label sizing. Avatar already has a coherent xs–xl identity-image scale (16/20/24/32/40px); it is not a label or control height. RecordChip remains a link/value chip with content-driven width and 20px line height. The CSS entrance and `Reveal` now cover server-rendered appearance; the only initial-hidden Kit motion is the interaction-mounted Sheet backdrop, marked with its exception comment.
