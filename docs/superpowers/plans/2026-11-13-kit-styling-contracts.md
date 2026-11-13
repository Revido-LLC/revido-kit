# Kit Styling Contracts Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a `revido-kit/no-kit-restyle` lint rule in `kitEslint()` that reports classes overriding what a Kit component owns, plus the four props its messages point to (Card `padding`, Label `tone`/`size`, Button `variant="quiet"`, Input `size`).

**Architecture:** An import-free data module (`eslint/restyle.js`) classifies Tailwind classes into placement or owned groups and holds per-component allowances and hints. A plain-JS ESLint rule (`eslint/no-kit-restyle.js`) finds JSX elements imported from Kit sources, extracts static class strings from `className`, and reports owned classes using that module. `kitEslint()` registers the rule twice (normal and strict) so apps can escalate migrated components. Components gain cva variants following existing patterns, and the Kit's own examples are linted by the rule in a test.

**Tech Stack:** ESLint 9 flat config (custom rule, `RuleTester`), plain JS with hand-written `.d.ts` in `eslint/`, React 19 + class-variance-authority, Vitest + Testing Library, Changesets.

**Spec:** `docs/superpowers/specs/2026-11-13-kit-styling-contracts-design.md`

## Global Constraints

- Branch `feat/kit-styling-contracts` from `origin/staging`; worktree `/Users/rodrig/Documents/GitHub/revido-kit-record-header-threshold`.
- `eslint/*.js` stays plain ESM JavaScript with a matching hand-written `.d.ts`; `eslint/restyle.js` imports nothing (agent tooling loads it without ESLint).
- Default severity of `no-kit-restyle` is `"warn"`; strict components are always `"error"`.
- Default Kit import sources: exactly `@revido-llc/kit` and `@revido-llc/kit/next`. `uiImportHint` is never used for matching.
- An import source ending in `*` is a prefix match (`"../*"` matches `../card/card`); all others are exact.
- Placement is never reported; unknown utilities are never reported.
- Existing component defaults render exactly as today (no visual change without the new props).
- Card padding: `none` (default, no class) / `sm` `p-3` / `md` `p-4` / `lg` `p-6`.
- Input `size` is `FieldSize` (`"md" | "compact"`, from `src/components/field/field.tsx`), default `"md"`; it replaces the native numeric `size` in `InputProps`.
- One changeset, `minor`, for `@revido-llc/kit`.
- Run `pnpm build` after component or JSDoc changes so generated manifest/docs/examples stay in sync (the test suite checks them).

## Review Focus

