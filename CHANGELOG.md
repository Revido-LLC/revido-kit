# @revido-llc/kit

## 0.1.1

### Patch Changes

- Editor `templateHeadings` (create mode): description-template section headings are protected and show a guidance line, so required sections stay in place while the body is written. `RecordDrawer` `embedded` renders the record inline (inside another surface) instead of in its own peek, and renders nothing when closed. `DataTable` gains `onRowPress` (row press with modifier keys and the row element, for open-in-new-tab style callers), `isRowDisabled` for auxiliary rows such as totals, and `stickyBottomRowId` to pin a totals row while the table scrolls. Brings staging's description templates and ledger row actions onto the Kit.

## 0.1.0

First published release on GitHub Packages (`@revido-llc/kit`, restricted). Everything the ERP and client apps need: tokens and themes, React Aria components, record drawer and editor, the `/manifest`, `/agent` and `/compose` entries, and the `/design` hub data.

- Pattern consolidation for the ERP (PR 4): controlled `DataTable` (`renderGroupHeader`, `renderRowDetails`, `rowDataAttributes`, footer cells, stable namespaced keys), `CursorPagination`, four `Skeleton` presets, responsive `DatePicker`/`DateRangePicker` with `parseDateTime`, stored colors on `IconTile`/`Card`, pending and confirm-disabled states on `AlertDialog`, `FilterBar` `isDisabled`, `Dialog` `layer="lightbox"`, and accessible title tooltips in `PageBar`.
- `Dialog` scales in on the shared `dialog` spring (reduced motion: opacity only) and shares open/close state handling with `Sheet`.
- Published subpaths for agents and docs hubs: `./examples` (+ `./examples/record-drawer`), `./registry.json`, `./docs.json`, `./r.json`, generated Markdown docs and `llms.txt`, plus server-safe validator/adapter entries.
- `Button` is now a documented toggle: pass `aria-pressed` and the pressed state is styled (primary, secondary, outline, ghost) and announced. New "Toggle (pressed)" example; used by the ERP header Rev button.
- Command is ready to run the ERP's ⌘K palette: `CommandItem` closes the surrounding `CommandDialog` after `onSelect` (opt out with `closeOnSelect={false}`), the new `CommandLoading` covers async search, and `useShortcut("mod+k", …)` (exported with `matchesShortcut` / `parseShortcut` next to `KbdGroup`, same `mod` grammar) binds the global shortcut. Examples now show the real dialog + inline + own-filtering (`shouldFilter={false}`) usage.
- EditorComposer: Shift+Enter starts a new block (a new list item inside lists) instead of a soft line break, so Markdown block shortcuts keep working after it. WorkItemRow restores focus in the same commit as the rename field closes.
- AlertDialog `confirmMode="hold"` (+ `holdDurationMs`) and the new `HoldToConfirmButton`: the confirm action fires only after the button is pressed and held (mouse, touch, or Space/Enter) with a progress fill. `Button` gains `onPressStart` / `onPressEnd`.
- Add the optional `/compose` entry with versioned page specs, manifest-based validation, binding-aware KitRenderer, json-render/A2UI adapters, and composePage with an injected decision function. Composition makes no model calls or network requests and loads editor peers only when an editor node renders.
- Add Meter with semantic segments and hover, keyboard and touch breakdowns. Allow ProgressPill to reveal its value text in a tooltip.
- Add EmptyState, StatCard, EditableTitle, and DataTable (TanStack Table v9 + React Aria Table) for pattern consolidation.
- Add ListView/ListRow, Peek (resizable + cookie width + Enter expand), and a scoped shortcut registry for help discovery.
- Generate a shadcn-compatible private registry (`/design/r/<slug>.json`) from component examples for Kit 1.0 distribution.
- Render record activity chronologically after content with a compact composer, consistent internal visibility badges, flexible property rails, and copy-link feedback beside the record ID.
- Credential URL detection matches parameter names that end in a credential word (access_token, refresh_token, client_secret, X-Amz-Signature, X-Amz-Credential, apiKey) or are short credential words on a `_`/`-`/`.` boundary (sig, key, auth), so assignee, designer, author and sigil links stay editable while OAuth and signed-storage credentials are rejected.
- SegmentedControl and Tabs: the selected pill now slides to the newly chosen segment instead of snapping (measured per segment, so variable-width labels and icons work; instant under `prefers-reduced-motion`). The motion is one shared helper (`useSegmentIndicator` + `SegmentIndicator` in `tabs/segment-indicator.tsx`) alongside the shared `segmentStyles`; the two components keep separate APIs and semantics (tablist with panels vs. radiogroup view switch). Docs now say when to use which.
- Unify list options and selected values around OptionLeading and OptionItemContent. Replace per-item icon/dot/avatar APIs with semantic leading visuals; add status, priority and person presets with consistent glyphs and selection marks.
- Keep ghost date editing inside the calendar popover with a final-value commit callback, provide compact rail switches and equal single-line stat tiles with quiet units, and expose reliable pointer and keyboard press states for tracking controls.
- `ViewToolbar` gains a `display` slot: the Display control now sits right after the Filter button, on the left. **Breaking for callers that passed `DisplayOptions` in `actions`** — move it to `display`. `actions` is now only for optional trailing extras (Export, Refresh) and stays pinned to the right edge.
- Add WorkItemRow, WorkItemList and InlineAddRow for compact related-record collections with identifiers, keyboard navigation, inline rename, isolated quick controls and repeatable creation. PropertySelect supports presentation="icon" and size="xs" for small status, priority and assignee pickers without duplicate labels or reserved hidden-action space.
