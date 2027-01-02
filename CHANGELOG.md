# @revido/kit

## 0.46.0

### Minor Changes

- 50cc39d: **Breaking: wrong use of the Kit is an error.** What was a warning now stops the type check, the lint and the build.

  - **Types.** Fields, groups of choices, checkboxes, switches and icon buttons need a name. `value`, `isSelected`, `isOpen` and the like need their handler, or the `default…` prop. `errorMessage` needs `isInvalid`, `disabledReason` needs `disabled`, and `target` or `download` on a `Button` needs `href` and `reloadDocument`. Props that a component does not have are refused. The error says what to add. The exported `…Props` types are unchanged, so a component of your own that hands on its props still works.
  - **Lint.** The title of a drawer or a row no longer counts as the name of the buttons and fields inside it, so `no-misuse` finds more. `restyle`, `margins`, `cutOffButtons`, `ownParts` and `misuse` of `kitEslint` are `"error"` by default. Set one to `"warn"` to keep it as it was.
  - **Build.** `revido init` puts `revido check` in front of the `build` script, and `revido check` says so when the build does not run it.
  - **Exceptions.** An `eslint-disable` comment for a rule of the Kit needs its reason after `--`. Without it, `revido check` reports the comment.
  - **JSON pages.** `validateSpec` refuses an element that misses what it needs, with the code `incomplete`.

  To upgrade: run `npx @revido/kit upgrade` on a clean git tree, which makes the repairs that have one answer. Then fix what your type check reports. Fix the lint findings that are left, or accept today's with `npx @revido/kit check --save`; when your CI runs ESLint itself, `upgrade` prints the command that accepts them there.

  A `kit-baseline.json` from an earlier version takes in the new findings once, with the next `check --save`. The build needs ESLint and its plugins from now on, also in Docker.

  Some things that were right before need another form:

  - A `<label>` around a `Checkbox` or `Switch`: put the words inside it, `<Checkbox>Billable</Checkbox>`.
  - A field in a `<label>`, or in a labelled row of your own: give it a `label`, or the `id` or `aria-labelledby` that connects it with the words.
  - Hidden text in an icon button: use `aria-label`.
  - A spread with a prop that the part does not have, such as `value` on a `Select`: take it out first. It did nothing.
  - One of two components in a variable, `const Picker = long ? ComboBox : Select`: TypeScript cannot join them. Write both elements, `long ? <ComboBox … /> : <Select … />`.

### Patch Changes

- 50cc39d: `renderEmailText` puts each action of `emailActions` on a line of its own. Two links stood on one line, where a mail program could take them for one.
- 7c49888: `PageBar`: when the title and the controls stand in two rows, there is room above, between and below them. A bar of one row stays 44px high.

## 0.45.0

### Minor Changes

- `AuthLayout` takes `verticalAlign="top"`: the title and content start at the top instead of in the middle. With `className="min-h-dvh"` the `footer` stays at the bottom of the screen.
- Drawers can fill a phone from edge to edge. With `--drawer-flush: 1` a `Sheet` at the side, `Peek` and `RecordDrawer` have no gap, corners or border, and the room for a notch is inside. For phones only, after the Kit's styles: `@media (width < 40rem) { :root { --drawer-flush: 1 } }`. Without it they float as before.

### Patch Changes

- On touch screens the actions of a `PageHeader` answer over their full 44px; the row cut that off at 32px. The row is 44px high there.
- A `Calendar` of one month fills its place on a phone without a `w-full` of your own, as `RangeCalendar` does.
- On touch screens the label of a `RadioGroup` and `CheckboxGroup` stands further from the first option, in step with the room between the options.
- `SetupChecklist`: the text, chips and phone button of a step start under its title, not under its icon.
- `CollapsibleCard`: the arrow stands on the card's edge.
- `KanbanColumn` is less wide in a narrow board, as on a small phone, so the next lane shows; a `--kanban-column-width` of your own stays as it is.
- `Menu`: the arrow keys open and close a submenu again in tests where the DOM gives no reading direction.
- The docs for agents and the hints of `revido check` name `init --yes`.

## 0.44.0

### Minor Changes

- 3313917: `AlertDialog` and `useConfirm` take `finalFocusRef`, for when the element that opened the dialog is gone after it, such as a deleted row.
- 7b021c7: `AlertDialog` takes `onError`, which gets the error when `onConfirm` fails. The dialog stays open, so you can show a message and let people try again. Without it nothing changes: the dialog stays open and the error is an unhandled rejection.
- d837689: `AuthLayout` takes `layout="centered"`: one column in the middle at every width. The default is unchanged.
- 9f7e852: `ColorPicker` can show its area, hue slider, hex field and presets in the page itself with `inline`. On touch screens its presets and hue slider have 44px to press.
- 38edf03: `CommandDialog` takes `width` (`md`, `lg` or `xl`) and `preview`, a panel beside the list on wide screens. The default width is unchanged.
- b548154: When `onConfirm` of `useConfirm` fails, the dialog stays open, says "Couldn't complete the action. Try again." and focus stays in it. The error goes to the console and is no longer an unhandled rejection. If you show your own message or report the error, do that in the new `onError`, which takes the place of the message. An `AlertDialog` that stays open after its work keeps focus too.
- 101763c: `DataTable` takes `verticalAlign="top"` for rows with several lines. As a list on a phone it has no dot for a value that shows nothing, and keeps row actions beside the title or after the details, wherever their column stands. It knows that column by the last whole word of its id, such as `actions`, `rowMenu` or `row_actions`, so `transactions` or `shippingOptions` is a value like any other.
- ecc75ff: `EmptyState` takes `headingLevel` (3 by default) and `action`, your own action in place of the built-in button.
- 97273cf: High contrast modes that force colors (Windows) show switches, sliders, meters, charts, the chosen segment, tab, day or row, and dots and marks, which disappeared. New utilities for parts of your own that are only a background: `forced-mark`, `forced-on`, `forced-on-mark`, `forced-track`, `forced-chosen` and `forced-data`.
- f7e9d79: `Timeline` and `SidebarGroup` take `headingLevel`, to fit the headings around them. The defaults stay 4 and 2.
- 9a46dab: `Popover`, `Menu`, `Dialog` and `Sheet` have an `inline` option that draws them open in the page where you write them, for docs, previews and tests. They cover nothing and do not take the focus.
- 7b021c7: `Input` takes `hasTouchArea`, which makes it 44px high to press on touch screens, as in `TextField`. It looks the same. It is off by default, because it puts an element around the input.
- a1be0f6: `leading` of `ListRow` and `Chip` takes the same things: an element such as an `Avatar`, or a semantic visual such as `{ kind: "avatar", name }`. An avatar larger than an icon keeps its gap to the text.
- 7b021c7: `parseTime` and the type `Time` come from `@revido/kit`, for the value of a `TimeField`.
- e9ee8e9: `RadioCardGroup` takes `orientation="horizontal"`: the cards stand side by side, equally wide, and stack where there is no room for two.
- 7b021c7: Every field with a label takes `hideRequiredMark`, for a form where every field is required: it leaves out the `*`, and the field stays required. To mark the optional fields instead, give a `TextField` `labelAction="Optional"`. `FieldLabel` takes it as well, for a field you compose yourself.
- e6e2fa3: `ResizableHandle` takes `variant="grip"`: a large grip in the gap between the panels, without the line, with a 44px target for touch.
- eea3c22: `ReviewRow` has a `framed` option: the line, corners and shadow of a Card, for a row that stands on its own. Rows in a list stay as they are.
- a34f182: **`onChange` of a `SegmentedControl` now runs for each option that the arrow keys pass.** Where a choice starts slow work, such as loading data, set `keyboardActivation="manual"` for what it did before: the arrow keys only move the focus, and Space or Enter chooses.

  The arrow keys choose now because they do in any radio group. In a `Toolbar` they still move between its controls.

- 9b7359a: `Slider` takes a `valueFormat`, as `Meter` does, to write its value in any way, next to the label and for screen readers: `valueFormat={(value) => value + " px"}`. `Intl.NumberFormat` has no pixels, so `formatOptions` could not.
- 837a0f7: `Timeline` and `TimelineItem` take `hourCycle` (12 or 24). Without it, the language decides as before.
- 0513cb0: `KitViewportScope` lets an app shown in a part of a page take its layout from the width of that part. `AppFrame`, `Sidebar`, the page parts (`PageProvider`, `PageBar`, `PageHeader`, `PageContent`, `PageInset`, `PageEdge`), `ResponsivePanel`, `FilterButton` and `DisplayOptions` follow it, and a `Sheet` opens inside it. Without a scope nothing changes: they follow the window. `at-sm:`, `at-md:`, `at-lg:`, `below-sm:` and `below-md:` do the same for your own classes.
- d4bc7ae: **When you upgrade to 0.44.0**, these are the changes that an app or its tests may notice.

  Your code:

  - The arrow keys choose in a `SegmentedControl`, so `onChange` runs for each option passed on the way. Where a choice starts slow work, set `keyboardActivation="manual"`.
  - When `onConfirm` of `useConfirm` fails, the dialog stays open with a message and the error goes to the console. It is no longer an unhandled rejection, so an error reporter that listens for those no longer gets it: report it in `onError`.
  - The summary of a `CollapsibleCard` has its own `data-slot="collapsible-card-summary"` and is no longer inside `card-action`.
  - `KanbanEmptyState` with `onAction` also shows its message. Pass `message=""` to keep only the button.
  - `RangeCalendar` fills its place on a phone: a `w-full` of your own can go.
  - The input of a `TextField` and a `PhoneField` stands in an extra `<div data-slot="field-touch-area">`. CSS or a test that expects it directly inside the field needs that step.
  - A `DataTable` shown as a list knows its actions column by the last whole word of its id, such as `actions` or `row_actions`. A column like `transactions` is a value now, and so is `rowactions` in one word: name it `rowActions`.

  Your tests:

  - The month button of a `Calendar` is named "Choose month, October 2026", and the year button of its year view "Back to days, 2026".
  - `SidebarAccount` is named by both lines that it shows.
  - `PageBar` inside `<main>` no longer has the role `banner`: find it by `[data-slot=page-bar]`.
  - Empty header cells of a `DataTable` have the names "Actions" and "Selection", and its loading rows have a name.
  - A test that fakes `matchMedia` for the phone layout gets other questions: `(min-width: 48rem)` for `(min-width: 768px)`, `(width < 48rem)` for `(max-width: 767px)`, `(width < 40rem)` for `(max-width: 639px)` and `(width < 54rem)` for `(max-width: 863px)`.
  - `CommandEmpty` is not in the HTML that a server sends.
  - Classes on fields, cards, stacked table rows and press areas have other, shorter names. Snapshots of class names change.

  Your translations:

  - New messages: `Maximum {size} per file.`, `{file}: larger than {size}.`, `Actions`, `Selection`, `Drag`, `Drag {label}`, `Back to days, {year}` and `Couldn't complete the action. Try again.`

  What people see:

  - Touch screens have more room to press. Menu items, `CommandItem`, the header of a `DataTable` and the days of a one-month `Calendar` are taller there, and radios, the boxes of a `CheckboxGroup` and the − / + buttons of a `NumberField` stand further apart. Lists and forms can get longer on a phone. With a mouse this does not change.
  - `KanbanColumn` is opaque, and cards placed directly in it stand 8px apart. A gap or background of your own that made up for this can go.
  - A labelled `Switch` starts on the line of the fields above it, 4px earlier. The thumb of a switch that is off is white with a light brand color too.
  - A `Status` label without a `category` (the plain one, with a dot) is 20px high instead of 24px. `size="md"` gives the old height.
  - A `SidebarItem` count with `countTone="quiet"` stays plain text on the current row.
  - `StatCard` shows a long number smaller in a narrow card instead of on two lines. `PropertyGrid columns={2}` and a calendar with several months become one column where two do not fit.
  - A long plain title of a `RecordDrawer` takes more lines, and a `RecordDrawer` or `Peek` of size `sm`, `md` or `record` fills a phone.
  - In a narrow place the buttons of a `PageBar` take a row of their own.
  - The default info color is a little darker and the success tint a little lighter in light mode. The tints of your own status colors can change a little.
  - The marks of a `ConversationOutline` stand 24px apart instead of 14px.
  - `AvatarGroup` shows the whole initials, and the first breadcrumb lines up with the edge of the page.
  - In right-to-left pages `ComboChart` and horizontal bar charts are mirrored, and menus, dialogs and other layers follow the direction of the part of the page they open from.

### Patch Changes