1. Variant-prefixed, important and negative classes (`hover:text-foreground`, `md:p-4`, `[&_svg]:size-4`, `!p-0`, `-mt-2`): classified by their base utility; `-mt-2` is placement.
2. The overloaded `text-*` family: `text-xs`, `text-2xs`, `text-body` are type; `text-muted-foreground`, `text-primary-text` are colour; `text-left|center|right|start|end` are placement.
3. The overloaded `border*` family: `border`, `border-2`, `border-t`, `border-x-0` are shape; `border-border`, `border-primary`, `border-t-primary` are colour.
4. A component named like a Kit one but imported elsewhere (app's own `Select` from `@/components/ui/simple-select`, a local `function Card()`), or not imported at all: never reported.
5. Non-static or unusual `className` values (`className={x}`, `cn(isOn && "p-4", { "bg-card": y })`, template literals with expressions, `{...props}` spreads): static strings are checked, dynamic parts ignored, never a crash.

Each line has a test in Task 1 (lines 1–3) or Task 2 (lines 4–5).

---

### Task 1: Class classifier, allowances and hints (`eslint/restyle.js`)

**Files:**
- Create: `eslint/restyle.js`, `eslint/restyle.d.ts`
- Modify: `package.json` (add `./eslint/restyle` to `exports` and `publishConfig.exports`, same shape as `./eslint/restrictions`), `src/package.test.ts` (assert the new entry like the restrictions one)
- Test: `src/eslint-restyle.test.ts`

**Interfaces:**
- Produces:
  - `type RestyleGroup = "color" | "type" | "spacing" | "size" | "shape"`
  - `baseUtility(token: string): string`: strips variant prefixes (anything up to the last top-level `:` outside `[...]`), a leading `!`, and a leading `-`.
  - `classifyClass(token: string): RestyleGroup | "placement" | null` (`null` = unknown, never reported)
  - `COMPONENT_ALLOWANCES: Record<string, { groups?: RestyleGroup[]; classes?: string[] }>`
  - `RESTYLE_HINTS: Array<{ component: string; match: RegExp; hint: string }>` (`match` tests the base utility)
  - `findRestyle(component: string, classes: string[]): { classes: string[]; hints: string[] } | null`: the owned, non-allowed classes (original tokens, deduped, in order) and the distinct hints matching them; `null` when none.

- [ ] **Step 1: Write the failing tests** in `src/eslint-restyle.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { baseUtility, classifyClass, findRestyle } from "../eslint/restyle.js";

describe("classifyClass", () => {
  it.each([
    ["mt-4", "placement"], ["-mt-2", "placement"], ["md:w-full", "placement"], ["col-span-2", "placement"],
    ["text-left", "placement"], ["sr-only", "placement"], ["truncate", "placement"], ["absolute", "placement"],
    ["text-muted-foreground", "color"], ["hover:text-foreground", "color"], ["bg-card", "color"],
    ["border-border", "color"], ["border-t-primary", "color"], ["opacity-50", "color"],
    ["text-xs", "type"], ["text-2xs", "type"], ["text-body", "type"], ["font-medium", "type"], ["uppercase", "type"],
    ["p-4", "spacing"], ["!p-0", "spacing"], ["gap-1.5", "spacing"], ["space-y-3", "spacing"],
    ["h-7", "size"], ["size-5", "size"], ["[&_svg]:size-4", "size"],
    ["rounded-full", "shape"], ["border", "shape"], ["border-2", "shape"], ["border-t", "shape"], ["shadow-none", "shape"],
    ["group", null], ["cursor-pointer", null], ["transition-colors", null],
  ] as const)("%s → %s", (token, group) => expect(classifyClass(token)).toBe(group));

  it("strips variants, important and negative prefixes", () => {
    expect(baseUtility("data-[state=open]:hover:!-mt-2")).toBe("mt-2");
    expect(baseUtility("[&_svg]:size-4")).toBe("size-4");
  });
});

describe("findRestyle", () => {
  it("reports owned classes with hints and ignores placement", () => {
    expect(findRestyle("Label", ["mt-2", "text-muted-foreground", "text-body"])).toEqual({
      classes: ["text-muted-foreground", "text-body"],
      hints: ['tone="muted"', 'size="md"'],
    });
    expect(findRestyle("Button", ["w-full", "ml-auto"])).toBeNull();
  });
  it("applies per-component allowances", () => {
    expect(findRestyle("Skeleton", ["h-4", "w-32", "rounded-full"])).toBeNull();
    expect(findRestyle("CardContent", ["pt-6"])).toBeNull();
    expect(findRestyle("CardHeader", ["border-b", "pb-4"])).toBeNull();
    expect(findRestyle("CardHeader", ["bg-muted"])?.classes).toEqual(["bg-muted"]);
    expect(findRestyle("Card", ["space-y-3"])).toBeNull();
    expect(findRestyle("Card", ["p-4"])).toEqual({ classes: ["p-4"], hints: ['padding="md"'] });
    expect(findRestyle("Icon", ["size-5", "text-muted-foreground"])?.hints).toEqual(["the size prop", "the tone prop"]);
  });
  it("names existing options for restated classes", () => {
    expect(findRestyle("Input", ["h-8"])?.hints).toEqual(["h-8 is already the default height; remove it"]);
    expect(findRestyle("Button", ["rounded-full"])?.hints).toEqual(["rounded-full is already the default shape; remove it"]);
  });
});
```

- [ ] **Step 2: Run** `pnpm vitest run src/eslint-restyle.test.ts`. Expected: FAIL (module not found).

- [ ] **Step 3: Implement `eslint/restyle.js`** and its `.d.ts` with the interfaces above.
  - Groups by base-utility prefix, as listed under "Classification" in the spec.
  - Check placement first.
  - For `text-*`, test the alignment set, then the type sizes (`xs|sm|base|lg|xl|[2-9]xl|2xs|body`), then fall back to colour.
  - For `border*`: `border`, `border-<n>`, `border-[trblxy]` and `border-[trblxy]-<n|0>` are shape; any other `border-*` is colour.
  - Allowances:
    - `Card`, `Popover`, `PopoverContent`, `TabPanel`, `Page`, `PageInset`, `DialogBody`, `SheetBody`: `classes` covering `gap-*`/`space-*` (match on prefix).
    - `CardHeader`, `CardContent`, `CardFooter`: `groups: ["spacing"]`, `classes: ["border-t", "border-b"]`.
    - `Skeleton`: `groups: ["size", "shape"]`.
  - Hints, keyed by component:
    - Card `p-3|p-4|p-6` → `padding="sm"|"md"|"lg"`, and `p-5` → `padding="md" or "lg"`.
    - Label `text-muted-foreground|text-foreground-tertiary` → `tone="muted"`, and `text-body` → `size="md"`.
    - Button: `text-muted-foreground` → `variant="quiet"`; `h-7` → `size="sm" (or "icon-sm")`; `h-6` → `size="xs" (or "icon-xs")`; `rounded-full` → the "already the default shape" text.
    - Input: `h-7` → `size="compact"`; `h-8` → the "already the default height" text; `h-9` → `no 36px field size; use the default or keep it with a disable reason`.
    - `Icon|IconTile|StatusIcon`: `size-*` → `the size prop`, and `text-*` colour → `the tone prop`.

- [ ] **Step 4: Run** `pnpm vitest run src/eslint-restyle.test.ts src/package.test.ts`. Expected: PASS.

- [ ] **Step 5: Commit** `feat(eslint): classify Kit restyle classes`.

### Task 2: The `no-kit-restyle` rule

**Files:**
- Create: `eslint/no-kit-restyle.js`, `eslint/no-kit-restyle.d.ts`
- Test: `src/eslint-no-kit-restyle.test.ts`

**Interfaces:**
- Consumes: `findRestyle` from Task 1.
- Produces:
  - `noKitRestyle: import("eslint").Rule.RuleModule` (default export).
  - Options: `[{ importSources?: string[]; only?: string[]; except?: string[] }]`; default `importSources` is the two Kit entries.
  - `messageId: "restyle"`. Message: `` `<Component>` owns {groups}: {classes}. {hint text} Placement classes (margin, width, position) are fine. If no prop fits, keep it with `// eslint-disable-next-line <rule> -- reason`. ``. The hint sentence reads "Use {hints joined by "; "}." and is omitted when there are no hints. The rule name in the message is the rule's own id (`context.id`), so the strict copy names itself.

- [ ] **Step 1: Write the failing tests** with ESLint's `RuleTester` (Vitest's `describe`/`it`), using `languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } }`:
  - **valid:**
    - `import { Button } from "@revido-llc/kit"; <Button className="mt-2 w-full" />`
    - a non-Kit `Button` (`from "./my-button"`) with `className="bg-red-500 p-4"`
    - a local `function Card(){}` then `<Card className="p-4" />`
    - `<Button className={cls} />`
    - `<Button {...props} />`
    - `<Skeleton className="h-4 w-32" />`
    - a source not in `only` when `only: ["Card"]`
    - a source in `except`
  - **invalid:**
    - `<Label className="text-muted-foreground text-body" />` reports once; the message includes `tone="muted"` and `size="md"`.
    - The aliased import `import { Button as KitButton }` with `className="text-muted-foreground hover:text-foreground"` reports and includes `variant="quiet"`.
    - `cn("mt-2", on && "p-4", { "bg-card": x })` on Card reports `p-4, bg-card`.
    - A template literal `` `p-4 ${x}` `` reports `p-4`.
    - `importSources: ["@/components/ui/card"]` with `import { Card } from "@/components/ui/card"` reports.
    - `importSources: ["../*"]` matches `from "../card/card"`.

