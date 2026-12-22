---
"@revido/kit": minor
---

Fixes from a full review of the Kit, and an easier Kit for coding agents.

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

**Localization**

- About 90 texts that were fixed in English now come from the message catalog, including the chat, attachment, chart, record, model picker and editor suggestion texts. `recordTypeLabel` accepts a formatter from `useKitMessages()`.

**For coding agents**

- `npx @revido/kit find <words>` searches the installed components and `npx @revido/kit docs <Component>` prints one page. The CLI is now a real `bin`, and `add-recipe` finds the installed registry.
- The packaged skill includes `references/components.md`: every component, when to use it and when not to. It is also at `@revido/kit/skill/*`.
- Links in `llms.txt` and the component pages open on kit.revido.co. The `kitVersion` in the skill's examples always matches the package.

If your tests look for the `focus-visible:ring-3` class, a `dl` inside StatGroup tiles, or `role="progressbar"` on CommandLoading, update them. `label` on CommandLoading is now the text shown without children, not an accessible name.