- 9de02ab: `AvatarGroup` shows the whole initial of a covered avatar at the sizes `xs`, `sm` and `md`.
- fd8c88d: The text of the first breadcrumb lines up with the edge of the page; only its hover area sticks out.
- 9e846fd: A `Calendar` on a phone spreads its days over its full width. Two of its buttons have the year that they show in their name. The month button is "Choose month, October 2026", and the year button of the year view is "Back to days, 2026", before "Back to days". Tests that look for the old names need the year. The second name is a new message, `Back to days, {year}`: an app that translates the Kit adds it, or that button is in English.
- a7e216b: A button in `CardAction`, alone or beside a badge, is centered on the title of the card.
- ee4f8b7: Charts with upright bars, such as `ComboChart`, fade at the edge when there is more to scroll to. `scroll-fade-x` fades the correct edge in right-to-left pages.
- 9b6377b: `CollapsibleCard` and `SetupChecklist` keep the arrow on the title's line in a narrow card. The summary sits beside the title and moves below it only when there is no room. It now has its own `data-slot="collapsible-card-summary"` and is no longer inside `card-action`.
- 3cd2a55: `ComboChart` mirrors its lines in a right-to-left page, so every point stands on its own bar, and gives lines and points a wider edge in the page color, so they show on a bar of the same hue.
- cb3245b: The docs and your editor no longer call `selectedKey`, `defaultSelectedKey` and `onSelectionChange` of `ComboBox` deprecated. They are the props to use.
- d1c544a: The list of ComboBox, MultiComboBox and RecipientField stays open when focus scrolls the field into view. Before, the page or box around the field scrolled and the list closed as it opened. Scrolling yourself still closes it.
- b3512cf: `CommandEmpty` is no longer in the page a server sends: it said that nothing was found until the page became interactive.
- 39486dc: A `CommandItem` with a `description` has room above and below its two lines.
- 6e2faf6: Each component has sample code that is complete as it is: its page in the docs starts with a `Sample` where no example could be pasted without changes. Agents can now compose 75 more components, such as `Accordion`, `Steps`, `TimeField` and `SidebarAction`, because the manifest offers a valid tree for them.
- 315e476: Group headings of a `DataTable` start in line with the cells below them, also in a card, and are no longer almost black in the dark theme.
- 07c4158: Rows of a `DataTable` that is loading have a name for screen readers.
- 324e4c0: The docs of `DataTable` say how to name its rows by another column than the first: `narrowColumns={{ client: "title" }}`. It works at every width.
- d8b0e1f: `EditableTitle` without `align` follows the text alignment of its parent.
- 7b021c7: A `Sidebar` with many items draws in about half the time: one tooltip serves all icons of the rail. `SegmentedControl` and `KanbanBoard` no longer make the browser lay out the page for each of them when they start.
- 7b021c7: The examples of `FieldLabel` use the Kit's `Input`, and a React Aria `ColorField` for a field that the Kit has none for. They showed React Aria's `TextField`, which has the name of the Kit's and works in another way.
- 0d7358d: `FileDropZone` writes its limit as "Maximum 5 MB per file." instead of "Maximum 5000000 bytes per file." New messages to translate: `Maximum {size} per file.` and `{file}: larger than {size}.` A translation of the two earlier messages still shows until you add these.
- 30ce6cb: `npx @revido/kit init` adds the package to an app that does not list it, in the version that is running and with the app's own package manager. In an app that names none yet, that is the one that runs the command, as in `pnpm dlx`, `yarn dlx` or `bunx`. It shows the command and asks first. When that fails, or the folder has no package.json, it writes nothing and prints the command to run. It looks for installed packages no further up than the root of the repository. With Yarn, which does not add peer packages, it adds `lucide-react` and `motion` too. Without a terminal to ask in, as for an agent or in CI, it fails and asks for `--yes`; before, it did nothing and reported success.
- 9b5696e: `KanbanColumn` is opaque, so a colored page or a dragged card no longer shows through it.
- 1112b7d: `KanbanEmptyState` shows its message and its add button together. With `onAction`, the message was dropped. Pass `message=""` to keep only the button.
- 1a79efb: `KanbanBoard` shows its whole focus ring; the box around it cut it off.
- 646ac7a: `KanbanColumn` keeps cards placed directly in it 8px apart; they touched before. Cards in a wrapper of your own keep that wrapper's gap.
- d76094a: `Sidebar`, `PageBar`, `ResponsivePanel` and `DateRangePicker` change to their phone layout at the same width as the classes `sm:` and `md:`, also when the browser has a larger font. Before, they counted in pixels, so between the two widths a page could have half of each layout. With the usual 16px nothing changes. A test that fakes `matchMedia` for these widths now gets `(min-width: 48rem)` instead of `(min-width: 768px)`.
- 2257739: The drag handle of a `ListView` row has a name while reordering is disabled.
- a1be0f6: `ListView` documents `disallowEmptySelection`, which keeps the selected row selected when it is pressed again.
- 68bc686: Popover, Menu, ContextMenu, Select, ComboBox, MultiComboBox, DatePicker, Dialog, Sheet, Peek and Tooltip read in the direction of the part of the page they open from. Before, a layer opened from a right-to-left part of a left-to-right page was left to right, and it lined up with the wrong edge.
- f30e00e: A `Menu` inside a `Popover` no longer crashes the page: it becomes the list of that popover. `Menu` alone in `MenuTrigger` is still the simplest way.
- 08dbc33: `PageBar` is a banner only where a banner may stand, outside `<main>`; inside it no longer adds one. In a narrow place its buttons take a row of their own instead of being cut off. A test that finds the bar by the role `banner` inside `<main>` can use `[data-slot=page-bar]`.
- 7b021c7: A long `accessory` of a page no longer covers the buttons in `PageBar`: it is cut off before them.
- 2233c27: `PropertyGrid columns={2}` becomes one column where two do not fit, instead of two that overlap.
- 7b021c7: `RangeCalendar` and `Calendar` with several months put them below each other where the place is too narrow, such as on a phone; they were wider than the screen. On a phone `RangeCalendar` fills its place without `w-full`.
- 4905d04: A long plain `title` of a `RecordDrawer` goes on over more lines instead of being cut off.
- 2e38a3a: A `RecordDrawer` or `Peek` of size `sm`, `md` or `record` fills a phone. `sm` left a strip beside it that nobody could use.
- 4779428: The resize handle of `Peek` and `RecordDrawer` is part of the dialog, so screen readers reach it.
- 72d4e37: The docs of ImageViewer, FileDropZone and RecordChip point to related components that exist: AttachmentList, AttachmentChip and Editor.
- 480e86a: The `no-kit-restyle` message puts class names and suggested props in backticks.
- 09ef5c6: The fades of charts, `KanbanBoard`, page actions and the message composer also show in browsers without scroll timelines.
- d4bc7ae: A `SegmentedControl` whose options get narrower, as when its web font arrives, no longer keeps a fade at its edge as if there were more options to scroll to. One whose options get wider keeps the chosen one in sight.
- 533279d: A `SegmentedControl` wider than its place scrolls before scripts run too, so a server-rendered page on a small phone is no longer pushed wider. In right-to-left pages it brings the selected option into view, clear of the fade.
- 6cacbd1: The docs and your editor no longer call `selectedKey`, `defaultSelectedKey` and `onSelectionChange` of `Select` deprecated. They are the props to use.
- 01662b7: `revido-kit/no-misuse` no longer calls a `Select` or `ComboBox` a dead control when its `SelectItem`s are links (`href`), or when its options are not written out where the lint rule looks.
- c467801: The name of `SidebarAccount` for screen readers has both lines that it shows. Tests that look for the name alone need the second line too.
- c99cb3e: A `SidebarItem` count with `countTone="quiet"` stays plain text on the current row. Before, it turned into a solid chip in the brand color, which looked like something that needs attention.
- 715cc99: Small marks are at least 24px to press with a mouse: the parts of `StackedBarChart` and `GroupedBarChart`, the segments of a date or time field, the marks of `ConversationOutline` and the operator of a filter chip. The charts and date fields look the same. The marks of `ConversationOutline` stand 24px apart instead of 14px, and its list scrolls where they do not fit.
- 852df6a: Smaller downloads. `revidoFont` preloads only the upright font; the italic loads once a page shows italic text. `MessageCopyButton` and `MessageEditButton` no longer bring the rest of the chat code along. `Sheet`, `Peek` and `Calendar` import `motion/react-m`, so webpack leaves out the parts of Motion that the Kit does not use.
- d4bc7ae: Pages that a server sends are smaller again. The classes for the press area on touch screens, the states of a field, the header of a `Card` and the stacked rows of a `DataTable` have short names now instead of long selectors on every element. Nothing looks different.
- d550251: `StackedBarChart` no longer cuts off its last bar or a total in a narrow card, and a chart with `orientation="horizontal"` (also `BarChart` and `GroupedBarChart`) is mirrored as a whole in a right-to-left page.
- 08dbc33: `StatCard` keeps a number whole in a narrow card: it gets smaller instead of breaking in the middle.
- 4b9c703: A `StatusLabel`, and `Status` with `variant="label"`, stands on the baseline of the text beside it. For that, a `Status` label with a dot is now 20px high, the height of a line of text, instead of 24px; `size="md"` gives the old height. A badge or status label alone in `CardAction` is centered on the card's title.
- 0ea242d: Info and success text reads on its own tint over every surface (4.5:1): the default info color is a little darker and the success tint a little lighter in light mode. For the status colors of a theme, the tint is as strong as its text allows. A hovered `Notice` or `InlineStatus` with an action turns its text to the default color.
- 7b021c7: `ImageViewer` reads in the direction of the part of the page it opens from. In right-to-left text the left arrow key shows the next image, as the buttons do. The arrow keys and the chevron of a submenu follow the direction of the menu, not of the language.
- 65c5890: A `Switch` with a label starts on the line of the fields above it. Before, it started 4px further in. Its description lines up with its label in every size, and a `Switch` without a label has 44px to press on touch screens.
- 204b77c: The thumb of a `Switch` stays in its track in right-to-left text. With a light brand color, a switch that is off has the same white thumb as in any other theme; before, it was black.
- b9bbf11: `DataTable` names a header cell that shows nothing: "Actions" for the actions of a row, "Selection" for checkboxes of your own. The hidden header of a stacked table is no longer a scroll area the keyboard cannot reach. Translate the new messages `Actions` and `Selection`.
- 7dcbb1e: `TimeSlotPicker` leaves as much room between its label and the first part of the day as between the parts.
- 0413f78: Toasts keep their styles under a Content-Security-Policy without `unsafe-inline`. They take the nonce of `<meta property="csp-nonce">`, else that of the scripts of the page.
- ba44132: On touch screens a `Switch` with a label is 44px high to press, and so is each `Radio` of a `RadioGroup` with a label or description: its options stand further apart there. In a `RadioGroup` without either, the layout stays and each option reaches 4px above and below itself. A `Checkbox`, `Radio` or `RadioGroupItem` without a label reaches 6px around itself. In a selectable `DataGrid` the whole cell presses its checkbox. With a mouse nothing changes.
- 3e05860: On touch screens, text fields, comboboxes, the links of `Breadcrumbs` and the days of a one-month calendar are 44px high to press. Fields and links look the same; the days are drawn larger, where a phone has the room. Nothing changes with a mouse.

  For this the input of a `TextField` and of a `PhoneField` now stands in an extra `<div data-slot="field-touch-area">`, as wide as the field. CSS or a test that expects the input directly inside the field, such as `[data-slot=text-field] > input`, needs that step. `fieldInputClassName`, for a field you compose yourself, is the same as before.

- 0aadcc1: On touch screens a `MenuItem` is 44px high and a labelled `Checkbox` is 44px high to press. The boxes of a `CheckboxGroup` stand further apart there, so that their areas do not overlap.
- cdcd7d6: On touch screens `SegmentedControl`, `Tab`, `Select`, `ColorPicker`, the − / + buttons of `NumberField`, the clear button of `SearchField`, the sort buttons of `DataTable` and `CommandItem` are 44px high to press. They look as before, except that the − / + buttons stand further apart where the field has room, and a `CommandItem` and the header of a `DataTable` are 44px high. With a mouse nothing changes.
- The range and the selection count in the footer of a `Pagination` or `DataTable` keep their word order when English text stands in a right-to-left page.

## 0.43.1

### Patch Changes

- A page-wide list or field stays usable beside a `Peek` or `RecordDrawer`. Before, a `ListView` with its middle under the drawer could not be clicked at all when the page opened with the drawer already open, such as after a reload or from a shared link. The same goes for a control cut by the edge of the drawer.
- Tab goes from a list at the end of the page into an open `Peek` or `RecordDrawer`. Before, it stayed on the row.
- With a `Peek` or `RecordDrawer` open, Tab from an open `ComboBox` or `MultiComboBox` at the end of the page or the drawer takes the marked choice along, as it does everywhere else. Before, the choice was lost.
- An `AudioPlayer` no longer says that it loads while the sound is already going on, when the browser does not report the end of the wait.

## 0.43.0

### Minor Changes

- `revido check` and your editor now warn about Kit parts that cannot do their work, with the new lint rule `revido-kit/no-misuse`:

  - a field, a group of choices, an icon button or a dialog without a name for screen readers;
  - a `DataTable`, `DataGrid` or `ListView` without an empty state;
  - `value`, `isSelected`, `selectedKey`, `isOpen` or `isExpanded` without the handler that changes it;
  - a prop that does nothing where it stands, such as `errorMessage` without `isInvalid` or `target` without `reloadDocument`.

  It reports only what the code shows for sure. It is a warning, and no types changed: every app still builds. `misuse` in `kitEslint()` sets it to `"error"` or `"off"`. `revido check` lists these as "Parts that cannot work", and they do not fail a check with an older `kit-baseline.json` until you save it again.

- `revido upgrade` repairs what has one answer, besides the old import paths: a size on a Lucide icon becomes `Icon`, a class with an equal prop becomes that prop, an icon button gets the words of its tooltip as its name, and `w-[320px]` becomes `w-80`. It works on a clean git tree, `--dry-run` shows the changes first, and it counts what is left for you.

  Three repairs can be seen. An `Icon` has the line weight of the Kit, a little thinner than Lucide's own. Text in `text-primary` gets the text shade of that color, which is easier to read. A `Button` with `target="_blank"` or `download` really opens a new tab or downloads. An `errorMessage` without `isInvalid` is never repaired for you, because an invalid field also stops its form from being sent: your editor offers it.

## 0.42.0

### Minor Changes

- Two parts for apps with bookings, appointments or opening hours:

  - `TimeSlotPicker`: choose one free time of a day. It writes the times in the zone you give, splits a long day in morning, afternoon and evening, can show a line under a time ("2 places left"), and has its own loading and empty state. Put it beside a `Calendar`.
  - `WeeklyHoursEditor`: the hours of a normal week. Switch days on or off, add hours for a day with a break, and copy a day to others. It points out hours that overlap or end before they start; `weeklyHoursProblems(hours)` tells you the same before you save. `isReadOnly` shows the hours as text.

- `Calendar` and `RangeCalendar` take a `timeZone`: which day is "today" then follows the place that is booked, not the browser. Without it nothing changes.

### Patch Changes

- In languages written from right to left, `TimeField` and `DatePicker` show their parts in the right order. Before, 09:30 showed as "30:09" in Hebrew and Arabic. In all languages there is now a space before AM and PM.

## 0.41.0

### Minor Changes

- The small parts every app wrote again are now in the Kit:

  - `SectionHeading`: the heading above a part of a page, in three sizes, with a count, a line of text and actions.
  - `DateText`, and `formatDate()` for text outside a component: "30 Dec 2026", and "2 hours ago" within the last week, in the language of the app.
  - `defineStatuses()` and `Status`: the words and colors of a status in one place, shown the same everywhere, with ready choices for a `Select` or filter.
  - `useConfirm()`: `if (await confirm({ title: "Delete the task?", danger: true })) …`, instead of `window.confirm` or a dialog with its own open state.
  - `PersonName`: a picture and a name, "Unassigned" when there is nobody.

  A new lint rule, `revido-kit/no-own-part`, finds the places that still write these by hand, and icons from Lucide with their own size, and says what to use. It is a warning. `ownParts` in `kitEslint()` sets it to `"error"` or `"off"`, and `allowOwnParts` lets an app keep some of them. `revido check` shows them as "Parts written again", and the score of your app goes down with them.

  After an update of the Kit, findings of rules that are newer than your `kit-baseline.json` no longer fail `revido check`. It names them, and the next `revido check --save` takes them in; from then on new ones fail like all others.

### Patch Changes

- Dates read the same everywhere, as "30 Dec 2026": in `Timeline`, messages, the activity of a record, the date column of `DataGrid`, and a `DatePicker` with `displayFormat="day-month"`, as `variant="ghost"` has. Some wrote "Dec 30" or "30 Dec, 2026" before. If a test of your app expects the old text, change it there.

  "Ago" is counted the same everywhere too: the activity of a record says "12 seconds ago" and "3 weeks ago" where it said "this minute" and "21 days ago". Something from Monday evening is "2 days ago" on Wednesday, not "yesterday", and nothing is "60 minutes ago" any more.

## 0.40.0

### Minor Changes

- `revido check` shows how far an app uses the Kit: a score from 0 to 100, the findings per kind (plain elements, restyled components, colors, spacing, sizes, conflicts) and each place with its file, line and fix. It runs the Kit's lint rules through the app's own ESLint. `revido check --save` accepts what is there today in `kit-baseline.json`; from then on only new findings fail, and the baseline can only get smaller. Run it in CI, and let coding agents run it before they finish.

  `revido init` now sets up a whole app: besides the stylesheet it adds the lint rules to your ESLint config, the provider around your app and a `kit:check` script. It shows every change first, leaves what is there alone, and says what to do by hand when a file is too unusual to change. Run it again in an app that already uses the Kit to add what is missing.

### Patch Changes

- A `DataTable` as a list on a phone works with the cells apps really have. A block in a cell, such as a row of badges, stays on one line with its label and the dot after it. The name of a column also shows when its `header` is a component, as it does in the sort menu. Row actions stand beside the title when their column has a name, and an icon or expand button in a display column before the title stays before it instead of becoming the title; the row is then named after the title for screen readers too. `narrowColumns` takes `"title"` to choose another title. If you set `narrowLayout="scroll"` because of this, you can remove it.

## 0.39.1

### Patch Changes

- The buttons of a toast, such as Undo, work while a `Peek` or `RecordDrawer` fills the screen, as on a phone. The toast stood above the drawer, but a tap on it went to the drawer. Wherever your app mounts its `Toaster`, only the toasts stay usable; the controls of the page are out of reach as before.

## 0.39.0

### Minor Changes

- A new default look: one family of corners, lines and shadows for everything, so cards, messages, tables, menus and dialogs read as one kit.

  What you will see without changing anything: buttons have 8px corners instead of a full pill, fields 8px, cards 12px and dialogs 16px. Badges stay round and are lighter, with a fine ring. Status tints are softer. Outlined buttons and fields have a fine lower edge, and a primary button a lit top edge. Dialogs are white like cards; they followed `surface.page` before. `DialogClose` is an outlined button, file tiles have the corners of a card, and `IconTile variant="outline"` has no colored border.

  Corners and depth are theme values. The new `shadow.control` sets the depth of fields and outlined buttons, per mode if you like. For the corners and depth of 0.38: `createTheme({ name: "acme", radius: { button: 9999, control: 6, card: 8, dialog: 10 }, shadow: { button: 0, control: 0 } })`. The other changes above are part of the components. An app that keeps theme snapshots keeps the corners, colors and depth of the old ones.

- One set of insets and gaps, so check places where you added your own:

  - The content of a `TabPanel` has 16px between its blocks.
  - `CardHeader`, `CardContent`, `CardFooter` and `Card padding="lg"` have 16px at the sides on a phone, and 24px from `md` up.
  - A `Disclosure` or `RecordSection` inside a padded `Card`, `CardContent`, `DialogBody`, `PageContent` or `PageInset` adds no side padding of its own.
  - A `PageContent` inside another one adds no padding and does not scroll.
  - Rows of a plain `Table` are 48px high.
  - The action of a `Notice` and the second button of `RecordDecisionBar` and `RecordFooter` are outlined by default.

- Two new checks in `kitEslint()`. `revido-kit/no-kit-restyle` also reports centering the header, title or description of a dialog or sheet, so all of them start at the same edge. `revido-kit/no-cut-off-button` reports a `Button` with several lines, which would be cut off: use the new `height="content"`, which lets a button grow with what it holds. It is a warning; set `cutOffButtons` to `"error"` or `"off"` to change that.

- `Callout`, strong `Notice` and `Checklist` are cards with an icon tile in their tone, no longer a filled box. In a narrow place a callout reads title, text, then its buttons.

  `CardHeader` puts two or more actions below the text in a narrow card. `CardTitle` and `DialogTitle` give a badge or an icon beside the text its own space, so a `mr-*` or `gap-*` class is no longer needed. New `ListRows` holds `ListRowButton`s with even space around and between them. The `ring` look of `IconTile` stays inside the size of the tile.

  An empty `PropertySelect` with `allowNone` shows the icon of its property.

- `RecordDrawer` has a layout for phones, also in a narrow column: the way up instead of a cut trail, the whole name with its ID and tags, properties as chips with their own icon, and the buttons of a `RecordDecisionBar` at the bottom under the thumb. The title moves into the toolbar when it scrolls away, and the next record starts at its top.

  `RecordFooter` keeps its buttons side by side on a phone and wraps only when they do not fit, as `DialogFooter` does. It owns its padding: remove padding you added around it. A `footer` of your own in `RecordDrawer` now gets the side padding of the record, so remove yours.

  Everything in a record starts at one edge, however your app wraps its sections. In a header with room for a few names only, `Breadcrumbs` moves the rest into its menu; long names end in an ellipsis.

- `DataTable` works on a phone. Narrower than 32rem, a table of three or more columns becomes a list: the first column is the title, the other values follow under it, and one bar above sorts and selects. A tap anywhere on a row opens the link in its title. `narrowColumns` says where a value goes: `end` beside the title, `labelled` with the name of its column, or `hidden`. `narrowLayout="scroll"` keeps the columns; that is the default with `stickyFirstColumn`.

  Tables have a new look: a header band, pages inside the frame, and rows of 48px with room for two lines. `density="compact"` gives 36px rows. A table directly in a `Card` takes the frame and the edges of that card, so leave out your own border and padding. New `TableTitle` puts a detail under the title of a row.

  `Table` fills the width of its parent, so `className="w-full"` is no longer needed.