- [ ] **Step 2: Run** `pnpm vitest run src/eslint-no-kit-restyle.test.ts`. Expected: FAIL.

- [ ] **Step 3: Implement the rule.**
  - Track named imports in `ImportDeclaration`, mapping local name to imported name, and use the imported name for allowances and hints.
  - On `JSXOpeningElement` with an identifier tag that is a tracked local, collect string literals and template quasis anywhere under the `className` attribute value, and split on whitespace.
  - Report on the attribute node.
  - Apply `only`/`except` to the imported name.

- [ ] **Step 4: Run** the test again. Expected: PASS.

- [ ] **Step 5: Commit** `feat(eslint): add no-kit-restyle rule`.

### Task 3: Wire the rule into `kitEslint()`

**Files:**
- Modify: `eslint/index.js`, `eslint/index.d.ts`, `src/package.test.ts`

**Interfaces:**
- Consumes: `noKitRestyle` from Task 2; `COMPONENT_ALLOWANCES`, `RESTYLE_HINTS`, `classifyClass`, `findRestyle` re-exported from Task 1.
- Produces: `KitEslintOptions` gains `restyle?: "warn" | "error" | "off"`, `strictRestyle?: string[]` and `kitImportSources?: string[]`. The base block gains plugin `"revido-kit": { rules: { "no-kit-restyle", "no-kit-restyle-strict" } }` and the rules below.

