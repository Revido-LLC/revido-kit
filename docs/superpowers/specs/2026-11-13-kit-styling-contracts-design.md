# Kit styling contracts: restyle lint rule and the variants it points to

Date: 2026-11-13. Status: design, awaiting approval.

## Intent

Apps should style Kit components through props the Kit owns, not by passing
classes that override a component's colour, type, padding, height or shape
from outside. Two reasons:

- **Consistency:** outside overrides drift from the design and survive
  redesigns as a long tail of regressions (Linear's main pain before StyleX).
- **Agents:** an open `className` lets generated code look right while
  bypassing the design system. A lint message that names the right prop
  is something an agent can act on.

We take the idea behind StyleX's typed style props (explicit styling
contracts) without adopting StyleX: the Kit is a published library on
Tailwind v4, and StyleX would force every consumer onto Babel instead of
Next's SWC compiler.

## Evidence (revido-app `origin/staging`, 2026-11-13)

A TypeScript-AST scan of every TSX file that imports Kit components,
directly from `@revido-llc/kit` or through revido-app's 11 pure re-export
files in `apps/web/src/components/ui/` (`button`, `card`, `label`,
`input`, `badge`, `avatar`, `checkbox`, `radio-group`, `slider`, `switch`,
`textarea`):

- 6,880 Kit elements; 2,718 (40%) receive `className`.
- 2,256 of those (83%) contain more than placement (margin, width,
  grid/flex placement, position, alignment). By group: colour about
  1,290 uses, height 863, padding/gap 784, shape 192, type 190.
- Arbitrary values (`w-[37px]`) on Kit components: about 15, mostly
  legitimate (`grid-cols-[…]`, `data-[…]:` variants). The existing
  `kitEslint` restrictions already cover arbitrary colours, z-index and
  px/rem sizes. **No new arbitrary-value rule is needed.**
- Repeated overrides that a prop should own:

| Component | Override | Uses | Prop it becomes |
|---|---|---|---|
| Card | `p-3` / `p-4` / `p-5` / `p-6` | 164 | `padding` |
| Label | `text-muted-foreground` (often with `text-body`) | 204 | `tone`, `size` |
| Button | `text-muted-foreground` (mostly with `hover:text-foreground`) | 174 | `variant="quiet"` |
| Input | `h-7` (15), `h-8` (41, already the default), `h-9` (18) | 74 | `size` (FieldSize) |

Many other Button overrides restate options that already exist (`h-7` is
`size="sm"` or `"icon-sm"`, `rounded-full` is the default pill shape). The
lint message for those names the existing prop.

## Goals

1. A lint rule, shipped in `@revido-llc/kit/eslint` and enabled by
   `kitEslint()`, that reports classes passed to Kit components which
   override what the component owns, and allows placement.
2. Each report names the prop to use when one exists.
3. New props for the four repeated overrides above.
4. A gradual path: report as warnings by default, and let an app make
   individual components errors as it finishes migrating them.

## Non-goals

- Migrating revido-app call sites. That is app work, done afterwards,
  component by component.
- Narrowing `className` in the types or stripping classes at runtime.
- New arbitrary-value restrictions (the data shows no gap worth a rule).
- Wiring the rule into the MCP snippet validator (the data is exported
  so it can be done later).

## Anti-goals

- Breaking any app build on upgrade. The rule defaults to warnings, and
  the only type change (Input `size`) has no numeric callers in revido-app.
- False positives on placement. A rule that nags about `mt-4` or
  `w-full` will be disabled, and then it protects nothing.
- A second source of truth for tokens. Allowed and owned groups are
  expressed as utility prefixes, not token values.

## Approaches considered

- **A. Lint rule + variants (chosen by the user).** Enforcement in
  ESLint, migration targets as props. Nothing breaks; migration is
  incremental and measurable (warning counts).
- **B. Typed `className`** limited to placement classes. Type systems
  can't reliably validate composed class strings (`cn(...)`, template
  literals), and the strict form breaks about 2,180 call sites at once.
- **C. Runtime stripping** of owned classes. Overrides would silently stop
  working, with no signal to developers or agents. Rejected.

## Design

### 1. Rule `revido-kit/no-kit-restyle`

Plain JS in `eslint/` (the package ships it as JS + `.d.ts`), registered
as a local plugin `revido-kit` inside `kitEslint()`.