### Patch Changes

- `DataTable` sorts text as people read it, in the language of the app. It sorted by letter code, so `Zebra` came before `apple` and `Task 10` before `Task 2`. Ascending, empty values come last, `null` as well as `undefined`. A `sortFn` of your own on a column still wins.

- An opened `Sidebar` rail stays open after Escape closes the menu of a row, also on a busy page. It could fold away before the focus was back on the row.

## 0.38.0

### Minor Changes

- 02266d0: New `AudioPlayer`: one recording in the familiar form of a voice message, with play and pause, a waveform to press or drag, the time, speed and a quiet download. It loads nothing before the first press, pauses every other player on the page, takes the colors of a received or sent bubble and fits from about 200px wide. `readAudioWave(blob)` measures a recording's real waveform and length; without one the track is even.

  A chat attachment of kind `audio` with a `src` plays in it, with `children` (such as a transcript) below; without a `src`, `children` stay your own player as before. `FilePreview` shows it for audio files instead of the browser's own controls.

- ab2143c: `AgentBridge`, `KitRenderer` and the compose adapters no longer bring the whole component manifest into your app: they default to small generated ones with only what they read. If you pass the Kit's own `manifest` to `AgentBridge` or `KitRenderer`, remove that prop: it still works, but then your app ships both. For components or actions of your own, use `extendManifest(runtimeManifest, [...])` with the new `runtimeManifest` from `@revido/kit/compose`, or `agentManifest` from `@revido/kit/agent`; `extendManifest` now takes any of the three.

  `useAgentTarget` also takes the declaration from `defineAgentActions` instead of a component name. Action names and handler arguments are then type-checked, so a misspelt action no longer waits until run time. Existing calls keep working.

- 179eb42: New ESLint rule `revido-kit/no-margin`: margins and `space-x/y-*` as spacing are reported on every element, in classes and inline styles. Space with the parent's `gap-*`, then padding. An exception needs a `spacing-exception: <reason>` comment on the same line or the line above. It is part of `kitEslint()` as a warning; set `margins: "error"` or `"off"` to change that. If you lint with `--max-warnings 0`, existing margins now need a fix, a reason or `margins: "off"`.

  Kit follows the rule everywhere itself, including its emails.

- 5b0d15a: Record surfaces work for any app. `RecordProvider` takes `recordTypes`, the label, context label and icon of your own types such as `invoice` or `patient`, and every row, card, chip, preview and panel inside reads them; an entry for a type the Kit knows replaces its name and icon. `RecordType` now accepts any text and still suggests the known names, which are `KnownRecordType`: a `Record<RecordType, …>` or a `switch` that has to cover every name uses `KnownRecordType` instead. `actions` adds your own actions to the open record, and `onOpenRelated` is the general name of `onOpenWorkspaceIssue`. The props you use now keep working.

  In a `RecordList`, the arrow keys and "Show more" now also reach records without a page link.

- 179eb42: `Select`: a press outside an open list only closes it, as `Menu` does. Before, the same press also activated what was under the pointer. While the list is open, as with a `Menu`, the page does not scroll, focus stays in the list and the rest of the page is hidden from assistive technology. Tests can notice: something behind an open list needs `hidden: true`, and the list's popover has the role `dialog`.

  `Select`, `Menu` and `Popover`: opened again while the last one still fades out, they have focus, so the arrow keys and Escape work.

## 0.37.3

### Patch Changes

- 5d47f7b: `fromMarkdown` reads very long lines about ten times faster: a line of 100,000 characters full of email addresses takes 0.3 seconds instead of 3.

  `PageBar` sets `data-has-actions` from what is really in the bar. An empty action no longer counts, and actions an app portals into `[data-slot=page-bar-actions]` now do.

  A hint or an error above a `PropertySelect` uses the full width of the property row.

  `KitThemeScope` and portals set only the theme's font family and font features. Font smoothing and optical sizing stay the page's choice. The scope's font needs the Kit's stylesheet on the page.

  The colors `createKitThemeSnapshot` returns are the same as those in the stylesheet, also where a color is outside sRGB.

- 5d47f7b: Adding or removing a part above others is much cheaper, such as a new row at the top of a list or a notice above the page. One Kit style made Chrome style everything after it again, with all its contents: about 600 elements in a test page, now 2.

- 5d47f7b: The soft tints of a status follow the theme's own color. With a teal `success` or a magenta `error`, badges, callouts and soft danger buttons still had the Kit's green and red behind the text. Now their hue turns with the color you chose, and a gray status has a gray tint. The Kit's own look does not change.

## 0.37.2

### Patch Changes

- cfca2ad: Large pages respond faster. Some Kit styles made the browser style every element on the page again after each small change, such as a menu that opens or a row that is added. Those styles now only touch the few elements they are about: in an inbox with 200 conversations, about 270 instead of 7,700.

  `PageBar` carries `data-has-actions` while its page has actions, so controls in the bar can compact themselves with an `md:group-data-has-actions/page-bar:` class. The docs suggested a `group-has-[…]` class for this, which has the same cost: replace it if your app uses it.

- fbdb82c: `PageBar` has `titleSize="medium"`: a 16px title and trail, between the compact bar and `large`. `Breadcrumbs` has the same `size="medium"`.
- fbdb82c: `Textarea` makes room for the `rows` you give it: `rows={5}` starts at five lines and grows with its text. Until now browsers that size a field by its content ignored it and showed one line. This is a minimum height, so it wins over a smaller `h-*` or `max-h-*` class; add `min-h-0` where you want that. Without `rows` nothing changes.
- fbdb82c: `KitThemeScope` uses its theme's own font, also in menus and dialogs opened from it. It showed the font of the page around it. The scope does not load the font's files. If your app sets a font on the page without the theme, put that font in the scope's theme too (`createTheme({ font: { sans: … } })`).

## 0.37.1

### Patch Changes

- 54f36b3: Closing a `Sheet`, `Dialog`, `AlertDialog` or `Peek` that was opened from a menu item, a popover or the command palette puts focus back on the button behind it. Since 0.37.0 focus was often lost when the sheet closed within about half a second, so keyboard and screen-reader users started again at the top of the page. A side panel (`modal={false}`) and `Peek` never found that button. `finalFocusRef` still comes first.
- 54f36b3: A required field no longer has a red border before anyone has used it. It turns red after a mistake or a submit. Any field in an error now also stays red with the pointer on it. `isInvalid`, `aria-invalid` and errors from a form work as before.

## 0.37.0

### Minor Changes

- 3c07168: `AppFrame` lays out an app: the sidebar beside the page. The theme's `frame: { inset, radius }` decides how it looks. The default is edge to edge; `inset: 8` makes the page one raised sheet with its own corners, a soft ring and a shadow. Below `md` the page always fills the screen.

  `sidebar.current: "raised"` lifts the current sidebar item off the background and gives its icon the brand color. It also takes one value per mode. `SidebarItem` has a `countTone`: `quiet` shows a plain total as text that becomes a solid chip on the current row. `count` alone still means "needs attention". `CountChip` has the matching `quiet` tone.

  A `SidebarItem` can be the button of a `PopoverTrigger` or `MenuTrigger`, such as a notifications row. The mobile sheet and a peeking sidebar then stay open. Escape now also closes a peeking sidebar while one of its rows has focus.

  `Avatar` has a `badge` with a `badgeLabel`: a small mark at the bottom end corner, in a gap that is cut out of the picture, so it fits any background. `color` gives initials a soft color: `auto` picks one that is always the same for a name, and the theme's `avatar.color` sets it for the whole app. The new `2xl` size is 64px, for a details panel.

  `shadow.button` gives primary buttons a light top edge and a small brand shadow. It is 0, flat, by default. A theme part that is not an object, such as `frame: 8`, is now refused with a clear error.

- 556d7c1: `Avatar` shows a person or company icon for a name without letters, such as a phone number, and for no name. Its picture loads when it comes near the screen; `loading="eager"` on `AvatarImage` loads it at once. `isDecorative` keeps it silent beside a visible name.

  Headings, paragraphs and lists inside Kit components no longer take a margin from the browser or from an app's own base styles, so they also keep their place in an app without Tailwind's Preflight.

- 7b3ce9c: Chat bubbles have a new look that fits every messaging channel. Sent messages have the full brand color with white or dark text, whichever reads better; received ones are soft gray on the page. Corners are 20px, tight where the messages of a run meet. Text is 15px, messages stay in a centred column, and the avatar of a group stands beside its last message. Photos reach almost to the edge of the bubble, and without a caption they carry the time.

  In the theme, `chat.outgoing` takes `"brand-solid"`, the new default; `"brand"` gives the soft tint. `chat.surface` is now the page, `chat.incoming` follows the surface, `chat.border` is `0` and `chat.radius` is `20` and no longer follows the dialog corner. Bubbles you place on a background of your own need one that received bubbles show on: `bg-chat`, or the page. To keep the earlier colors: `chat: { surface: "canvas", outgoing: "brand", border: 1, radius: 10 }`.

  `ChatBubble` has a `draft` status for a prepared message that was not sent, with `draftLabel`, `onOpen` and `openLabel`; `footer` holds its actions, below the bubble. `MessagePreview` shows the same bubble: its actions moved below it, and it says "Not sent" when it has no `heading`. `time` is optional on `ChatBubble`, for drafts. A failed message says so below the bubble, also without `onRetry`.

  New messages to translate: "Not sent" and "{sender}: {text}, {status}".

- a96dafe: Chips in three families that look different at a glance: labels say what kind or state something is, things are people, tags and files, and controls are filters and choices. All of them now share one set of styles.

  New `Chip`: a person, tag or picked value with `leading` (an Avatar, picture or icon), `onRemove`, `onPress`, `isSelected`, `isInvalid` and `isDisabled`.

  `Badge` has an `icon` prop, a `plain` variant (dot and text without a ring, for dense lists) and eight category tones instead of four. `createTheme({ colors: { categories: [...] } })` sets your own colors, up to eight; the Kit makes a readable dot, text and tint from each, in both modes.

  What looks different without a change in your code:

  - `Badge` with a category tone shows a colored dot, a ring and neutral text. `variant="soft"` keeps the former tint. `badgeVariants()` draws no dot, so it still returns the tint.
  - The `dot` variant has a surface fill and primary text, and a small Badge or CountChip has 12px text instead of 11px. Long text ends in an ellipsis; beside a dot or `icon` the text is in its own element inside the Badge.
  - `KanbanCardTag` with a category tone uses the dot look.
  - `TagField`, `MultiComboBox` and `RecordChip` show their values with a ring instead of a gray or colored fill, at 28px in a field. A `tone` in `MultiComboBox` is a dot. Remove buttons react within 24px, and 44px on touch.
  - `AttachmentChip` and `AttachmentCard` have a 36px tile in the color of the file kind and larger corners, 1.5 times `radius.card`. A failed upload shows its reason.
  - An active filter in `FilterBar` has the brand fill and the corners of a button (`radius.button`), like the Filter button beside it.

- 240a54e: `EmailMessage` and `EmailThread` show received, sent and prepared email the way an inbox does, instead of in a chat bubble: sender with address, a "to me, cc Tom" line that opens all recipients, the body, quoted text behind a "…" button, files and actions. A thread has one subject, opens the newest and unread emails, folds older ones and can close to one row in a list. `avatarShape="company"` gives a sender that is a company a square picture. Received email cannot hide who sent it: the details always open to the real address, and a name with an "@" gives way to it. The docs have a recipe for cleaning HTML from outside. To send email, keep using `renderEmail`.

  `DescriptionList` has `layout="inline"`: terms in one column, values aligned in the next.

- ae7db58: Parts for an inbox. `ConversationRow` is a row for conversations, tickets and emails in a `ListView`: avatar, title, time, preview, labels, a prepared reply with an amount, an owner, and actions that appear on hover and keyboard focus and are always visible on touch. `Skeleton variant="conversations"` has the same measurements.

  `ThreadHeader` is the top of a conversation or record pane: avatar, title, one quiet line, labels, actions and an optional back button.

  `EditorComposer` has a `header` above the text, `sendAction.showLabel` for a send button with text, and a finer `elevation="raised"`: a soft ring, a wide shadow, rounder corners and reading-size text. `DraftStatus status="ready"` says that a reply is ready and not sent yet.

  `ComposerSurface` is the same sheet without an editor: a prepared reply with Edit and Send. It is in the main entry and does not load the editor. With `elevation="raised"` nothing moves when an `EditorComposer` takes its place.

  `ConversationRow` has a `notice` line for what must stay in view with its button, such as "Sending" with Undo or "Price needed".

  `EditorComposer` and `ComposerSurface` take a CSS length for `maxHeight`, such as `"36dvh"`. By default the text now takes at most 40% of the window's height, so a long reply leaves the conversation in view.

  A composer `header` that is taller than its maximum fades out where it scrolls. The new `scroll-fade-y` utility does the same for any region that scrolls up and down.

  `Conversation width="wide"` centres messages and composer in a 784px column. New `text-reading` size (15px on a 24px line) for text people read: messages, emails and replies.

- c9ee729: Motion and touch. A bottom sheet follows the finger from its grabber: the backdrop fades with it, a flick closes it, and it can be caught again while it moves. Before, it stayed still and closed only after a slow swipe of 72px.

  `CommandDialog` opens and closes at once, without fade or zoom. Popovers, menus, selects, date pickers and tooltips grow from their trigger instead of from their own center. Fields, rows, chips, cards and links no longer keep the hover look after a tap on a touch screen.

  Popovers, menus, dialogs and images turn around from where they are when they are closed while still opening, instead of flashing to full first. Dialogs now fade out as well. A layer that is closed the moment it opens no longer stays behind, invisible and in the way of every tap. Layers that are closing let clicks through: the page answers the first click after closing a sheet.

  A sheet without a backdrop gives focus back to the button that opened it. Sheets and dialogs that are opened again while they close take focus back.

  `Disclosure`, `Accordion` and `CollapsibleCard` open and close at the same smooth height and can be turned around halfway. `CollapsibleCard` still removes its content once it is closed, now after the movement. The `className` of `AccordionContent` goes on the padded content inside the moving panel.

  Holding an arrow key no longer makes a calendar flicker, and tabs follow the keyboard without a delay. `BulkActionBar` turns around when a selection changes while it moves. `TopProgressBar` starts again from the left on a new load instead of running backwards. A pinned `Reveal` no longer moves from its place after its entrance, and in a staggered entrance the items after the eighth no longer come first. With reduced motion, the ring around a highlighted chat message stands still and then goes away.

  The lowest supported `motion` is now 14.14.0. From 14.2 the browser moves sheets and side panels by itself, so they stay smooth on a busy page, and 14.14.0 has the fixes that followed. Version 15 still works.

  A `Dialog` or `Sheet` that is closing takes no more keys, so a quick second Enter does not save or delete twice. `finalFocusRef` leaves the focus alone when someone already went on into a field. A bottom sheet that closes while its grabber is held can be dragged again the next time. The panels of `Accordion`, `Disclosure` and `CollapsibleCard` clip only while they move.

- 3188e0d: Better on phones, and with very long or missing content. On a desktop nothing changes when the content fits.

  Typing:

  - Every field has 16px text on touch screens, so an iPhone no longer zooms in when you tap it. This also covers the editor, the composer, tag fields, dates, codes and names you edit in place.
  - Fields ask for a fitting keyboard. `type="email"`, `"url"` and `"tel"` bring theirs, without capitals or autocorrect in addresses. Search fields, tag fields, `CommandInput`, `ComboBox`, `EditableTitle` and `InlineAddRow` name the Enter key after what it does. Your own `inputMode`, `enterKeyHint` and `autoCapitalize` win; `TextField` and `SearchField` now accept `autoCapitalize`.

  Layers:

  - `Sheet`, `Dialog`, `Peek`, `ResponsivePanel`, `ImageViewer`, `RecordDrawer`, `BulkActionBar`, toasts and the chat composer keep clear of the notch and the home bar on a page with `viewport-fit=cover`. `Sheet` and `Dialog` also stay above the on-screen keyboard. A bottom sheet is at most `95dvh` high by default.
  - A scroll that reaches the end of a dialog, sheet or panel no longer moves the page behind it.

  Touch:

  - Toast buttons, table headers and small buttons in fields have 44px to press in height. In a `DataTable` the whole cell ticks its checkbox. The dots of `StepDots` stand further apart on touch, so a tap reaches the right one.
  - Two quick taps on a button are two presses instead of a zoom, and a long press does not select its text.

  Content:

  - An email address, link or long compound breaks inside its box instead of running out of it, in every component: `body` has `overflow-wrap: break-word`.
  - A name keeps its room in `ConversationRow`, `ThreadHeader`, `EmailMessage` and `EmailThread`. Long labels and dates end in an ellipsis or go to the next line, and so do the actions of a `ThreadHeader` on a small phone.
  - Long labels no longer push other parts out of `FilterBar` chips, `SidebarItem`, `SidebarSection`, `SidebarGroup`, `StatCard`, `ListRowGroup`, `DataTable` headers and records in an editor. The buttons under a `ComposerSurface` and `EditorComposer` take two rows when one is too short.
  - `Avatar` takes whole characters for initials, so an emoji is no longer cut in half.
  - Hidden text for screen readers in a wide `DataTable` or `DataGrid` no longer makes the page scroll sideways.
  - The boxes of a long `OneTimeCodeField` get narrower on a small phone instead of leaving the screen.
  - A long word in the label of a field, `Checkbox`, `Switch` or `RadioGroupItem` breaks instead of leaving a small screen.
  - With `revidoFont`, text on Android and Linux has the width of Inter before Inter arrives, so fewer lines break again. It needs `@revido/kit/css` or `css/base.css`.
  - `PageBar` puts its controls closer together and to the edge on phones, so more of the title fits.
  - A bottom `Sheet` and a `Dialog` keep clear of the notch of a phone on its side.
  - A compact `EditorComposer` keeps its `header`, and what was typed in it, while it is closed.
  - A sidebar that peeked over the page closes after the menu of one of its rows.

