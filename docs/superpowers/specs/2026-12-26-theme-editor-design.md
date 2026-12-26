# Theme editor on kit.revido.co

Replaces the `/playground` page. The look was approved from four mock-ups (theme, one part, dark and light, use theme).

## Why

Tuning a Kit theme meant knowing which of about 40 values does what. The editor turns that around: you see a real app,
click the part you want to change, and get only the values that shape it. People and agents keep sharing one address.

## What it does

- **Stage:** a real screen or any Kit component, at its own window size, in light, dark, or both with a divider.
  Desktop or phone. "Before and after" puts the divider between the plain Kit and the theme.
- **Theme panel:** a few big choices: start from, brand color, grays, corners, depth, font, density. "All settings" holds
  every other theme value.
- **Part panel:** click a part and get its own values. Every other part that value changes gets a dashed outline.
- **Readable or not, always on screen:** one plain line, and for each problem a button that applies the nearest color
  that passes.
- **Undo and redo** with the name of the last change, from the keyboard too.
- **Use theme:** text for an agent, the `createTheme()` call, CSS, or JSON. **Share** copies the address.
- **Paste a theme:** a color, a playground link, `createTheme()` code, theme JSON, or CSS variables of another kit.
- **Phone:** the stage on top, the panel slides up from the bottom.

Not in it: accounts, saved themes on a server, a second look inside the Kit.

## Must keep working

Every address of the old page (`show, mode, compare, examples, bare, screen` and each theme path), `pnpm look`,
`[data-playground][data-ready=true]`, `[data-specimen]`, `[data-ignored]`. The packaged docs describe these, and the site
only deploys when its docs equal the published package, so those docs do not change here.

## Approaches

1. **The app in its own frame (chosen).** Real window size, so phone layouts, overlays and `100dvh` are real. The two
   sides of a divider are two frames. Costs a second page load for a split view.
2. The app inside the page in a theme scope. Simpler, but the phone view would show desktop layouts, and dialogs would
   cover the editor.

How a click finds its values:

1. **Measure it (chosen).** Change one theme value, compare the drawn styles of each part, put it back, all before the
   browser paints. It is right for every component, also new ones, without a list to maintain.
2. Read class names. Breaks on colors that reach a part through a variable or a parent.

## Parts

| File in `site/src/features/playground/` | Job |
|---|---|
| `model.ts` | Address ⇄ state, the list of theme values, look → theme. No React |
| `fonts.ts` | The fonts on offer and how an app loads each |
| `choices.ts` | The big choices and which one a look is closest to |
| `history.ts` | Undo and redo; one drag is one step |
| `readability.ts` | Contrast failures as plain problems with a fix |
| `import-theme.ts`, `export-theme.ts` | Pasted text → look; look → text |
| `trace.ts` | Which theme values change which part, measured in the page |
| `parts.ts` | Names of parts |
| `stage.tsx`, `stage-protocol.ts` | The page inside the frame, and its messages |
| `stage-frames.tsx` | Frames, scale, divider |
| `hover.ts` | No hover styles while parts can be chosen |
| `editor.tsx`, `panels.tsx`, `value-controls.tsx`, `theme-dialogs.tsx`, `screen-picker.tsx`, … | The editor itself |
| `specimen.tsx`, `playground.tsx` | `bare` and `screen` views, unchanged for scripts |

## Order of work

1. Model, choices, history, readability, import, export: unit tests first.
2. Stage page, messages, tracing: browser tests on the inbox (send button, sidebar item, badge).
3. Editor, panels, dialogs, phone layout, keyboard.
4. All old address tests still pass; new browser tests for each point under "What it does".
5. Look at it in light, dark, phone and with odd themes; review; ship.

## Easy to get wrong

- A slider drag must not fill the history or the browser's address quota.
- Measuring must leave no trace: no transition may start, and inline styles go back exactly.
- A half-typed color is not a change.
- Pasted code is read, never run.
- A frame that reloads must get the current theme again.