- [ ] **Step 1: Write failing tests** in the `kitEslint` describe:
  - **Defaults:** `kitEslint()[0].rules["revido-kit/no-kit-restyle"]` equals `["warn", { importSources: ["@revido-llc/kit", "@revido-llc/kit/next"], except: [] }]`, and there is no `-strict` entry.
  - **Strict and extra sources:** `kitEslint({ restyle: "error", strictRestyle: ["Card"], kitImportSources: ["@/components/ui/card"] })` yields:
    - `"revido-kit/no-kit-restyle": ["error", { importSources: [...defaults, "@/components/ui/card"], except: ["Card"] }]`
    - `"revido-kit/no-kit-restyle-strict": ["error", { importSources: same, only: ["Card"] }]`
  - **Off:** `restyle: "off"` sets the rule to `"off"`.
  - **End to end:** a `new ESLint({ overrideConfigFile: true, overrideConfig: kitEslint() })` `lintText` of a TSX snippet with `<Label className="text-muted-foreground" />` gives one warning with ruleId `revido-kit/no-kit-restyle`. Use `files: ["**/*.tsx"]`, and a parser for TSX if the default espree can't parse it. A `.jsx` filename with plain JSX is acceptable.

- [ ] **Step 2: Run** `pnpm vitest run src/package.test.ts`. Expected: FAIL.

- [ ] **Step 3: Implement** the options, plugin registration and re-exports in `index.js`. Mirror the types in `index.d.ts`.

- [ ] **Step 4: Run** `pnpm vitest run src/package.test.ts src/eslint-*.test.ts && pnpm typecheck`. Expected: PASS.

- [ ] **Step 5: Commit** `feat(eslint): enable no-kit-restyle in kitEslint with strict components`.

### Task 4: Card `padding`

**Files:** Modify `src/components/card/card.tsx`, `card.test.tsx`, `card.examples.tsx` (add one example), `card.examples.test.tsx` if it counts examples.

**Interfaces:** Produces `CardProps.padding?: "none" | "sm" | "md" | "lg"`, a `cardVariants` variant `padding` (default `"none"`), and `data-padding` on the element.

- [ ] **Step 1: Failing test:** `render(<Card padding="md">x</Card>)` has class `p-4` and `data-padding="md"`. `sm` gives `p-3` and `lg` gives `p-6`. The default has no `p-*` class.
- [ ] **Step 2: Run** `pnpm vitest run src/components/card`. Expected: FAIL.
- [ ] **Step 3: Implement** the variant. Update the Card JSDoc: replace the "`p-4` tiles" guidance with `padding`, and keep the parts' rhythm text.
- [ ] **Step 4: Run** `pnpm vitest run src/components/card`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(card): add padding prop`.

### Task 5: Label `tone` and `size`

**Files:** Modify `src/components/label/label.tsx`, `label.test.tsx`, `label.examples.tsx`.

**Interfaces:** Produces `LabelProps.tone?: "default" | "muted"` (default `"default"`, today's `text-foreground-secondary`) and `LabelProps.size?: "sm" | "md"` (default `"sm"`, today's `text-xs`). `md` is `text-body`. `muted` is `text-foreground-tertiary`: check `src/generated/tokens.css` dark values. If `--muted-foreground` and `--foreground-tertiary` differ in dark mode, use `text-muted-foreground` to match what apps pass today, and say so in the JSDoc. Both apply to the native `<label>` and the React Aria branch, with `data-tone` and `data-size`.

- [ ] **Step 1: Failing tests:**
  - `tone="muted"` adds the chosen muted class and drops `text-foreground-secondary`.
  - `size="md"` adds `text-body` and drops `text-xs`.
  - Defaults are unchanged in both branches (`htmlFor` and React Aria).
- [ ] **Step 2: Run** `pnpm vitest run src/components/label`. Expected: FAIL.
- [ ] **Step 3: Implement** by turning `labelStyles` into a cva with the two variants. Keep the existing base classes.
- [ ] **Step 4: Run** `pnpm vitest run src/components/label`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(label): add tone and size props`.

### Task 6: Button `variant="quiet"`

**Files:** Modify `src/components/button/button.tsx`, `button.test.tsx`, `button.examples.tsx` and `button.examples.test.tsx` (the variant matrix currently asserts 6 variants and 24 cells; it becomes 7 and 28 if the matrix lists all variants).