- e732888: `RecipientFields` takes the To, Cc and Bcc of a message, `RecipientField` one line of people. People show as chips with their name; typing filters your own list (`suggestions`) or a search (`onSearch`), and any other address can be typed or pasted, also as `Name <a@b.c>` or a whole list.

  No address gets lost: a wrong one stays as an error chip that can be edited, a double one is named with the line that has it, and what does not fit `maxRecipients` stays in the input. Chips can be edited, copied, moved to another line and removed with the keyboard, a mouse or a finger. `variant="plain"` gives rows without a frame for the header of a composer, and `isCollapsible` folds them to one line such as "Mark, Lisa and 3 more" that still counts Bcc and keeps Cc and Bcc one press away.

  `parseRecipients`, `formatRecipient` and `isEmailAddress` do the same work outside the field.

  `TagField` now also splits on a comma from the on-screen keyboard of a phone, pastes at the cursor, and keeps your text when you switch to another window.

  `parseRecipients` also reads the list Outlook copies (`Visser, Mark <mark@example.com>; …`, divided by semicolons or new lines), copied `mailto:` links, also with several addresses, and wide commas, and takes invisible characters out of an address. `isEmailAddress` refuses those characters.

- e3c4cc4: Set the look in the theme. `createTheme` now takes independent values for corners (`radius.button`, `radius.badge`), shadows (`shadow.card`, `shadow.hover`), lines (`border.subtle`, `.default`, `.strong`, `.input`) and page shade (`surface.page`, `surface.canvas`). Page and shell shades also take `{ light, dark }`: dark mode has steps of its own, `925` or `950` for the page and `925` to `1000` for the shell. `radius.composer` sets the corners of a raised composer on their own. Every component follows them, and the defaults are the current Revido look. New `rounded-button` and `rounded-badge` utilities follow the same values.

  `shape="button"` gives a field the corners of the theme's buttons, so a toolbar of fields and buttons always matches. `Button` and `ButtonGroup` use the same name for their default.

  `Button` has a `primary-outline` variant for a main action repeated on every row beside one filled primary. `SidebarItem` accepts `aria-current="true"` for rows that switch a view on the same page.

  `MultiComboBox` keeps its arrow at the end of the field when the chips wrap onto more lines, and a placeholder that does not fit ends in "…".

  The track of `Tabs` and `SegmentedControl` has a thin line in dark mode, where it was hard to see.

  Cards keep their focus and selection rings in dark mode: the flat dark `--shadow-card` was `none`, which made the browser drop the whole shadow list.

  `createTheme` names what is wrong instead of failing later or doing nothing: an unknown name such as `radius.buton`, a color that is not one, an unknown `density` or an empty font (`font.features` takes `"normal"` for none). A theme with a typo that was ignored until now throws.

  Text on a brand color is white or dark by measured contrast. That changes the button text of a few full colors, such as the red `#DC2626`, from dark to white, where dark was too faint. Dots of categories stay visible on a selected row in every brand.

  Render your theme file again after this update (`renderTokensCss`), so the new values are in it.

- f281024: Theme values per mode and per part. Line strengths, `shadow.hover` and the backgrounds below take one value for both modes, or `{ light, dark }`; a mode left out keeps its default.

  `chat` sets conversations on their own: `surface`, `incoming` and `outgoing` backgrounds, `border` strength and bubble `radius`. `sidebar` sets the navigation: `surface`, the color of the `current` item and a brand `marker` beside it. Backgrounds go by role (`page`, `canvas`, `raised`, `sunken`, `brand`), so they fit both modes and keep text readable. `font.labels: "sentence"` turns off the uppercase of small group labels.

  `Sidebar` has an `itemSize`: `lg` gives its items the list row height, in the footer too. `bg-background-brand` is an opaque brand tint for a selected row or panel that covers other content.

### Patch Changes

- 9cd7ba6: A selected row in lists and tables (`ListView`, `ConversationRow`, `RecordRow`, `Table`, `DataTable`) keeps its selected color under the pointer. It turned gray, as if it was no longer selected.

  `Conversation` leaves room under the last message when it has a `footer`, so the fade above the composer no longer covers attachments.

- f44094c: `NumberField` saves the number it shows after every edit. Deleting a digit too many brings back the number that was there (`1,23`, a 4, Backspace: 1.23, no longer 123), a comma that is taken back leaves the number as it was, and a second amount typed after the decimals of the first is no longer joined to it: the field sends an empty value until the text is a number again, and shows the first amount again when it is left. A number typed or pasted over another starts afresh, a separator you type counts as yours also next to one the field wrote, and typing over a part of a number reads like deleting that part first. Undo and redo only bring back what the field showed, so they no longer mix an old text into a formatted one. An empty percentage sends an empty value with its form, not 0, and reads `,5` like every other field. Ctrl+Backspace and other deletions of a word or a line work, and `1,250` can be pasted over the 250 of `250.5`.

  `CurrencyField` refuses a second decimal separator typed into an amount that has one, instead of joining the two: `,853` after `95,00` was saved as 9500853 and an Arabic decimal sign typed into `152,015` as 152015. It also accepts `1,250` pasted over the whole digits of `250.50`.

  A `NumberField` nobody edited sends and keeps its exact value, also when the format shows fewer decimals.

- 48c1ed2: Tabs: a press on a tab before the page is interactive now also counts when that tab folds into More as the strip is first measured. The tab is selected, or its link followed, once.

- A text made to be slow can no longer freeze the page: links with thousands of punctuation marks in a `ChatBubble` or an `EmailMessage`, and brackets or other marks that never close in `fromMarkdown`. Ordinary text reads the same as before.

## 0.36.2

### Patch Changes

- 5bce7b4: `NumberField`: undo and redo bring back the number as it was. Redo was refused after `1,250.5` replaced `250.5`, and undoing the 4 in `1,234` showed `1,23` again but saved 123 instead of 1.23.

## 0.36.1

### Patch Changes

- 9a6d5f8: NumberField: an amount inserted over the selected one without a paste, as some on-screen keyboards and tools do, is no longer refused when the two begin or end alike. Inserting `1,250.5` over the whole of `250.5` kept `250.5`. Pasting over it already worked.
- 13eed26: Tabs: a press on a Kit `Button` inside a tab, made before the page is interactive, now presses the button. A tab focused before the page was interactive that folds into More as the strip is first measured no longer leaves the strip without a tab stop. A very early press on a tab that folds into More is still lost.

## 0.36.0

### Minor Changes

- 56246c3: The Kit installs and builds in a new Next.js app.

  - ESLint 10 and Motion 15 are accepted, next to ESLint 9 and Motion 14. `npm install @revido/kit` no longer fails with ERESOLVE in a new app.
  - `revido init` adds `@import "tailwindcss"` before the Kit import when no stylesheet loads Tailwind, and adds the Kit import to the stylesheet that does load it. When several do, it names them, changes nothing and exits with an error. It warns when Tailwind is not in `package.json`, and when the stylesheet still has Tailwind 3 directives.
  - Calendar, RangeCalendar, DatePicker, DateRangePicker and TimeField: the docs show the `<Suspense>` wrapper that Next.js needs with `cacheComponents`. The components did not change.
  - The README lists what needs TipTap: `/editor`, `/examples` and some of the `/examples/*` paths.

- 289de94: The Kit no longer installs pdf.js. **If your app previews PDFs with `FilePreview` or `FilePreviewDialog`, install `pdfjs-dist` and add the loader below** to keep the viewer you have today. Other apps have nothing to do, and their install gets smaller.

  Install pdf.js in the app:

  ```bash
  npm install pdfjs-dist
  ```

  Add this file, with the import of the worker exactly as written:

  ```ts
  // pdf-loader.ts
  "use client";

  import { setPdfLoader } from "@revido/kit";

  setPdfLoader(async () => {
    const [pdfjs, worker] = await Promise.all([
      import("pdfjs-dist"),
      // @ts-expect-error pdf.js ships this file without types
      import("pdfjs-dist/build/pdf.worker.min.mjs"),
    ]);
    return { pdfjs, worker };
  });
  ```

  Import it once from a client module that runs before a preview opens: the component that shows previews, or the
  client component that holds your providers. In Next.js that module needs `"use client"`; importing the file from a
  server component only does nothing for the browser.

  ```tsx
  "use client";

  import "./pdf-loader";
  ```

  Without the loader PDFs still open, in the browser's own viewer:

  - Browsers without a PDF viewer, such as most Android phones, show the download button. Safari on iPhone and iPad may show only the first page.
  - A page with a Content-Security-Policy needs `frame-src 'self' blob:`; if the frame is blocked, the download button is shown.
  - `maxPages` and the Kit's zoom buttons apply only with the loader.

  New export: `setPdfLoader`, with the types `PdfLoader`, `PdfModules`, `PdfDocument`, `PdfLoadingTask`, `PdfPage` and `PdfViewport`.

- 5041ce1: Safer amounts and emails, recipes that compile, and a package that is easier to inspect.

  - CurrencyField and NumberField: the point of a shortened currency name is no longer read as a decimal separator. Pasting `kr.500` or `Rs.500` gave 0.5; it now gives 500. `500 kr.` is read too, and so are `NOK. 500` and `S/.500`. A paste that can mean two amounts, such as `USD.500` (500 or 0.5), is refused instead of guessed; `$.50` stays 0.5. An amount pasted into one that keeps its decimals is refused too: `7.00` and `.500` gave 700,500. A NumberField in metres no longer reads `5 mm` as 5. Both read `¥1,234` where the locale writes `￥`. A separator typed after the decimals no longer makes the amount larger: `5.50` and a comma gave 550, and is now refused. Decimals in Sindhi are no longer read ten times too large, and an accounting amount with one bracket is refused instead of read as positive. CurrencyField reads `1.234.567,50` typed key by key in English, and `1,234,567.50` in German. Enter writes such an amount the field's way before the form is sent. A NumberField with compact notation keeps 1234, shown as `1.2K`, when it is left; it became 1.2.
  - `@revido/kit/email`: an object from parsed JSON can no longer pass for markup that is already escaped. `EmailHtml` is now marked with a symbol instead of `kind`, so it does not survive `JSON.stringify`: render an email before you queue it. Values from parsed JSON that are not text no longer make an email throw. `emailParagraphs` no longer adds "…" to text with emoji that fits.
  - `revido add-recipe`: every recipe is now valid code. Before, 66 of the 301 did not compile, such as `button`, `select` and `currency-field`. Recipes import the hooks, icons and Kit functions they use, and name the values you have to supply on the first lines. The docs of `OptionItemContent`, `OptionLeadingContent` and `PriorityIcon` no longer import them as types.
  - The component manifest in `@revido/kit/manifest` is published as readable lines instead of one line of 1.3 MB, which package scanners can report as obfuscated code. The data is the same.
  - `tw-animate-css` is updated to 1.5.0; installing the Kit no longer warns that it is not maintained.

### Patch Changes

- 57998b7: ComboChart and GroupedBarChart: bars have the same colour as their series in the legend and the tooltip. Before, they were drawn at 45% of it. `highlight` now puts a band behind the category instead of making the other bars paler. Lines in ComboChart have a thin outline in the page colour, so they stay readable where they cross a bar.
- a3ff956: NextTopProgressBar: no more hydration warning when a full-width Peek, or a Sheet, is open while the page loads. The bar is added after hydration; the page behind the drawer is still `inert` from the first frame.
- 76c4dac: `RecordDrawer`'s rail is exactly a third of the drawer again until its 22rem cap; a rounded percentage left it a fraction of a pixel short, and the title above it ends where the rail begins on wide drawers too. In the editor's `@` menu, a filter chosen by a type word (such as `deal acme`) now scrolls clear of the More control instead of being hidden under it. That row also measures right-to-left languages correctly.
- Popover, Menu, Tooltip, Select, ComboBox and the date pickers no longer fade and zoom for people who turned motion off. The rule for it was missing, or lost to the opening animation. Copied examples for Toolbar, SortMenu, DisplayOptions, RecordDrawer and options now show every required prop.
- 0541d71: SetupChecklist: on phones the button of a step goes under its text, which now gets the full width. Wider screens are unchanged.
- Tabs: a press on a tab right after a server-rendered page loads is no longer lost. The tabs keep their elements when React takes over the page, and a press that began just before that moment selects the tab or opens its link once. A tab that had focus before that moment is where the arrow keys start.

## 0.35.0

### Minor Changes

- 54b6160: One layout for every transactional email, at `@revido/kit/email`.

  - `renderEmail` returns the complete HTML and `renderEmailText` its plain-text alternative, with a dark mode and a phone layout. Pass `reference` to show a record's ID in internal emails.
  - Blocks for the body: `emailText`, `emailParagraphs`, `emailActions`, `emailDetails`, `emailSection`, `emailNotice`, `emailList`, `emailItems`, `emailStats`, `emailImage`, `emailLink` and `emailFallbackLink`.
  - Everything put into a block or an `emailHtml` template is escaped, and only absolute http(s) addresses become links.
  - `emailPalette` has the opaque light and dark colors. `emailColors` is unchanged.

  The entry has no dependencies and does not load React, so servers can use it.

## 0.34.0

### Minor Changes

- 3c01ef3: New CurrencyField for amounts in a currency or a plain unit: it groups digits while typing, keeps the caret in place, reports a `number | null` on every edit and reads pasted amounts by the locale's rules. A minus or decimals it does not accept stay visible and block the form instead of becoming another number.
- 8f2a3a1: Dark theme: borders of inputs, outline buttons, checkboxes and radios now have at least 3:1 contrast on every surface, and placeholders and other tertiary text at least 4.5:1. New tokens `input-hover` and `input-active` colour the border of a hovered and a pressed control. In the light theme only the hover border of radios, radio cards and progress pills changes, from grey to a brand tint.

  An app that overrides `--primary` by hand should also set `--input-hover` and `--input-active`. Saved theme snapshots without them get a matching tint inside `KitThemeScope`.

- 3c01ef3: Calendar, RangeCalendar, DatePicker, DateRangePicker and TimeField: month and weekday names, the date pattern, segment names, "Previous" and "Next" can be translated through the Kit's messages, for languages the browser does not know. Calendars have a `size`; at `lg`, days, arrows, the calendar button and time segments are at least 44px on touch screens. TimeField documents `shouldForceLeadingZeros` for two-digit hours.
- b152184: Add maps in an optional entry, `@revido/kit/map`. `MapProvider` takes your Google Maps key and map ID, `MapView` shows the map with `MapMarker`, `MapRoute` and live traffic, `MapPinPicker` lets someone choose one exact point, also with areas shown for reference, and `MapSplit` puts a list next to a map, or one at a time behind a switch on small screens. No extra package is needed, and apps that do not import the entry ship none of it. Without a key, maps show a "not set up" state, and `useMapStatus` tells you when a map cannot be shown. The components are beta.
- 923f5b9: Add areas to `@revido/kit/map`. `MapArea` draws a named, coloured shape on a `MapView`, such as a delivery zone, and can be a button. `MapAreaEditor` lets people draw and change an area with a finger, a mouse or the keyboard, with undo. `areaProblem` says whether an outline has too few corners or crosses itself, and `maxAreaCorners` is the limit of 100 corners. The components are beta and need no extra package.
- 3c01ef3: NumberField: `3,80` is no longer read as 380. New `separators` prop for languages the browser has no number data for. A typed or given value is no longer moved to the nearest `step`; only the arrows and buttons use the step. At `size="lg"` the − / + buttons are 44px, one on each side, and their names can be translated through the Kit's messages. Decimals typed in a whole-number field are now rounded when the field is left; before, the separator was dropped. NumberField no longer takes `render`, which it passed on to React Aria before.
- 3c01ef3: PhoneField and CountrySelect: new `countryNames` prop for languages the browser has no country names for. PhoneField shows the whole dialling code in every size. Text in `lg` fields is 16px on touch screens, so iPhones do not zoom in.
- 484fb0d: Sheet: the overlay no longer stays invisible on touch screens with reduced motion, or when an input takes the focus as the sheet opens.

## 0.33.0

### Minor Changes

- 3bd5f78: Embedded pages and labelled examples.

  - AuthLayout accepts `headingLevel`. Use 2–6 to show the layout inside another page: it then renders a `div` with that heading level, so the page keeps one main landmark and one h1.
  - The PropertyField example for a plain input shows how to name the input with `htmlFor` and `id`.