**Which elements:** JSX elements whose tag identifier is a named import
from a Kit import source, including aliased imports
(`import { Button as KitButton }`). Member expressions and namespace
imports are out of scope for v1.

Import sources are exact module specifiers: by default
`@revido-llc/kit` and `@revido-llc/kit/next`. A new `kitEslint()` option
`kitImportSources?: string[]` adds an app's pure re-export files (revido-app
passes its 11 `@/components/ui/*` shims). `uiImportHint` stays a message
hint and is never used for matching. Mixed files in an app's `ui/` folder
(`simple-select`, `dropdown-menu`, `chart`, …) are the app's own components
and are not listed.

**Which classes:** every static string inside the `className` attribute:
string literals, template-literal text, and string arguments nested in
calls (`cn`, `clsx`, conditionals, arrays, objects keys of `clsx`
objects). Dynamic values are ignored.

**Classification:** strip variant prefixes (`hover:`, `md:`,
`data-[…]:`, `group-hover:`, `[&_…]:`), `!` and a leading `-`, then match
the utility against groups:

- **Placement (always allowed):** margin (`m*`), width (`w`, `min-w`,
  `max-w`), flex/grid item (`grow`, `shrink`, `basis`, `self`,
  `justify-self`, `place-self`, `order`, `col-*`, `row-*` span/start/end),
  position (`absolute`, `relative`, `fixed`, `sticky`, `static`, `top`,
  `right`, `bottom`, `left`, `inset*`, `z`), display (`hidden`, `block`,
  `inline*`, `contents`), `sr-only`, `truncate`, `min-w-0`, `overflow*`,
  `text-left|center|right|start|end` (alignment), `scroll-m*`.
- **Owned groups (reported):**
  - `color`: `bg`, text colour, border colour, `ring`/`outline` colour,
    `fill`, `stroke`, `shadow` colour, `placeholder`, `decoration`,
    `opacity`.
  - `type`: text size, `font-*`, `leading`, `tracking`, case,
    `whitespace`, `break-*`, `line-clamp`.
  - `spacing`: padding, `gap*`, `space-*`.
  - `size`: `h`, `min-h`, `max-h`, `size`.
  - `shape`: `rounded*`, border width, `shadow` size, `ring` width.
- Anything unrecognised is allowed (no false positives on unknown
  utilities).

**Per-component allowances** (data in `eslint/restyle.js`, exported):

- Default: all owned groups reported.
- Containers whose children are free content (`Card`, `PopoverContent`/
  `Popover`, `TabPanel`, `Page` and similar layout regions) allow
  `gap`/`space-*` for child layout. `Card` padding is reported, with the
  `padding` prop as the hint.
- The Card parts (`CardHeader`, `CardContent`, `CardFooter`) allow padding
  and the divider classes `border-t`/`border-b`. Adjusting their rhythm
  (`CardContent pt-6` without a header) and adding a divider are the
  documented API: CardHeader/CardFooter style themselves off a passed
  `border-b`/`border-t`.
- `Skeleton` allows `size` and `shape` (sizing a placeholder is its API).
- `Icon`, `IconTile` and `StatusIcon` get **no** allowance: they already
  have `size` and `tone` props, so `size-5` / `text-*` overrides are
  reported with those props as hints.

The builder should finalise the container list from the component index;
the rule is that a component allows a group only when that group is
genuinely the caller's decision.

**Messages:** one report per element, listing the offending classes and,
when a hint matches, the prop to use. Hints are data (`RESTYLE_HINTS`),
for example:

- Card `p-3|p-4|p-6` → `padding="sm"|"md"|"lg"`
- Label `text-muted-foreground` → `tone="muted"`; `text-body` → `size="md"`
- Button `text-muted-foreground` with `hover:text-foreground` →
  `variant="quiet"`; `h-7` → `size="sm"` (or `"icon-sm"` for icon
  buttons); `rounded-full` → "already the default shape, remove it"
- Input `h-7` → `size="compact"`; `h-8` → "already the default"; `h-9`
  (18 uses) → "no 36px field size; use the default, or keep it with a
  disable reason". `FieldSize` heights follow the density tokens, so
  hints name the size, not pixels.
- Icon `size-*` → `size`; `text-*` colours → `tone`

Messages end with the escape hatch: `// eslint-disable-next-line
revido-kit/no-kit-restyle -- reason`.