**Interfaces:**
- `variant: "quiet"` uses the class string `"text-foreground-tertiary hover:bg-background-hover hover:text-foreground pressed:bg-background-active"`. Use `text-muted-foreground` instead if Task 5 chose it, so the two match.
- Add entries to `EXPLAINED_DISABLED_HOVER` (`aria-disabled:hover:bg-transparent aria-disabled:hover:text-foreground-tertiary`) and `EXPLAINED_DISABLED_PRESSED_HOVER` (`aria-disabled:hover:bg-background-active`).
- Add it to the `aria-pressed` compound variant list.

- [ ] **Step 1: Failing test:** `<Button variant="quiet">Edit</Button>` has `data-variant="quiet"` and the muted and `hover:text-foreground` classes. A disabled-with-reason quiet button keeps its resting colours on hover.
- [ ] **Step 2: Run** `pnpm vitest run src/components/button`. Expected: FAIL.
- [ ] **Step 3: Implement** the variant and add it to the examples matrix.
- [ ] **Step 4: Run** `pnpm vitest run src/components/button`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(button): add quiet variant`.

### Task 7: Input `size: FieldSize`

**Files:** Modify `src/components/input/input.tsx`, `input.test.tsx`, `input.examples.tsx`.

**Interfaces:** `InputProps = Omit<ComponentProps<"input">, "size"> & { size?: FieldSize }`. `"compact"` swaps `h-control` for `h-control-compact` and `text-body` for `text-xs`. Match how Select/SearchField size their compact trigger: read `select.tsx` and follow its classes. Set `data-size` on the input.

- [ ] **Step 1: Failing test:** the default has `h-control` and `data-size="md"`. `size="compact"` has `h-control-compact` and the same compact text class Select uses. `size` never reaches the DOM as a numeric attribute.
- [ ] **Step 2: Run** `pnpm vitest run src/components/input`. Expected: FAIL.
- [ ] **Step 3: Implement** it. Check that `text-field.tsx` and the other `Input` users compile, and that `pnpm typecheck` still passes.
- [ ] **Step 4: Run** `pnpm vitest run src/components/input && pnpm typecheck`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(input): add size prop (FieldSize)`.

### Task 8: Kit examples pass the rule

**Files:**
- Create: `src/examples-restyle.test.ts`
- Modify: whichever `src/**/*.examples.tsx` the test reports (about 16 files, about 34 elements before allowances), including their copyable `code` template strings, which `llms.txt` is generated from.

**Interfaces:** Consumes `noKitRestyle` and `findRestyle`.

- [ ] **Step 1: Write the test.** Use ESLint's `Linter` with a flat config that registers the rule with `importSources: ["./*", "../*"]` and TSX parsing (use the repo's TypeScript parser, or `typescript`'s transpiler to JSX first, if no ESLint TS parser is installed; do not add a dependency without need). Lint every `*.examples.tsx` under `src/`. Expect zero messages, and report `file:line message` on failure. Also lint the JSX inside each example's `code` string with the same rule: extract the template strings with `typescript` and wrap each one in a fragment, so copyable snippets follow the same contract.
- [ ] **Step 2: Run** `pnpm vitest run src/examples-restyle.test.ts`. Expected: FAIL, with the list of offenders.
- [ ] **Step 3: Rewrite offenders.**
  - Use the new props, or the right component (SearchField for a leading search icon).
  - Remove restated defaults.
  - Where no prop exists and the class is intended, add `// eslint-disable-next-line revido-kit/no-kit-restyle -- <reason>` in the JSX. Snippet strings get the same fix, never a disable comment.
  - Update any example tests whose assertions change.
- [ ] **Step 4: Run** `pnpm build && pnpm vitest run src/examples-restyle.test.ts src/components`. Expected: PASS.
- [ ] **Step 5: Commit** `docs(examples): follow the Kit styling contract`.

### Task 9: Changeset and full verification

**Files:** Create `.changeset/kit-styling-contracts.md` (`"@revido-llc/kit": minor`). It describes the rule and its options, the four props, and the Input `size` type change.

- [ ] **Step 1: Run** `pnpm build`. Expected: generated docs, manifest and examples are updated and `git status` shows them; a second run reports "up to date".
- [ ] **Step 2: Run** `node --test scripts/ci-policy.test.mjs && pnpm typecheck && pnpm test`. Expected: all pass.
- [ ] **Step 3: Run** `pnpm smoke --no-browser`. Expected: "the packed Kit works in Next.js and Vite".
- [ ] **Step 4: Commit** `chore: changeset for Kit styling contracts` with the generated files.