- 71e7794: Fixes from a full review of the Kit, and an easier Kit for coding agents.

  **Fixed**

  - DataTable: "Select all" now selects the rows on the current page that can be selected, and keeps selections made on other pages. Before, it also selected hidden pages and disabled rows, and dropped selections from other server-side pages.
  - Button: a loading or pending button keeps its accessible name.
  - Select closes its list on a press outside it, also inside a Popover.
  - Focus rings are drawn at full strength and pass 3:1 on every surface, for every brand color. In dark mode the primary button's label stays readable on hover, and danger text is lighter.
  - Peek stops resizing when the browser cancels a touch drag.
  - Tabs without panels no longer point `aria-controls` at missing elements.
  - Timeline, StatGroup, CommandLoading and CommandSeparator use valid list and listbox structure. StatGroup tiles are now `div`s; `layout="rows"` is still a `dl`.
  - Kanban announces the secondary count's number, and Sidebar announces `badgeLabel`.
  - Comfortable density: `lg` controls are 44px, so they differ from `md`.
  - Charts: the BarChart axis uses round steps, and long axes and legends fit on phones. The hidden data table no longer makes a page scroll sideways.
  - Previous, next and disclosure icons point the right way in right-to-left layouts.
  - Placeholders and other small text use a readable color.
  - The CLI runs in apps that do not have TypeScript.

  **Localization**

  - About 90 texts that were fixed in English now come from the message catalog, including the chat, attachment, chart, record, model picker and editor suggestion texts. `recordTypeLabel` accepts a formatter from `useKitMessages()`.

  **For coding agents**

  - `npx @revido/kit find <words>` searches the installed components and `npx @revido/kit docs <Component>` prints one page. The CLI is now a real `bin`, and `add-recipe` finds the installed registry.
  - The packaged skill includes `references/components.md`: every component, when to use it and when not to. It is also at `@revido/kit/skill/*`.
  - Links in `llms.txt` and the component pages open on kit.revido.co. The `kitVersion` in the skill's examples always matches the package.

  **When you upgrade**

  - If your tests look for the `focus-visible:ring-3` class, a `dl` inside StatGroup tiles, or `role="progressbar"` on CommandLoading, update them. `label` on CommandLoading is now the text shown without children, not an accessible name.
  - Timeline's root is now a `group`, and each day's events are the `list`. Look for `getByRole("group", { name })` instead of `list`.
  - CommandSeparator is decorative and has no `separator` role. StatGroup with `layout="rows"` is a plain `dl` without the `group` role.
  - `--primary-hover` has its own value in both modes. If you change the brand color by overriding `--brand-600` or `--brand-400`, set `--primary-hover` too.

## 0.32.0

### Minor Changes

- Audit and polish interactive states, tokens, motion, and component ergonomics across the Kit:

  - **Tokens & shadows**: separated `--border-subtle` < `--border` < `--input` < `--border-strong` in both light and dark modes (fixing the 0% light-mode hover delta), widened `--background-hover` / `--background-active` / `--background-selected`, added `--primary-text-hover`, `--secondary-hover`, `--destructive-subtle-hover`, lifted the dark-mode `primary` floor for AA non-text contrast, and added theme-aware primary-tinted `--shadow-control-hover`, `--shadow-control-active`, and `--shadow-control-focus` tokens.
  - **Modular surface primitives**: centralized `interactiveMotion`, `focusRing`, `disabledState`, `pressShadow`, `rowPadding`, `rowState`, `interactiveRow`, `interactiveChip`, `interactiveCard`, and `chipRemoveButton` in `surface-styles.ts` with explicit native `:hover` / `:active` / `:focus-visible` selectors alongside React Aria variants.
  - **`Link` & `TextField`**: added `Link` `size` variants (`inherit`, `xs`, `sm`, `label`, `md`, `body`, `lg`) with distinct hover/pressed states, and added `TextField` `labelAction` slot for inline label actions such as "Forgot password?".
  - **Controls & inputs**: distinct primary-tinted hover/press/focus border + shadow states in `control-styles.ts` (with focus always beating hover), softer `16px` `Checkbox`, `Button` `pressShadow` on solid/outline/danger variants, crisp vertical `ButtonGroup`, softer `EditableTitle` hover + fixed Rules of Hooks playground crash, `FileDropZone` upload icon badge, `Calendar` right-aligned nav, `OneTimeCodeField` visible `caret-primary`, `PhoneField` default formatted placeholder, and track-only `Switch` hover.
  - **Data, properties, records & site polish**: fixed `DataTable` missing list keys, centered `DataGrid` skeletons, fixed `InlineRichText` collapsed whitespace, polished `AnnouncementBadge`, `InlineAddRow`, `TierStepper`, `PropertyField`, `PropertyToggle` (added uncontrolled `defaultPressed`), `PropertyValue`, Linear-style `RecordChip`, full-width `RecordRow`, `ListView`, and `ProjectCard`, rolled out `interactiveMotion` and `chipRemoveButton` across 19 additional files, and replaced dead no-op example handlers with live stateful demos.

## 0.31.0

### Minor Changes

- Add app/SaaS-first components, utilities, theming, docs, and tooling inspired by gluestack-ui:

  - **Components & overlays:** `Accordion` (`AccordionItem`, `AccordionTrigger`, `AccordionContent`), `ButtonGroup`, `ImageViewer` lightbox (`ImageViewerTrigger`, `ImageViewerCounter`) with `aria-modal` and arrow/Escape navigation, standalone `TimeField`, and optional `initialFocusRef`/`finalFocusRef` on `Dialog` and `Sheet` (StrictMode-safe).
  - **Utils, hooks & tokens:** `createKitContext`, `createStyleContext`, `ariaAttr`, `stableHash`, `useControllableState`, `useDisclosure`, `useDebouncedState`, `cvaMerged` (wired into `buttonVariants`), relative `--radius-sm/md/lg` scaling, and server-safe `ThemeScript`/`getColorModeScript` via `@revido/kit/next/theme-script`.
  - **Agent DX, docs & tooling:** Root `AGENTS.md`/`CLAUDE.md`, skill symlinks, `references/{compose,agent-actions,theming}.md`, emitted `llms-full.txt` and `search-index.json`, `previewPolicy` metadata, component scaffolder (`scripts/create-component.ts`), unified dev/sync runner (`scripts/dev.ts`), `src/lib/ast-patch.ts`, and zero-dependency `src/cli/`.

## 0.30.1

### Patch Changes

- FilterBar: the field-row chevron is centered at the end of each row instead of being pushed to the bottom, and the field label truncates so the chevron stays in place. In the picker footer, the buttons no longer shrink and the "N selected in Field" text truncates instead of overflowing the bar; below `sm` the count text is hidden so it leaves no extra gap.

## 0.30.0

### Minor Changes

- Add FilePreviewDialog spotlight modal with structured DescriptionList metadata and single-scroll layout, unify FilePreview toolbar inside one bordered frame, and keep PageBar title and count/accessory on one row at every width (defaulting PageHeader accessoryPlacement to inline).

## 0.29.1

### Patch Changes

- ef63b47: ComboBox: text that hides the selected option no longer leaves the field empty when the list closes without a pick (Escape, Enter, Tab, scrolling): the name of the selected option comes back, and `onInputChange` reports it. With `filter="none"` this needs the selected option in `items`. Enter on the option that is already selected restores its name and closes the list. Enter picks the first match only after typing, skips disabled options, and leaves text that an input method is still composing alone.
- ef63b47: The country flag drawings (~330 KB, 58 KB compressed) load when the first flag is shown. Since 0.20.0 every app with a Select, Menu or ComboBox shipped them, also without a country field. `CountryFlag` and flag options show their frame at once, at the same size, so nothing moves when the drawing appears. If the drawings fail to load, the frame stays empty: Next apps try again when the connection returns, Vite apps after a page reload. `CountryFlag` is now a client component: server-rendered HTML, and a page without JavaScript, holds the frame only. `hasCountryFlag` still answers at once.

## 0.29.0

### Minor Changes

- d1cbaa3: Country search and US addresses, from Boekuwzending's feedback on its portal.

  - ComboBox puts the options whose label or keyword is the typed text first, then those that start with it, and Enter with no option highlighted picks the first option in place of reverting the text.
  - AddressFields finds a country by its English name and common short names in English and Dutch, whatever the form's language: "USA", "VS" and "Amerika" find the United States, "UK" the United Kingdom.
  - `validateAddress` refuses a US state that the ZIP code is not in, with the new reason `mismatch` on the state and the right state in `expected`. AddressFields says "10001 is in New York." under the state; the Dutch text is in `addressMessagesNl`. A consumer that switches over `AddressIssue.reason` handles `mismatch`.

## 0.28.0

### Minor Changes

- d739467: Add agent-first `ProgressRing` (`circle` and `arc`), `AnnouncementBadge`, and agent-actionable `StepDots` (`stepDots.goTo` + `AgentStepDots`), extend `TextField` with JSON-composable `prefix`, `suffix`, and `copyable` (`useClipboard`), add `variant="ring"` to `IconTile`, and ship the `revido-kit` AI skill (`skills/revido-kit/SKILL.md`).

## 0.27.0

### Minor Changes

- 986e829: Add three layout options found in the BUZ order drawer review. `DescriptionList` gets `columns` (`1 | 2 | 3 | "auto"`, default `"auto"` = unchanged): `2` splits from a 20rem container, `3` adds a third column from 36rem. `RecordDrawer` caps the rail at 22rem on wide or expanded drawers; at record width (880px) it is still a third. `TableHead` and `TableCell` get `align` (`"start" | "end" | "center"`, default start); `"end"` right-aligns with tabular numbers.
- f7b50db: Add `CollapsibleCard`, `ComboChart`, and `SetupChecklist` components (along with `ComboChartSeries`, `SetupChecklistStep`, and related types), plus `signedChartAxis` and tone stroke/text helpers in `chart-scale`.

## 0.26.0

### Minor Changes

- 5cc168f: `Notice` has a new `emphasis="strong"` for one page-level notice that asks the reader to act. It is a bordered card with a tone accent at the inline start, a filled icon circle, readable body text, and a real action button with an arrow. The button sits at the end of the row and drops below the sentence in a narrow container. The default `emphasis="quiet"` is unchanged.

### Patch Changes

- ea0dc34: A self-padded `Card` (`padding="sm" | "md" | "lg"`) now owns its padding when it is composed with `CardHeader`, `CardContent` and `CardFooter`: the parts drop their own padding and the Card spaces them by its gap, so content is inset once (it was inset twice, 40px instead of 16px for `md`). A `RecordDrawer` breadcrumb is always one line: plain text passed to `breadcrumb` is cut with an ellipsis instead of wrapping under the navigation. Both are measured in browser tests.

## 0.25.0

### Minor Changes

- 84054a9: Close four gaps from the BUZ design review. `Steps` now shows the current step's label in full at narrow widths (the other steps shrink to numbers) instead of truncating it. `ListRowGroup` takes `divided` so its heading uses the same 24px inset as the rows of a `divided` `ListView` and the `CardHeader`. `DataTable` takes `columnWidths` (a fixed width or `{ width, minWidth, maxWidth }` per column id, truncating text past the cap) so columns do not jump between pages, and `hideSelectionSummary` to hide the footer's "n selected" when a `BulkActionBar` already shows the count. Defaults are unchanged.

## 0.24.1

### Patch Changes

- 6e6a153: Overlay the spinner cleanly over icon-only buttons (`size="icon*"`) when `pending` is set, hiding the underlying icon instead of rendering both side by side while keeping `aria-disabled` focus retention.

## 0.24.0

### Minor Changes