**Severity and gradual adoption:** `kitEslint()` gains two options:

- `restyle?: "warn" | "error" | "off"` (default `"warn"`).
- `strictRestyle?: string[]`: component names whose reports are errors.

ESLint severity is per rule, so the rule is registered under two names
with the same implementation: `no-kit-restyle` (excludes the strict
components, uses `restyle`) and `no-kit-restyle-strict` (only the strict
components, always `"error"`).

### 2. New props

All follow existing Kit conventions (cva variants, `FieldSize`, docs in
JSDoc, examples and tests, regenerated manifest/docs).

- **Card `padding?: "none" | "sm" | "md" | "lg"`**: `p-3`, `p-4`, `p-6`;
  default `"none"` (today's behaviour). Documented as the alternative to
  `p-*` on raw children; CardHeader/CardContent rhythm unchanged.
- **Label `tone?: "default" | "muted"` and `size?: "sm" | "md"`**: `muted`
  uses the semantic tertiary text token (light-mode `muted-foreground`
  and `foreground-tertiary` are the same value; the builder checks dark
  mode and picks the token that matches today's override); `md` is
  `text-body`. Defaults keep today's look (`text-xs`, secondary).
- **Button `variant="quiet"`**: ghost with muted text that turns
  foreground on hover, same hover background as `ghost`, and the
  disabled-with-reason and pressed handling the other variants have.
- **Input `size?: FieldSize`** (`"md"` 32px default, `"compact"` 28px),
  replacing the native numeric `size` attribute in `InputProps`, matching
  Select, ComboBox, DatePicker, NumberField and SearchField.

### 3. Kit docs and examples must pass the rule

The examples feed `llms.txt` and the generated docs that agents copy, so
they must not teach overrides the rule reports. This change:

- runs the rule over the Kit's own `*.examples.tsx` files in a test, with
  the Kit's source as an import source, and fails on any report;
- rewrites examples that restyle Kit components (for example the
  restyled ghost Button, `CardContent className="text-2xl font-semibold"`,
  and `Input className="pl-8"` for a leading icon) to use props or the
  right component (SearchField for a leading search icon), or, where no
  prop exists, keeps the class with a disable comment and reason;
- updates JSDoc that recommends a reported class (Card's "`p-4` tiles"
  guidance points to `padding`).

### 4. Tests

- Rule tests with ESLint's `RuleTester`: allowed placement, each owned
  group reported, variant-prefixed classes, aliased imports, non-Kit
  components ignored, `cn()`/template/conditional extraction, hints in
  messages, per-component allowances, strict split.
- `kitEslint()` config tests: default warn, `restyle: "off"`,
  `strictRestyle` produces both rule entries.
- Component tests for each new prop (classes applied, defaults unchanged).
- Snapshot of the scan numbers is not a test; the builder may run the
  scan script once against revido-app to report before/after warning
  counts.

### 5. Release

One minor changeset (Input's `size` type changes; before 1.0 that is a
minor). Docs, manifest and examples regenerate via `pnpm build`.

## Decided

- Approach A (user).
- No new arbitrary-value rule (evidence).
- Warn by default with opt-in strict components (my call, from the
  "don't break builds" anti-goal).
- Input uses `FieldSize` and drops the native numeric `size` (my call,
  Kit convention, zero numeric callers found).
- Card padding steps `sm`/`md`/`lg` = `p-3`/`p-4`/`p-6` (my call; `p-5`
  callers move to the nearest step).
- Import sources via an explicit `kitImportSources` list of exact
  specifiers, not `uiImportHint` and not re-export resolution (my call,
  from the builder check: predictable and cheap, and mixed `ui/` files
  stay out).
- Card parts keep padding and `border-t`/`border-b` as allowed API; Kit
  examples are linted with the rule and rewritten where they restyle (my
  call, from the builder check).
- Icons get no allowance; their `size`/`tone` props are the hints (my
  call, from the builder check).
- No `"lg"` FieldSize for the 18 `h-9` Inputs; that would change six
  field components (my call, from the builder check).

## Left to the builder

- Exact container allow-list and icon component names.
- Token choice for Label `tone="muted"` in dark mode.
- Hint wording.
- Whether `RESTYLE_HINTS` lives beside `restrictions.js` or in its own
  module (export it from `@revido-llc/kit/eslint` either way).
