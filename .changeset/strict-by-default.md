---
"@revido/kit": minor
---

**Breaking: wrong use of the Kit is an error.** What was a warning now stops the type check, the lint and the build.

- **Types.** Fields, groups of choices, checkboxes, switches and icon buttons need a name. `value`, `isSelected`, `isOpen` and the like need their handler, or the `default…` prop. `errorMessage` needs `isInvalid`, `disabledReason` needs `disabled`, and `target` or `download` on a `Button` needs `href` and `reloadDocument`. Props that a component does not have are refused. The error says what to add. The exported `…Props` types are unchanged, so a component of your own that hands on its props still works.
- **Lint.** The title of a drawer or a row no longer counts as the name of the buttons and fields inside it, so `no-misuse` finds more. `restyle`, `margins`, `cutOffButtons`, `ownParts` and `misuse` of `kitEslint` are `"error"` by default. Set one to `"warn"` to keep it as it was.
- **Build.** `revido init` puts `revido check` in front of the `build` script, and `revido check` says so when the build does not run it.
- **Exceptions.** An `eslint-disable` comment for a rule of the Kit needs its reason after `--`. Without it, `revido check` reports the comment.
- **JSON pages.** `validateSpec` refuses an element that misses what it needs, with the code `incomplete`.

To upgrade: run `npx @revido/kit upgrade` on a clean git tree, which makes the repairs that have one answer. Then fix what your type check reports. Fix the lint findings that are left, or accept today's with `npx @revido/kit check --save`; when your CI runs ESLint itself, `upgrade` prints the command that accepts them there.

Three things that were right before need another form:

- A `<label>` around a `Checkbox` or `Switch`: put the words inside it, `<Checkbox>Billable</Checkbox>`.
- Hidden text in an icon button: use `aria-label`.
- One of two components in a variable, `const Picker = long ? ComboBox : Select`: TypeScript cannot join them. Write both elements, `long ? <ComboBox … /> : <Select … />`.