- 6433df1: Add `BulkActionBar` (floating selection bar with count, Clear, actions and a ⋯ menu, plus `useBulkActionBarInset()` so the last row stays visible), `Steps` (horizontal wizard progress, ported from the beta StepIndicator of #74 gap 7), `TagField` (free-text tags from Enter, comma, Tab or paste) and `RadioCard` / `RadioCardGroup` (radio options as cards with a leading logo and a trailing price). `DataTable` no longer renders its pager when there are no rows, so an `emptyState` is not followed by "0–0 of 0". `CommandDialog` and `CommandList` get a `size` prop (`lg` = up to 60% of the viewport). New Kit messages: `Bulk actions`, `Remove {tag}`, `Step {current} of {total}`.
- 1dd5f01: Add an optional `getRowLabel` to `DataTable`: a readable name for each row that fills `{row}` in the row selection checkbox's `Select {row}` message, so a screen reader announces "Select Invoice INV-204" instead of a technical row id such as `3f2a…:EUR`. An empty or blank result, or omitting the prop, keeps the row `id`, so existing screens do not change. Selection stays keyed by `id`. No new message key; `LOCALIZATION.md` notes how `{row}` is filled.

## 0.23.2

### Patch Changes

- e08a2b7: The npm page now links to kit.revido.co instead of the private repository, lists search keywords, and the README install commands no longer pin an old version.

## 0.23.1

### Patch Changes

- 1ee5ff6: `SegmentedControl` no longer spills past its container when the options are wider than the room available. The track now scrolls sideways with no scrollbar, fades the edge (or both edges) that hides more options, and scrolls the selected option into view inside the track without moving the page. While it scrolls, focus rings are drawn inside each option so the scroll edge cannot clip them. A track whose options fit is unchanged: no scroll container, no fade, and the same classes as before.

  The Avatar "Image with fallback" example now fails its image with an undecodable inline image in place of `/nonexistent.jpg`, so pages that render the example no longer send a request that 404s. The example's code is unchanged.

## 0.23.0

### Minor Changes

- 4d82d17: Add `size` to the list view controls `FilterButton`, `SortMenu` and `DisplayOptions` (same values as `Button` `size`: `xs`, `sm`, `md`, `lg`, icon sizes). Default stays `sm` (28px), so existing screens do not change. Set `size="md"` to match md fields (Select, SearchField) at 32px in one toolbar. The icon follows the size, and the FilterButton count badge uses a larger type step at `md` and `lg`. The "Toolbar with pill fields" example now uses md fields and `FilterButton size="md"` so every control is 32px tall.

## 0.22.0

### Minor Changes

- 811d088: Add `shape?: "control" | "pill"` (same names as Button `shape`) to the field family: Input, TextField, SearchField, Select, ComboBox, MultiComboBox, NumberField, DatePicker and DateRangePicker. Default stays `control` (6px), so existing screens do not change. `pill` rounds the frame and the inner buttons (clear, chevron, steppers, calendar) so fields can sit in a toolbar beside SegmentedControl, FilterButton and Button. `controlVariants`, `controlInputVariants`, `controlAffordanceVariants` and `fieldControlVariants` take `shape`. Multiline TextField and Textarea stay `control`. CommandTrigger no longer hard-codes `rounded-control`: it passes Button `shape` (default `control`, so it looks the same) and accepts `shape="pill"`.

## 0.21.0

### Minor Changes

- d62c926: Badge category tones and a clearer StatCard hierarchy.

  - `Badge` gets four category tones, `category-1` to `category-4`, for colour-coding the KIND of a chip (delivery type, destination, option) without implying a status. They work in `soft`, `outline` and `dot`, are built on new tokens (`--category-N` for text and dot, `--badge-category-N` for the opaque soft surface; light and dark, AA contrast checked), and none of them is a status hue. Status tones (`neutral`, `primary`, `success`, `warning`, `danger`, `info`) are unchanged and still mean state. New exports: `BADGE_STATUS_TONES`, `BADGE_CATEGORY_TONES`, `BadgeStatusTone`, `BadgeCategoryTone`. `BADGE_TONES` now lists all ten. The Kit does not name the categories: the app picks one tone per kind and keeps it.
  - `StatCard` default style change for every consumer: the label is now `text-foreground-secondary` with medium weight (was tertiary grey), and `StatCardAction` is quieter than the label: tertiary text, underlined, cobalt only on hover or press (was always cobalt). Order of importance is value, label, action. Props and markup are unchanged; a consumer that wants the old look has no switch for it.

## 0.20.0

### Minor Changes

- 2f613fc: Country flags, a generic country select, and an even Callout padding.

  - **CountryFlag** (new): a small SVG flag for an ISO 3166-1 alpha-2 code, in three sizes, decorative (`aria-hidden`; the country name beside it is the label). SVG on purpose: emoji flags render as two letters on Windows. Flags come from the new dependency `country-flag-icons` (MIT, 1.6.x), which every consumer of the Kit now installs; the flag set is ~330 KB of source in a single module, so an app that imports `CountryFlag`, `CountrySelect`, `AddressFields` or `PhoneField` ships all flags (tree-shaking does not apply to the lookup by code).
  - **Option leading `{ kind: "flag", country }`** (new): the flag shows in Select, ComboBox, Menu options, closed values and chips like the other leading kinds, at its own 3:2 ratio.
  - **CountrySelect** (new): a searchable country picker (ComboBox) with the flag on every option and before the selected name. The value is an ISO alpha-2 code (`value`, `defaultValue`, `onChange`, `name` submits the code); names are localized with `Intl.DisplayNames` in the Kit locale; `countries` restricts and orders the list, `preferredCountries` pins a first group.
  - **AddressFields** and **PhoneField** country pickers now show an SVG flag on the selected value and on every option. This is a visible default change for every consumer of these two components: AddressFields drops its emoji flag (blank letters on Windows), PhoneField gains a flag before the dialling code.
  - **Callout** (default style change for every consumer): in the default stack layout without actions, a details toggle, dismiss or summary, the padding around the text is now equal on all sides. The icon box and the title no longer add the 28px control row, so a title-only callout is about 8px shorter vertically (16px padding all round); a description keeps a 4px gap under the title. A callout with any control, `density="compact"` and `layout="banner"` are unchanged.

## 0.19.1

### Patch Changes

- 0d13075: A `Tooltip` around a link-style `Button` now opens on hover and keyboard focus. `Button` with `href` (router or `reloadDocument`) and `Button asChild` around an `<a>` now hand the ref, `tabIndex`, ids, `data-*`, `aria-*` and event handlers a parent injects (a Tooltip's pointer, focus and keyboard handlers, a Radix trigger's props) to the anchor they render, instead of dropping them, and chain them with the Button's own press handlers; `onClick` is honoured on links too. `Slot` (behind `asChild`) now merges its ref with the child's own. This also removes the "`<Focusable>` child must be focusable" warning. No new props.

## 0.19.0

### Minor Changes

- 04839bb: Floating layers place themselves where they are not cut off, inside Sheets and Peeks and on phones.

  - **Placement.** Popover, Menu, ContextMenu, Select, ComboBox, MultiCombobox, DatePicker, DateRangePicker, the Filter popover and Tooltip flip to the side with room and shift along the edge (React Aria's defaults, now actually effective inside modals) and cap their width to the space available: the drawer when inside one, else the viewport. A 34rem Filter popover in a narrow drawer, or on a 390px phone, shrinks instead of being clipped; a content-sized popover stays within its size cap. Fixes layers opened from a trigger at the end of a right Sheet running past the viewport edge: React Aria clamps an overlay with the portal container's own offset ignored, so Sheet, Dialog and Peek now hand their floating children a viewport-origin host (`data-slot="overlay-host"`) inside the panel, which also narrows `--popover-viewport-max` to the panel so the existing width caps follow the drawer. Layers keep their margin from a floating drawer's edge.
  - **DateRangePicker** shows one month and the quick ranges stacked when the drawer or popover is too narrow for two months, instead of clipping the pair.
  - **Sheet** (left and right) and **Peek** always open as a floating panel: inset from the viewport edges by the new `--drawer-inset` token (12px; it follows `--shell-inset` when the app sets one, and Peek still honours `--peek-inset`), with rounded corners, a border and a shadow, at every width including phones and expanded Peek. The bottom Sheet is unchanged.
  - **DatePicker / DateRangePicker** with `displayFormat="day-month"` or `"month-day"` keep that format while editing: the segments stay in display order (day, month name, year; ordinal day for `month-day`) with the same separators, so focusing the field no longer reflows `4 Jan, 2027` into `1 / 4 / 2027`. The typeable segments are the display, built from the same layout as the unfocused text (the separate overlay and its `data-slot="date-display"` are gone for outline fields; ghost triggers keep theirs). Timestamps with a time of day keep the locale layout. The calendar button always sits at the far end of the field, however wide it is.
  - **TextField** and **NumberField** take `startAdornment` and `endAdornment`: a quiet currency symbol or code, unit or icon inside the field edge. Pressing a unit focuses the input; right-aligned numbers (`align="end"`) keep working, and an end unit sits before the stepper. TextField without an adornment renders exactly as before.

## 0.18.1

### Patch Changes

- 9004233: Peek and `RecordDrawer` no longer scroll away when a picker opens inside them. A `Select` (or Menu, ComboBox, DatePicker) inside a `Popover` inside the drawer could scroll the whole drawer panel on phones as its list took focus, pushing the popover off-screen and closing the list. The panel now clips its overflow (`overflow-clip`) instead of hiding it, so overlays portaled into it can never scroll it.

## 0.18.0

### Minor Changes

- 0213e90: Sidebar: `SidebarAccount` is the signed-in person at the foot of a sidebar: one full-width row (avatar, name, a second line, a chevron) that opens its account menu above it, the avatar alone in the rail, and a spinner while `isPending`. `SidebarAction` is the app's one main action above the first group: a full-width primary button, an icon button with a tooltip in the rail, and it closes the phone sheet when pressed. Group headings are small uppercase labels (`text-2xs`, wide tracking) closer to their items, and a long heading wraps.

  `StatCard` takes `pressable`: with a `StatCardAction`, the whole card is the link of the action (one tab stop, the action stays the accessible name) and its action underlines on hover. The label is `text-sm`, the value `text-2xl`, and the action is a plain link that no longer gets a button background on hover.

  `ListView` takes `divided`: rows span their container with a line between them and no rounded corners, for a list that fills a card under its header (as a "Recent" card). `CardTitle` takes `size="large"` for the title of such a card.

  `InlineStatus` keeps its icon on the first line of the text, so a status that wraps or sits next to larger text no longer has the icon off centre.

## 0.17.0

### Minor Changes

- 1547806: `PageBar` takes `titleSize="large"`: the page title and the ancestor trail before it ("Settings > My details") are set in the page-title size as one line, instead of a small grey trail next to a large title. `Breadcrumbs` gets the same `size="large"` option. The default is unchanged.

  `ListView` takes `onReorder(keys, target, position)` for sortable lists. Every row can be dragged from anywhere on it (mouse, or long press on touch so the list still scrolls; links, buttons and inputs inside the row never start a drag), and shows a grab cursor while it can be dragged (not when reordering is locked), and gets a drag handle and move up / move down buttons (the keyboard and screen-reader way, disabled at the ends), and a drop line shows while dragging. `isReorderDisabled` and `reorderDisabledReason` lock reordering while a save runs or for view-only users. The new `reorderListItems` helper applies a move to your array. Without `onReorder` nothing changes.

## 0.16.1

### Patch Changes

- 4c69c2b: Sidebar section headers wrap a long label onto more lines instead of ending it with an ellipsis, so "Give feedback and status" reads in full in the components rail.

## 0.16.0

### Minor Changes

- 6c24eba: Timeline and TimelineItem: `timeFormat="dateTime"` shows the date and time of day on each item ("2 Dec 2026, 20:37") for logs where an item is read on its own rather than under its day heading.

### Patch Changes

- 4ec7807: RecordCommentStream event lines take `timeFormat="dateTime"` too, as Timeline does. In dateTime mode Timeline, TimelineItem and the event lines show the full date and time without a tooltip or title that would repeat it. Timeline gains a "Date and time per row" example.

## 0.15.1

### Patch Changes

- fe23ffc: TimelineItem: align the time to the start of the item column instead of stretching it full width (it showed centred under the text).

## 0.15.0

### Minor Changes

- 3b37b69: Add `reloadDocument` to `Button`. With `href` it renders a plain `<a href>` that the Kit router never intercepts, for targets that must be a real page load: an API route that sets a cookie and redirects to another site, a file download or a sign-out. It keeps every variant and size; `loading` or `disabled` leave it without an `href` and out of the tab order, as a router link is. New `target`, `rel` and `download` props apply to it; `target="_blank"` adds `rel="noopener noreferrer"` and a screen-reader note that it opens in a new tab (the existing `(opens in a new tab)` message).

  Add `DescriptionList`, a read-only semantic `<dl>` of terms and details for settings and summary cards. One column in a narrow container and two from the container's `md` width; long values wrap, and empty details show a dash that screen readers announce as `None`. Use `PropertyGrid` for editable record properties and `StatGroup` for headline numbers.

### Patch Changes

- 4038252: Keep keyboard focus on reachable controls when a record opens in a partial-width Peek. Controls that would scroll behind the Peek or are clipped near its inset stay out of the tab order until they can be reached.

## 0.14.1

### Patch Changes

- Publish Revido Kit as `@revido/kit` with the same components and entry points. The former name remains available for existing installs.

## 0.14.0

### Minor Changes

- 8a11c38: Open the address country picker on focus, show country flags, and accept a host-provided `suggestedCountry` for an untouched address. Improve checkbox outlines, compact the calendar's month and year pickers, give ModelPicker more room, and keep `EditableTitle` aligned in both states with its `align` prop.

  Add control-shaped buttons and the Revido assistant glyph. Match reference chips to the surrounding editor text and support optional read-only reference popovers through `ReferenceSource.renderPreview`.

  Ship the actual component previews for DateRangePicker, FieldDescription, FieldError, and the editor parts. The Kit catalog, packaged preview, and generated documentation use the designated examples for those exports.

  Ship runnable, type-checked recipes for the updated controls. A component part without a dedicated preview links to its parent composition. Use EditableTitle’s `commitMode="blur"` to commit a draft on Enter or blur and discard it on Escape. Apply a portable theme snapshot to a page and its overlays with `createKitThemeSnapshot` and `KitThemeScope`.

  Use the Kit checkbox for task items in the editor and read-only documents.

  Match default Kit icons to their Button and Link labels in every variant. Explicit semantic icon tones stay available.

- 8a11c38: Let an embedded PageBar set its heading level so the surrounding page keeps its heading structure and banner landmark.
- 8a11c38: Allow Link to omit its animated underline for wordmarks and navigation while keeping keyboard focus visible.
- 8a11c38: Add portable theme snapshots and a themed overlay scope for embedded previews and exported apps. Improve the address, date range, editable title, and rich-text editor examples, including consistent task-list checkboxes and reference popovers.

### Patch Changes

- 8a11c38: Keep dialogs, including command palettes, centered and at their configured width when their content is short or changes.
- 8a11c38: Focus the Command search field without scrolling the underlying page when Spotlight opens.
- 8a11c38: Keep the selected label in a controlled ComboBox with searchable aliases when its options close. AddressFields keeps the new country name and flag visible after selection.

## 0.13.1

### Patch Changes

- d55d50d: Fix Peek focus containment making overlays above it unusable. With a part-width Peek open, a Dialog, AlertDialog, popover, menu, listbox, tooltip or toast opened from inside it (usually portaled to `<body>`, outside the Peek) had its controls made `inert` because their centre lay under the Peek, so confirmations could not be clicked.

  Containment now never makes inert, and never wraps Tab out of, anything in an overlay layered above the Peek: Kit and React Aria overlay markers (`role="dialog"`/`"alertdialog"`, `aria-modal`, `data-react-aria-top-layer`, Kit dialog/sheet overlays, floating Kit layers, tooltips, toasts) and any root added to `<body>` after the Peek opened. While such an overlay is open, focus belongs to it and Peek's Tab wrapping does not act; when it closes, focus returns to the control in the Peek that opened it.

## 0.13.0

### Minor Changes

- 6403447: `Button` gains `pending` for an in-flight action that must keep keyboard focus. It sets `aria-busy="true"` and `aria-disabled="true"` without the `disabled` attribute, ignores click, Enter and Space (and never submits a form or navigates an `href`), shows a decorative spinner before the label, and lets you replace the label while it runs (for example "Checking outcome…"). `loading` still disables natively and keeps its width; it and `disabled` win over `pending`. A passed `aria-busy` is no longer overwritten when `loading` is off. Use `pending` when the person just pressed the button from the keyboard, `loading` when the whole screen is blocked.

  `ConversationOutline` lines were 1.40:1 (light) and 1.47:1 (dark) at rest against the page surface. They now use the new `border-graphic` colour token for meaning-bearing graphics with no text (outline ticks, markers): 3.84:1 light and 3.22:1 dark on the page surface, at least 3:1 on the canvas surface too, and a contrast test guards both. The current line stays stronger (5.04:1 light, 3.73:1 dark, and wider). `--border-graphic` / `bg-border-graphic` / `border-border-graphic` are available to apps.

- a4fddca: Peek now contains focus. Tab and Shift+Tab no longer reach page controls hidden under it, at any width, and Escape or the close button return focus to the element that opened it.

  - **Partial-width Peek (the default).** Page controls whose centre lies under the Peek become `inert` (and are released as soon as the Peek, the viewport or the page scroll moves them out from under it). The visible rest of the page stays usable, so Peek keeps its "look at a record beside the list" job. Tab from the Peek's last control goes to the opener (else the first reachable page control); Shift+Tab from its first control goes to the last reachable page control; Tab and Shift+Tab at the edges of the page wrap into the Peek, so focus never falls to BODY.
  - **Full-width Peek (width within 2 px of the viewport, e.g. 375 px phones or `expanded` without a shell inset).** Modal: `aria-modal="true"`, every other child of `<body>` is `inert`, and Tab/Shift+Tab wrap between the first and last control.
  - **Why this approach for partial width.** We considered making every Peek modal, and reflowing the page. A modal Peek would break the non-modal contract that list-plus-record screens rely on, and Kit cannot reflow an application's layout. Making only the covered region inert keeps that contract and still removes the keyboard trap, and the same rule (inert what is under the Peek) covers every width in between.
  - **Resize handle.** It is removed from the tab order (not rendered) when the Peek is full width. When present it is the Peek's first tab stop and now exposes `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and `aria-controls` next to `role="separator"` / `aria-orientation`; Left/Right arrows still resize.
  - Page controls added while a partial Peek is open are re-checked; new children of `<body>` added while a full-width Peek is open are not made inert (portal your own overlay inside the Peek).

  No prop changes. Adds the internal `getTabbables` helper and an end-to-end focus suite (`e2e/peek-focus.spec.ts`).

## 0.12.0

### Minor Changes

- aac015b: `AddressFields` is customizable for any app, without restyling. New props (all optional; 0.11.0 props behave as before): `addressLines` (1, 2 or 3 street lines, with a new `addressLine3` value field and `Address line 3` label; `addressLine2` stays a shorthand), `fields` (per-field rules: `maxLength` sets the input limit and fails validation with the new `tooLong` issue carrying `maxLength`, `required` overrides the country, `hidden` drops a field), `optionalFields="hide"`, `stateValue` (`key` default, `isoCode` or `name` stored in `value.state`), `stateList={false}` (free-text state, no list check), `countryPosition` (`start`, `end`, `none` with a hidden form input) and `leading` / `trailing` / `before` / `after` slots for app content around and between the rows. The same options are on `AddressFormatOptions`, so `addressFormatFor`, `validateAddress`, `changeAddressCountry` and `formatAddressLines` in `@revido/kit/address` follow one shared table on the server. New helpers `normalizeAddress` and `subdivisionValue`; new types `AddressFieldRule`, `AddressFieldRules`, `AddressStateValue`, `AddressFieldsInserts`. New catalog messages `Address line 3` and `Use at most {maxLength} characters.` (Dutch in `addressMessagesNl`). `AddressFormat` gains `stateValue`; `AddressFieldSpec` gains `maxLength`; `AddressIssue.reason` gains `tooLong`.

## 0.11.0

### Minor Changes

- 62e78c6: Add `AddressFields`: a postal address form that follows the selected country (fields, rows and order, required parts, labels, postcode pattern with a real example as placeholder, a state/province list where the country has one, and a separate house number and addition in NL, BE, DE …). Controlled `value`/`onChange` with a plain `AddressValue`, per-field `errors`, built-in errors after blur or submit, `countries`/`preferredCountries`, `houseNumber`, `addressLine2`, `name`, `autoCompleteSection`, `size` and `variant`. Labels and errors are catalog messages; `addressMessagesNl` is the Dutch catalog. Add the server-safe `@revido/kit/address` entry (`addressFormatFor`, `validatePostcode`, `validateAddress`, `normalizePostcode`, `findSubdivision`, `changeAddressCountry`, `formatAddressLines`, `getAddressCountries`, `isAddressCountry`), also exported from the package root. The data is a trimmed, offline snapshot of Google's address metadata (CC BY 4.0, attributed in THIRD_PARTY_NOTICES.md); no new dependency.

## 0.10.3

### Patch Changes

- b1f6da5: Every `Button` size, icon sizes included, now has a hit area of at least 44×44px on coarse pointers (`@media (pointer: coarse)`), so apps no longer need `min-h-11` overrides for touch. The hit area is an invisible `::after` pseudo-element centred on the button; the visible size and layout are unchanged on every pointer type. Buttons placed closer than 44px apart (dense toolbars) get overlapping hit areas. A caller's `absolute`, `fixed` or `sticky` class still replaces the button's own `relative` and positions the hit area with it.

## 0.10.2

### Patch Changes

- a1588c2: Importing the Kit no longer crashes Node scripts run through some CommonJS loaders (for example `tsx`). PhoneField's helpers built their country list on import from `libphonenumber-js/max`, which `require`s its metadata JSON; tsx returns that JSON as `{ default: data }`, so the library threw "not a valid metadata" before any component was used. The helpers now pass the `metadata.max` data explicitly to the `core` functions and unwrap a `{ default }` wrapper. Validation rules are unchanged (still the max metadata).

## 0.10.1

### Patch Changes

- 2d8fbf0: Tabs and SegmentedControl show the selected segment in dark mode again. The track goes back to the recessed `sunken` surface under the raised pill; 0.9.0 had moved it to the `control` surface, which in dark mode matches the pill exactly while `shadow-card` is off, so the active tab could not be seen. A token-level test now fails if the pill and track surfaces ever stop contrasting in any theme or mode.

## 0.10.0

### Minor Changes

- a4899ed: Add `OneTimeCodeField`: a segmented one-time-code input for 2FA / TOTP and verification codes. One box per digit (`length`, default 6), optional `groupSize` for the grouped `123 456` look, digits only (`inputMode="numeric"`, `autoComplete="one-time-code"`). Typing advances, Backspace on an empty box goes back, arrow keys move, and pasting or autofilling a full code into any box fills every box. `onComplete(code)` fires when the last box is filled. Supports `value` / `defaultValue` / `onChange`, `label`, `description`, `errorMessage`, `isInvalid`, `isDisabled`, `isRequired`, `autoFocus`, `name` (one hidden input with the whole code) and `size` (`sm` / `md` / `lg`). Box names come from the new `Digit {index} of {count}` message.
- 0fc610e: Add `PhoneField`: a searchable country code picker plus a national number input that formats as you type, with an E.164 value, paste detection for international numbers, built-in validation and translatable errors. Add the server-safe `@revido/kit/phone` entry (`parsePhoneNumber`, `isValidPhoneNumber`, `getPhoneCountries`, `getPhoneCallingCode`, `isPhoneCountryCode`), also exported from the package root. New dependency: `libphonenumber-js` (full metadata).

## 0.9.0

### Minor Changes

- 443db07: Rail values share one content inset, and Disclosure nests inside padded content.

  - Every RecordDrawer rail value now starts its content at `--size-step-2` (8px) inside the value track: `PropertyValue`, `PropertySelect`, `PropertyLink`, `PropertyToggle`, a bare `Switch`, the `DatePicker` ghost trigger, a text `Button` placed in a `PropertyField`, and `StatGroup layout="rows"` values. Previously the value containers lined up while the content inside them started at +0, +8, +9 or +12px. `StatGroup` rows inset every value; only a direct text `Button` carries the inset itself. An `outline` Button keeps its 1px border, so its padding is the inset minus that border. Ghost select, link and date triggers in a rail no longer reserve a transparent start border, so padding alone places their content. The shared constants live in `src/lib/rail-value.ts`.
  - `Disclosure` gains `inset?: "section" | "none"` (default `"section"`, today's behaviour). `"none"` removes the inline padding of the header so the chevron sits at the container's edge, and starts the panel content under the title text, so nested disclosures read as an outline instead of indenting at every level.
  - `Disclosure` gains `description?: ReactNode`: one quiet secondary line under the title, clamped to two lines, starting at the title text and visible while collapsed. It sits outside the trigger, which references it with `aria-describedby`, so the button's accessible name stays the title.
  - The `Disclosure` chevron (and count) now align to the first line of a wrapped title instead of centring on the whole paragraph.

  - `Disclosure` marks its title with `data-slot="disclosure-title"`, a stable hook for finding a section by name.
  - The `Disclosure` chevron turns by its own expanded state. A collapsed disclosure inside an expanded one used to show an open chevron.

## 0.8.0

### Minor Changes

- bae54ff: DataTable: `maxHeight` prop enables sticky header/footer without classes. Setting it bounds the scroll area and turns `stickyHeader`/`stickyFooter` on by default (pass `false` to opt out); pagination stays outside the scroll area. `DataTableMaxHeight` is exported.

### Patch Changes

- bae54ff: Callout: opt-in `layout="banner"` for one-line page notices — icon, title and summary stay together at the start, actions plus the details/dismiss buttons are grouped at the end, everything is vertically centred, padding is balanced against the `sm` control height, and expanded details align with the title. Neutral soft Badges inside a tinted Callout get a hairline border so they no longer disappear on warning/info/success/danger surfaces. The default `stack` layout is unchanged.

## 0.7.0

### Added

- Added the RecordDrawer rail contract: one label track across property grids, field selects and stat rows; `PropertyField isEmpty`, `PropertyValue isEmpty`, and `StatGroup layout="rows"` for consistent empty states and metrics.

- Added `Reveal`, the CSS-only `animate-enter` utility, and `animate-enter-stagger` for server-rendered entrances that finish visibly without hydration.
- Added `PageEdge` and the explicit page-padding model, semantic surface tokens `background-control` and `background-dialog`, a plain `Table` family, and shared input, surface, table and compact-label style sources with guard tests.
- Added conversation and editor components, TierStepper, CitationMarker, bottom Sheet support, record chips and previews, and inline page-header accessories developed since 0.6.1.

### Changed

- RecordDrawer now owns section widths, insets and dividers across direct sections, wrappers and fragments. `RecordSection` inherits main or rail placement inside the drawer; nested sections indent one step. In a rail, field `PropertySelect`, date pickers and `Switch` controls use the compact 28px size even when a larger size was requested; trigger chevrons are 14px.

- Inputs, text fields, textareas, select/combobox, search, number, date, color and model pickers now share `sm`/`md`/`lg` control heights, `default`/`subtle`/`ghost` variants, focus, disabled, invalid and read-only states, and size-linked icons. `compact` and DatePicker `outline` remain compatibility aliases.
- Button, SegmentedControl and Toggle use the semantic control-height scale. Badge and CountChip share a compact-label scale. Cards, controls, floating surfaces and modal panels use their documented surface tier.
- DataTable, DataGrid and plain Table use 11px medium header and footer labels; only header bands use `background-sunken`. Body, detail and footer rows use `background`, with shared hover, pressed and selected states. Alternating rows no longer receive a dark tint.
- Spacing follows parent gaps and owned padding; layout uses flex/grid alignment, logical inline properties and semantic stacking layers.

### Fixed

- Callout bodies without titles sit beside the icon for both supported body props.
- Page content keeps one padding owner while true edge surfaces break out through `PageEdge`.
- Hover-revealed Kit actions remain available through keyboard focus. Server-rendered entrances no longer depend on a JavaScript opacity transition.

### Breaking

- `Page` bleed now belongs to `PageEdge`: old page or child bleed classes → wrap the full-width surface in `PageEdge` and leave content in `PageContent`/`PageInset`.
- Input-like size props use one semantic scale: old `size="compact"` → `size="sm"`; old custom large height classes → `size="lg"`.
- Date picker variants use the shared names: old `variant="outline"` → `variant="default"`; old property-specific transparent overrides → `variant="ghost"`.
- Surface overrides use tier tokens: old `bg-card`/`bg-muted`/`bg-popover` applied to controls or modal panels → `background-raised`/`background-control`/`background-dialog` through the owning Kit component.
- Table zebra tint is removed: old `striped` visual reliance → use the default page-surface rows and shared hover/selected states.
- JS initial-hidden entrances on server content are unsupported: old `motion` `initial={{ opacity: 0 }}` → `<Reveal>` or `animate-enter`.

### Minor Changes

- 4559420: `AttachmentChip` and `AttachmentList`: file chips with a type icon, name, size, upload progress, error and remove. `EditorComposer`: `attachments` and an attach action (picker, paste and drop), and sending with attachments and no text. `Message`: `attachments`, shown on a sent message.
- 829bb5d: Add transport-independent attachment previews, open actions for sent and draft files, and image thumbnails in composer chips.
- 829bb5d: Redesign the conversation composer with a compact toolbar, model picker, and context usage ring.
  Make the context usage ring read as a static meter with a visible track and optional remaining-context label.
  Allow assistant messages to hide their visual identity, and make the model picker trigger smaller by default.

  The resize grip sits on the composer's top edge, since the composer grows upward from the bottom: drag up or press Up to make it taller.

- d914a88: Add visual-viewport-aware composer suggestion placement, configurable reference type filters and type words, separate `$` and `/` reference menus, deliberate keyboard selection with no automatic highlight, paste-safe trigger matching, and an opt-out for built-in slash formatting commands.
- 73d4f26: Add conversation components: `Conversation`, `ConversationEmpty`, `Message`, `TypingIndicator`, `WorkSteps`, `Prose` and `InlineRichText`, and a `stopAction` on `EditorComposer`.
- 69bf006: Conversation: `outline` prop and `ConversationOutline` (a minimised table of contents of the user's messages, top right, with a hover list and jump-to). `Message`: `copyText` and `MessageCopyButton`. `Prose`: `measure="readable"`. `EditorComposer`: `elevation="raised"`. `Conversation` no longer re-measures the scroll position on every render.
- 51f632e: Add TierStepper and CitationMarker, plus bottom Sheet swipe close, a 95vh height limit and a safe area footer for decision drawers.
- dc573d5: Editor:
  - A new controlled `value` is applied just after React commits, so reference chips and media no longer trigger React's "flushSync was called from inside a lifecycle method" error. If the user typed in that moment, their text wins.
  - `EditorHandle.focus(position?: "start" | "end")` places the caret.
  - A `ReferenceSource` can set `trigger: false`: it is never offered in a menu and only resolves chips already saved with its id (for example after a record type is renamed).
- 4fcf268: Add an inline TypingIndicator variant with a visible polite status for comment threads.
- aec0884: Message: user messages show `actions` in their meta row, and a new `editor` prop swaps a user message for an inline editor (for example a prefilled `EditorComposer`) while it is edited. New `MessageEditButton` is the quiet Edit action for that row.
- ba00c5f: Message: time and actions float on hover/focus instead of taking a row.
- 4559420: Place message times and assistant actions in a shared meta row below the body. Show sent attachments below message text as file cards or image thumbnails, while draft attachments keep compact chips.
- dc573d5: RecordDrawer: the header is one row at every width (the breadcrumb truncates, actions fold into the menu when narrow). A `RecordAction` can set `placement: "menu"` to stay in the ⋯ menu at every width; other actions never take its place as an icon.
- b1cc7b4: Records share one icon per type and label their context; floating message toolbars sit clear of the text; PageHeader accessoryPlacement inline.
- 4f851ef: Add beta record rows, cards, previews, list loading states, read-only peek history, provider wiring, and a rich non-modal HoverCard.
- dc48eeb: Editor references: a `ReferenceItem` can carry `leading` (an avatar, status or icon) so a menu row needs no custom `renderItem`, and its description shows once beside the label. A source with no results is left out of the `@` menu instead of showing "No {group} results"; one "No results" status remains when every source is empty.
- 1ad0644: Draft P1–P6 of the Rev page polish, status **beta**. This changes the default user `Message` bubble from muted to a raised, bordered card. Before 1.0, consumer-visible default changes are minor releases.

  **P5 consumer inventory:** Portal `apps/web/src/features/chat/components/message-bubble.tsx` renders the user turn for the full Rev page (`rev-page-client.tsx` via `chat-widget.tsx`), the floating and docked panel (`dashboard-layout.tsx` via `chat-widget.tsx`), and the embedded client-project Rev chat (`client-project-rev-chat.tsx` via `chat-widget.tsx`). `apps/web/src/features/brain-plans/components/plan-workspace.tsx` also renders `MessageBubble` and therefore receives the new user bubble. Kit's own `Message` and `Conversation` examples receive it. `ChatThread` and `ChatBubble` use separate components.

  P1 adds a 36rem readable column, aligned composer footer and gutter-aware outline controls. P2 adds the brand mark, grouped turn Copy, inline identity and floating per-message actions. P3 adds opt-in conversation prose and lead. P4 adds a single overflow menu, compact bar layout and labelled, disabled sidebar rows. P6 adds catalog `shortLabel`, a `max-w-48` trigger, hover/focus grabber and warning-threshold context text. **P6 remains gated by approval of the inline chips and reasoning UI from Kit-first K4.** These drafts are for local dev packs and rendered UI review; they are not approved for merge or publication.

### Patch Changes

- bf90d9b: AttachmentPreview: a PDF is framed only from a same-origin path, an http(s) URL or a blob: URL, and the frame sends no referrer. Other schemes (javascript:, data:, protocol-relative) show "Preview unavailable".
- 9f59e81: Place breadcrumb-free record titles in the toolbar with Expand and Close. Align record footer hints and actions in one row at wider container widths while retaining the narrow stacked layout.
- 395b9fe: EditableTitle: `size="compact"` matches the one-row record header (text-lg), so an always-editable name can share the toolbar row with Expand and Close.
- 3727117: EditableTitle: maxRows and truncate for long names in one-row headers.
- dc573d5: ESLint restrictions: the hint now names the Kit component first and the app's shadcn copy last.
- ed9235a: Restore the Tabs segment indicator behavior from before the Rev polish changes. Keep keyboard focus in the compact questions menu when Kit messages translate its labels.
- 382f833: RecordChip and RecordPreview for read-only references; multi-line rows align their icon to the first line; quieter user message bubble.
- 1ea2fbe: Record previews use the copy table's context labels and align values; rows truncate the title first; chip and toolbar semantics.
- 0b21e33: Record surfaces only link to, open or copy a safe href (an in-app path or http(s)). A record whose href is anything else, such as javascript: or data:, behaves exactly like a record with no link. The check is shared with InlineRichText.

## 0.6.1

### Patch Changes

- c16446b: Agent-facing material now states the styling contract: use props for colour, type, spacing, size and shape, and keep `className` for placement. `llms.txt`, the README agent section and every `className` prop description say so and point to `revido-kit/no-kit-restyle`; Card `padding` is now documented in the props table and manifest, the Popover surface docs no longer invite padding overrides, and the contributor and eval guides require restyle-clean (`--max-warnings 0`) code.

## 0.6.0

### Minor Changes

- 98800a1: Add the `revido-kit/no-kit-restyle` ESLint rule, which reports classes passed through `className` to Kit components that override colour, type, spacing, size or shape (placement classes stay allowed) and suggests the matching prop. `kitEslint()` enables it as a warning by default; set `restyle` to `"warn"`, `"error"` or `"off"`, list migrated components in `strictRestyle` to make them always error (even when `restyle` is `"off"`, via `revido-kit/no-kit-restyle-strict`), and add re-export shims to `kitImportSources` (they are matched alongside `@revido/kit` and `@revido/kit/next`; an entry ending in `*` is a prefix match). The classifier is exported from `@revido/kit/eslint/restyle`. Apps should enable it, start with warnings, and move components to `strictRestyle` as they are cleaned up. When you add a component to `strictRestyle`, rename its disable comments to `revido-kit/no-kit-restyle-strict`.

  Add the props the rule points to: `Card` `padding="none" | "sm" | "md" | "lg"`, `Label` `tone="default" | "muted"` and `size="sm" | "md"`, `Button` `variant="quiet"`, and `Input` `size="md" | "compact"`. Kit examples and copyable snippets now follow the rule; the chat "Mixed thread" composer uses the standard bordered `Input` and record-drawer list rows use `ListRowButton`.

  `Input` gains `size="md" | "compact"`. A numeric `size` keeps working: it is forwarded to the native `size` attribute and the field stays `md`. Numeric `size` is deprecated; pass `"md"` or `"compact"`.

## 0.5.0

### Minor Changes

- ffb00e4: Add reusable project summaries and optional comfortable, striped data-table rows.

### Patch Changes

- ffb00e4: Allow meters to show formatted scale endpoints so threshold comparisons are easier to read.
- ffb00e4: Anchor meter tooltips to the active segment while preserving the full-bar keyboard summary.
- 33cdd19: `RecordDrawer` keeps its one-row header at the default drawer's smallest width (560px). The header now stacks the breadcrumb and moves every action into the menu only below 480px, so medium drawers on narrow viewports and small drawers still use the compact layout.

## 0.4.1

### Patch Changes

- Releases are now staged through npm trusted publishing (`npm stage publish`, approved by the owner with 2FA). No package API or behaviour changes.

## 0.4.0

### Minor Changes

- ef096b5: Add a localized chat component family with DST-safe message grouping, anchored scrolling and keyboard navigation, rich bubbles, delivery receipts, quoted replies, reactions, media slots and a safe-area-aware composer shell.
- ef096b5: Add accessible message actions with touch long-press, an anchored searchable reaction picker, and reply/edit composer previews. Tighten plain-text bubbles with inline metadata reservation, add direct-thread attribution, bubble highlight/selection states and reaction callbacks, and remove the sticky day separator's opaque band.
- ef096b5: Add DataGrid with typed cell editors, virtualized keyboard navigation and optimistic save recovery, MultiComboBox with async multiple selection, and FileDropZone with accessible file validation.
- ef096b5: Add email and WhatsApp editor profiles, configurable literal markup rules, safe HTML and WhatsApp codecs, composer ref/paste/disabled/submit hooks, and an accessible optional fixed formatting toolbar.
- 287e3b8: Add literal text style to the editor: TipTap's `textStyle` mark with `color`, `backgroundColor`, `fontSize` and `fontFamily`, plus validated paragraph and table-cell alignment.

  - **Upgrade servers before clients.** `fromHtml`, `toHtml` and the editor now produce and keep `textStyle` marks. Older `validateRichDoc` versions refuse documents containing them, so deploy this version wherever documents are validated before clients start sending them.
  - **Behaviour change for editors without a profile (0.3.x consumers):** no profile still means the full schema, which now includes text style. Pasted colours, highlights, font sizes and font families are kept and stored. Pass a profile to restrict them: the WhatsApp profiles and custom profiles whose `allowedMarks` do not list `textStyle` strip text style from a paste (keeping the rest of it, such as marks and lists), drop stored text style and make `setTextStyle` return false. Profiles without alignment strip pasted alignment the same way. The `email` profile keeps text style.
  - **Paste follows the browser and TipTap**, as BUZ's editor did: ProseMirror parses the clipboard HTML, and the `textStyle` mark reads `<span style>` and legacy `<font color face>` (a nested span keeps its styled parent's values unless it sets its own). Block styles are not carried down to the text, and tables, headings and images are not flattened: a fragment with content the profile cannot represent still degrades entirely to plain text. Paragraph alignment also reads the legacy `align` attribute.
  - With `toolbar` and a profile that lists `textStyle` (the `email` profile), the fixed toolbar adds font and font size selects (BUZ's presets), text colour and highlight pickers. When a picker closes after a colour was picked, focus returns to the text, so typing continues in that colour; closing without a pick (Escape) leaves focus on the picker. The controls follow `isDisabled` and load on demand, so an editor without them does not load the colour, slider and select stack (about 35–40 KB gzip in a Vite build; esbuild keeps it in the shared chunk). If that chunk cannot load, the toolbar shows no text style controls rather than failing. Each change while dragging a colour is its own undo step, and a colour or highlight can only be removed with Clear formatting. `ColorPicker` gains `isDisabled` and `onOpenChange`.
  - Style values are read with linear-time helpers and normalized: literal and CSS named colours (stored as hex), `px`/`pt` sizes clamped to 8–72 and rounded to two decimals, the safe names of a font-family list (within 10 names and 1,000 characters), `!important` ignored, Word/Outlook highlight (`background`, `mso-highlight`, colour values only) and the size and family of the `font` shorthand; the last of repeated declarations wins.
  - `fromHtml` keeps the reader it had before and reads the styles of inline elements (`<span>`, `<font>`, `<b>`, `<a>`, …) into text style. Links beyond 200 keep their text, and every result passes `validateRichDoc` (otherwise it throws `RangeError("HTML cannot be stored: …")`; it also throws for input over 1,000,000 characters or nesting deeper than 100 elements). Three of its patterns that took quadratic time (long runs of unclosed tags, spaces inside a tag, long attribute names) were made linear. Like a browser, it skips `<!DOCTYPE>`, `<?xml?>`, `<![CDATA[…]]>` and Outlook/Word conditionals (`<![if …]>`, `<![endif]>`), and alignment ignores `!important`.
  - `validateRichDoc` is a strict gate: text style attributes must be known (own keys only, so names such as `constructor` are refused without throwing) and already canonical; anything it would have to rewrite is refused. Paragraph and table alignment (`textAlign`, and TipTap's table-cell `align`, both rendered into CSS) must be `left`, `center`, `right` or `justify`; the editor reads and renders cell alignment only as those values. A document over 100,000 nodes is refused with its own reason ("Document has more than 100,000 nodes"). `Editor` and `EditorReadOnly` show a stored style in its safe, normalized form, or drop it or an invalid alignment, instead of failing to render.
  - `/editor/codec` exports `safeTextColor`, `safeFontSize`, `safeFontFamily`, `FONT_SIZE_PRESETS` and `FONT_FAMILY_PRESETS`; the editor adds a validated `setTextStyle` command.
  - Documents saved with the 0.4.0-heedbox.8 text colour validate unchanged when their values are canonical, which is what that version's codec and editor wrote, and keep their colours through edits in an editor without a profile. The editor normalizes any other stored value on load and saves the normalized value on the next change.

  **Known gaps.** `fromHtml` is a small subset reader, not a browser HTML parser, and is not hardened for hostile or unusual HTML. Do not use it as a server-side gate for untrusted HTML; validate its output with `validateRichDoc`. Known differences from a browser: omitted or misnested end tags are not closed as a browser closes them (`<p>One<p>Two`, `<td>a<td>b` and `<li>a<li>b` nest, and deep nesting soon reaches the 100-element limit); a rule or block inside an inline wrapper or paragraph joins the text around it into one paragraph; only `&amp; &lt; &gt; &quot; &apos; &nbsp;` and numeric character references are decoded (`&rsquo;`, `&mdash;`, `&eacute;` stay as written); markup inside attribute values can be read as tags (`<img alt="<script>">` drops the rest of the input); `<head>`/`<title>` text and `<noscript>` content are shown; a list nested directly in a `<ul>` (Gmail) loses its items; CSS-only bold, italic and underline are not read; a coloured span around a link colours the link; `<!-->` swallows the text up to the next `-->` or the end of the input; Word's `<o:p>` and other namespaced tags (such as `<o:p></o:p>`) show as literal text; `display:none` preheader text, `<textarea>` and `<option>` text are shown; styled HTML near the 1,000,000-byte document size (about 600 KB of styled mail) throws `RangeError("HTML cannot be stored: …")` instead of being truncated. Paste follows the browser and TipTap, so Chrome's copied white backgrounds become highlights, as in BUZ. Styled HTML grows about 1.6 times as JSON, so roughly 600 KB of styled mail fits the 1,000,000-byte document limit. Reading HTML with a WHATWG parser shared with paste is planned as a follow-up.

- ef096b5: Add reusable prepared-message presentation and a command-palette trigger; support primary segmented views, clean counter overlays, separate inline notice actions, and transport-independent chat tone/header/media/footer/accent slots. Preserve consumer-owned sending, pricing, draft state, and sanitized rich content.

  Also fix packed draft-hook declaration imports under Node ESM and verify consumer smoke fixtures against the repository’s patched Next.js version.

  Add ResponsivePanel for shared desktop/phone composer and detail presentation, with React Aria focus containment and restoration, and a ListRowButton counterpart to the selectable ListView family.

  Add a container-responsive ReviewRow and consumer-formatted ReviewValues for source/prepared-content/explicit-action queues, preserving all values in narrow reading panes.

- ef096b5: Add typed, scoped message overrides for Kit-owned accessible names, announcements and actions, including DisplayOptions, DataGrid, MultiComboBox, FileDropZone and editor controls. Preserve English defaults and existing consumer label props. Add localized priority/keyboard helpers and a customizable renderer fallback, with a complete localization catalog and Dutch examples.
- 65c87a0: Expose individual component example modules for lazy-loading without importing the aggregate gallery or optional editor.
- 91a6500: Prepare Revido Kit for public distribution under the MIT license.
- ef096b5: Add transport-independent useDraftSync/createDraftSync with optimistic editor integration, initial-load write fencing, debounced coalescing, transient backoff, offline recovery, flush and app-owned version/conflict hooks. Add localized DraftStatus for saved, saving, offline and retry feedback, with English/Dutch examples.

### Patch Changes

- ef096b5: Give sticky chat date rows an opaque surface and breathing room, remove detached bubble tails in favor of logical grouped corners, and align outgoing retry actions beneath their bubbles.
- 5a01cd3: Document `ReviewValues` and `ReviewSummaryButton` as `ReviewRow` subcomponents and register `ReviewSummaryButton` for composed pages.

## 0.3.2

### Patch Changes

- 1afc8ad: Give soft Badge fills opaque, theme-derived surfaces so notification counts hide the bell beneath them. Preserve the Badge API, tone contrast, and intentional outline/dot transparency. Add an overlapping-count example and opacity/contrast regression coverage.

## 0.3.1

### Patch Changes

- 36386cd: Add AuthLayout for responsive sign-in, recovery and workspace setup. The shared frame owns readable widths, compact step headings and consistent gaps between conditional chooser, error and form panels.

## 0.3.0

### Minor Changes

- 9df8b78: New `GroupedBarChart`: side-by-side bars for two or more series on a shared category axis (revenue and profit by month), vertical or horizontal, with a `highlight` category, per-bar tooltips and an accessible data table. Bars draw non-negative values only; a negative one clamps to the baseline while its tooltip, label and table keep the real figure. Series name their value key `id`, so a JSON spec can supply it.
- 9df8b78: `Peek` and `RecordDrawer` float inset from the viewport like the dashboard content panel (`--peek-inset`, falling back to `--shell-inset`), with card radius and shadow, instead of sitting flush against the right edge. On narrow screens they stay full-bleed. `Peek` and `RecordDrawer` take `onExitComplete`, called after the close slide-out finishes, so an app can keep the panel mounted until then.
- 8ec5cb8: New `StackedBarChart`: one bar per category, split into its parts (revenue split into profit and expenses), with the total at the end of each bar. Vertical or horizontal, a `highlight` category (the others dim), per-segment tooltips and an accessible table with a Total column. Parts draw non-negative values only; a negative part draws as zero, with no segment or tooltip, while the accessible summary and table keep the real figure. Series name their value key `id`, so a JSON spec can supply it. The chart axis now also rounds to 1.5 × a power of ten (a $42k maximum gives a $60k axis instead of $80k), which tightens `GroupedBarChart` too; whole-number data still gets whole-number ticks.
- 9df8b78: `StatCard` takes an `action` slot pinned to the bottom of the card, so cards in a grid line their drill-down controls up on one baseline. New `StatCardAction` is the compact ghost button for it (`onPress` or `href`), preferred over `Button variant="link"` inside metric cards.

### Patch Changes

- ab3ca04: `StatGroup` fits its own container: every tile shares one row when there is room, and tiles pair up two per row when there is not (an odd last tile fills the final row). Dividers are inset hairlines placed for the layout, so a rounded hover surface never bends them, and labels wrap instead of truncating while values stay whole. No API change; drop any app classes that forced a grid onto the group.

## 0.2.2

### Patch Changes

- b642e77: Tabs: add a `secondary` variant for second-level navigation.

## 0.2.1

### Patch Changes

- 085d01d: `fromMarkdown` reads the previous ERP editor's video embeds (`<div data-video-embed="true"><iframe src="…">`) as video nodes when the source is a YouTube, Vimeo or Loom link, and as a plain link otherwise. They used to fall through as literal HTML text, which a save then stored as the canonical JSON. Any other HTML stays literal text.

## 0.2.0

### Minor Changes

- e7a125b: Goal meters, dated values, `Amount`, `Breakdown` and numeric tables:

  - `Meter` gains `target` (a goal line that values may pass; percentages are measured against it) and
    `markers` (reference ticks such as milestones), `showMarkLabels`, projected segments
    (`variant: "projected"`, a lighter outlined fill announced as projected), `valueFormat` and
    `remainderLabel`. With `target` and no `max`, the scale extends to fit the target, segments and
    markers, so progress past the target no longer throws. An explicit `max` keeps the RangeError guard.
    The remainder always matches what the track shows: without a target it is the unfilled track
    ("Not started"); with a target it is the target minus the solid (non-projected) segments
    ("Remaining"). Mark labels that would overlap are hidden (the target label wins), while every mark
    keeps its tick and stays named in the tooltip, legend and `aria-valuetext`. Labels re-measure when
    the meter or a label resizes. `projectedLabel` and `valueOfLabel(value, total)` translate the
    "(projected)" and "of" wording. `MeterMark` is exported.
  - `Timeline` events take a `trailing` value (right-aligned, read after the sentence, e.g. a signed
    amount). `timeZone` groups days and formats times in an IANA zone (an unknown zone throws a
    RangeError); `timeFormat="time"` shows the time of day instead of a relative age. "Today" and
    "Yesterday" come from the Kit locale. The record drawer's event lines show `trailing` too, and
    `RecordCommentStream` takes the same `timeZone` and `timeFormat` for its event lines.
  - New label props with English defaults: `Timeline` `earlierLabel`, `showMoreLabel(hidden)` and
    `showLessLabel`; `Timeline`, `TimelineItem` and `RecordCommentStream` `timeUnavailableLabel`;
    `Callout` `dismissLabel`, `expandLabel` and `collapseLabel`; `Meter` `projectedLabel` and
    `valueOfLabel`; `Breakdown` `operatorLabels`; `Amount` `fallbackLabel`.
  - New `Amount`: a formatted number with tabular numerals, a typographic minus, `signDisplay`,
    `tone="sign"` (colour follows the value's sign after rounding, even when `signDisplay` hides it),
    currency/percent/unit formats, `minorUnits` (integer cents input) and a quiet `unit` suffix, in the
    Kit locale. Values that round to zero never show a minus. `formatAmount` and `useAmountFormatter`
    format numbers the same way, and `AmountFormatOptions` types their options; `formatAmount` is
    server-safe (no client boundary), so server components can call it. Formatters are cached.
    Screen readers hear a space between the value and its suffix ("92 pts"). An empty value reads a
    non-empty string `fallback` as written, `accessibleLabel` when given, and otherwise `fallbackLabel`
    ("Not available").
  - New `Breakdown`: labelled calculation lines with + − × ÷ operators, source details, subtotal rules
    and a result; operators are spoken as words (`operatorLabels` translates them). The root is a group
    named by `aria-label` around a plain description list; values align to the inline end, so
    right-to-left pages mirror.
  - `DataTable`: `columnAlign` aligns numeric columns to the inline end (header, cells, skeletons,
    footer) with logical classes, and headers start-align, so right-to-left pages mirror;
    `stickyFooter` pins the totals row; footer cells accept `align`. With `stickyFirstColumn`, the footer
    cell under the first data column stays pinned beside the selection cell (only when it fits within
    the pinned columns; a wider spanning cell scrolls). `DataTableAlign` is exported.
  - `Button`: `disabledReason` keeps a disabled button focusable and explains why in a tooltip and
    description. With an `href` and a reason it renders a non-link button that does not navigate. It
    then renders two sibling nodes (the button and a visually hidden reason), so wrap it where a parent
    styles or counts its direct children. `PropertyToggle` now uses the same implementation, so a
    disabled chip with a reason no longer shows a pressed state. Both keep their resting look on hover
    while disabled with a reason.
  - `Callout`: titles wrap instead of truncating (the title's tooltip `title` attribute is removed), and
    a narrow callout keeps the title readable by moving its summary below it. Actions, collapse and
    dismiss sit in one trailing group, so focus order matches visual order at every width; on a narrow
    callout with actions, the controls drop to their own row. An empty summary renders nothing.
  - Fix: `Meter`, `Timeline` and the record drawer's event lines format numbers and dates in the
    `KitProvider` locale instead of always `en-US`. The ERP passes `en-US`, so it does not change.
  - Docs: generated props docs, the registry and the manifest list union members, nested props and
    `cva` variants in source order, so adding a prop no longer reshuffles other components' docs. Props
    document what they throw (`@throws`). Registry items import every Kit component their example uses.
    The per-prop type expansion limit now applies in normal builds, and props-table defaults containing
    backticks render as one code span.

  Known limit: some older components still have English-only built-in strings (for example
  `RecordCommentStream` "Show N earlier updates" and "Jump to latest", and `Pagination`). Localising
  them is a separate Kit-wide change.

- e1a4df1: New design lint rule: arbitrary colours in class names (`text-[#ff0000]`,
  `bg-[rgb(…)]`, `shadow-[0_1px_2px_#000]`) now fail like raw palette classes, with a
  fix instruction pointing at semantic tokens. `var()` values are still allowed.
  When the ERP pins this version, two files need an inline exception with a reason:
  `apps/web/src/app/global-error.tsx` (it renders without the app's CSS) and the
  GitHub button in `apps/web/src/lib/auth-providers.tsx` (brand colours).
- e1a4df1: KitProvider and NextKitProvider now set up motion themselves: `LazyMotion` with
  lazily loaded `domMax` features, and `MotionConfig reducedMotion="user"`. Sheet,
  Peek, Calendar and Disclosure animate with motion's `m` components, which never
  move without LazyMotion. In an app that only followed the README, a Sheet opened
  off-screen with an invisible backdrop while it trapped focus. Apps that already
  provide their own LazyMotion pass `motion={false}`. The ERP should do this when it
  pins this version, so its strict provider stays in charge.

### Patch Changes

- 26f615c: Fixes from the Kit stack review:

  - Button: `onClick` now runs for Enter and Space too. React Aria cancels the
    browser's own key activation and only re-fires an `onClick` it is given, so a
    click handler merged straight onto the element never saw keyboard presses.
    This also fixes Radix `asChild` triggers (dialogs, popovers) wrapped around a
    Kit Button.
  - Dark mode: `muted` is one step above cards and `secondary` one step above
    popovers. Both used to equal the surface they sit on, so muted chips, tracks
    and skeletons vanished on cards and secondary buttons (Cancel) lost their pill
    in dialogs, sheets and menus. New tests keep fills visible on their surfaces
    and keep their text at AA.
  - The package ships `CHANGELOG.md`, which the `/design` changelog page reads.
  - NumberField picks the full keyboard when `minValue` is negative: phone
    decimal and numeric keypads have no minus key.
  - Peek (and RecordDrawer) leave Enter to links, buttons, rows and other
    interactive elements: Enter on a link opens it instead of expanding the drawer.
  - `useShortcut("?")` fires: symbol keys typed with Shift (`?` is Shift+/) match
    unless the shortcut asks for Shift. Letters keep exact Shift matching.
  - CommandDialog turns off cmdk's vim bindings, which swallowed Ctrl+K, the
    palette toggle on Windows and Linux.

## 0.1.1

### Patch Changes

- Editor `templateHeadings` (create mode): description-template section headings are protected and show a guidance line, so required sections stay in place while the body is written. `RecordDrawer` `embedded` renders the record inline (inside another surface) instead of in its own peek, and renders nothing when closed. `DataTable` gains `onRowPress` (row press with modifier keys and the row element, for open-in-new-tab style callers), `isRowDisabled` for auxiliary rows such as totals, and `stickyBottomRowId` to pin a totals row while the table scrolls. Brings staging's description templates and ledger row actions onto the Kit.

## 0.1.0

First published release on GitHub Packages (`@revido/kit`, restricted). Everything the ERP and client apps need: tokens and themes, React Aria components, record drawer and editor, the `/manifest`, `/agent` and `/compose` entries, and the `/design` hub data.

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
- Credential URL detection matches parameter names that end in a credential word (`access_token`, `refresh_token`, `client_secret`, `X-Amz-Signature`, `X-Amz-Credential`, `apiKey`) or are short credential words on a `_`/`-`/`.` boundary (sig, key, auth), so assignee, designer, author and sigil links stay editable while OAuth and signed-storage credentials are rejected.
- SegmentedControl and Tabs: the selected pill now slides to the newly chosen segment instead of snapping (measured per segment, so variable-width labels and icons work; instant under `prefers-reduced-motion`). The motion is one shared helper (`useSegmentIndicator` + `SegmentIndicator` in `tabs/segment-indicator.tsx`) alongside the shared `segmentStyles`; the two components keep separate APIs and semantics (tablist with panels vs. radiogroup view switch). Docs now say when to use which.
- Unify list options and selected values around OptionLeading and OptionItemContent. Replace per-item icon/dot/avatar APIs with semantic leading visuals; add status, priority and person presets with consistent glyphs and selection marks.
- Keep ghost date editing inside the calendar popover with a final-value commit callback, provide compact rail switches and equal single-line stat tiles with quiet units, and expose reliable pointer and keyboard press states for tracking controls.
- `ViewToolbar` gains a `display` slot: the Display control now sits right after the Filter button, on the left. **Breaking for callers that passed `DisplayOptions` in `actions`** — move it to `display`. `actions` is now only for optional trailing extras (Export, Refresh) and stays pinned to the right edge.
- Add WorkItemRow, WorkItemList and InlineAddRow for compact related-record collections with identifiers, keyboard navigation, inline rename, isolated quick controls and repeatable creation. PropertySelect supports presentation="icon" and size="xs" for small status, priority and assignee pickers without duplicate labels or reserved hidden-action space.
