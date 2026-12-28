# AGENTS.md

Guidance for coding agents in `@revido/kit`, the Revido design system: React Aria
components, Tailwind CSS v4 tokens and themes, plus the agent, compose and editor
surfaces. Read `.ds-context.md` for the enforced design rules and `site/AGENTS.md`
before touching the docs site.

- **Scope:** `@revido/kit` is strictly for app/SaaS UIs — do not add marketing-website primitives (heroes, pricing tables, testimonials, marketing banners).

## Repo layout

| Path | What lives there |
|---|---|
| `src/components/` | One folder per component: `<name>.tsx`, `<name>.examples.tsx`, `<name>.test.tsx`, `index.ts` |
| `src/tokens/` | Theme input, scales and contrast checks; `definitions.ts` is the token source |
| `src/agent/` | Agent actions, command validation, target adapters (`@revido/kit/agent`) |
| `src/compose/` | `PageSpec` types, validator, renderer, adapters (`@revido/kit/compose`) |
| `src/email/` | Transactional email layout and blocks, no React (`@revido/kit/email`) |
| `src/manifest/` | Prop policy, readiness rules and manifest schema code |
| `src/generated/` | Build output: docs, manifest, tokens, examples, `llms.txt` |
| `scripts/` | Build, docs, package and smoke entry points |
| `skills/` | Consumer AI skills shipped with the package |
| `site/` | The kit.revido.co Next.js site (has its own `AGENTS.md`) |

Other roots: `eslint/` (the `revido-kit` ESLint plugin), `e2e/` (Playwright),
`evals/` (Kit evals), `fonts/`, `docs/` and `playground/`.

## Hard rule: never hand-edit generated files

`src/generated/*` is written by `pnpm build` (tokens, then docs). Change the
source instead - `src/tokens/definitions.ts`, component examples, manifest
types - and regenerate. A hand edit is overwritten on the next build and fails
the guard tests.

`pnpm build` also writes the message table in `LOCALIZATION.md`, the component
picker in `skills/revido-kit/references/components.md` and the `kitVersion`
values in the skill. CI runs `pnpm check:generated` and fails when any of them
is out of date. `docs/automation.md` describes what is refreshed automatically.

The manifest is written more than once: `manifest.ts` is complete and only
`@revido/kit/manifest` loads it; `manifest.agent.ts`, `manifest.runtime.ts` and
`manifest.versions.ts` hold just what `AgentBridge`, `KitRenderer` and the
adapters read, so an app does not ship the rest. When one of those needs another
field, add it in `scripts/manifest/small-manifests.ts`.

## Core commands

| Command | Purpose |
|---|---|
| `pnpm build` | Regenerate tokens and docs into `src/generated/` |
| `pnpm check:generated` | Build, then fail if a committed generated file was out of date |
| `pnpm eval` | Check the agent eval tasks; `--agent=claude` runs them (spends model usage) |
| `pnpm build:docs` | Regenerate docs, manifest and `llms.txt` only |
| `pnpm typecheck` | `tsc --noEmit` for src and the build config |
| `pnpm test` | Vitest: component, token, boundary and guard tests |
| `pnpm build:package` | Build `dist/` for publishing |
| `pnpm look button badge --set radius.button=8 --mode both --compare` | Screenshots of components in any theme from this checkout |
| `pnpm smoke` | Pack, install in fresh Next.js and Vite apps, browser-check (~3 min) |
| `pnpm exec playwright test -c e2e/playwright.config.ts` | Browser tests; run `pnpm exec playwright install chromium webkit` once before |

## Look at what you change

After a change to how something looks, look at it: `pnpm look <slug…>` saves one PNG
per component to `site/.look/` (or `--out <folder>`) and prints each path. Add
`--examples` for every documented example, `--mode both`, `--width 390` for a phone,
`--set <createTheme path>=<value>` for a theme and `--compare` to put the default beside
it. `pnpm look inbox --screen --width 1440` shows one screen at full window size, without a
box around it. It uses the site's dev server, or starts one. `--url https://kit.revido.co` shows the
released Kit. The same view for people is `/playground` on the site; its address holds
the whole view (`site/src/features/playground/model.ts`). A new theme value belongs there too.

## Package subpaths

| Import | Use for |
|---|---|
| `@revido/kit` | UI components, providers, `Icon`, `Toaster`/`toast` |
| `@revido/kit/tokens` | `createTheme`, `revidoTheme`, token renderers |
| `@revido/kit/manifest` | `manifest`, `getComponent`, manifest types |
| `@revido/kit/agent` | `AgentBridge`, `defineAgentActions`, `useAgentTarget`, validation |
| `@revido/kit/compose` | `PageSpec` validation, `KitRenderer`, `composePage` |
| `@revido/kit/email` | `renderEmail` and the email blocks for servers |
| `@revido/kit/editor` | Optional rich-text editor (peer dependencies) |
| `@revido/kit/map` | Optional Google Maps entry (no extra package; needs a key) |
| `@revido/kit/next` | Next.js client adapter (`NextKitProvider`) |
| `@revido/kit/next/font` | Server-only `revidoFont` |
| `@revido/kit/eslint` | `kitEslint()` config and restyle rules |

## Checklist: adding a Kit component

1. Create `src/components/<name>/` with `<name>.tsx`, `<name>.examples.tsx`,
   `<name>.test.tsx` and `index.ts` (exports this folder only).
2. Base interactive parts on React Aria; style with Kit tokens only (no palette
   colours, hex, arbitrary px or `dark:` variants). Follow `CONTRIBUTING.md`.
3. Register the folder once in `src/components/index.ts`
   (`export * from "./<name>";`).
4. Run `pnpm build` so docs, the manifest and `llms.txt` include it.
5. Run `pnpm test` and `pnpm typecheck`; keep the guard tests green
   (`spacing`, `size`, `position`, `layers`, `logical-direction`,
   `consistency-guard`, `examples-restyle`).

## Checklist: adding an agent target

1. Declare portable actions with `defineAgentActions("<Component>", { ... })`;
   every action needs a constrained JSON schema, `kind`, `risk`, `reversible`
   and `describe`.
   It lives next to the component, in `<name>.actions.ts`.
2. Write the adapter in its own file, `src/agent/targets/<name>.tsx`, and export
   it from `src/agent/targets/index.ts` and `src/agent/index.ts`.
3. Register the mounted identity with
   `useAgentTarget(<name>Actions, instanceId, { target, version, actions })`.
   Pass the declaration, not the component name: TypeScript then checks the
   action names and the arguments of every handler.
4. Verify readiness in `src/generated/agent-readiness.md` (regenerate with
   `pnpm build:docs`): `agent-actionable` requires the declared action, target
   adapter, documented props and examples, keyboard guidance and a valid
   candidate tree.
5. Run `pnpm test` (includes `src/manifest/readiness.test.ts`) and document the
   action in the component's examples.

## More context

- `.ds-context.md` - design rules and the guard test that enforces each one.
- `site/AGENTS.md` - Next.js and docs-site rules.
- `CONTRIBUTING.md` - the full component contract.
- `skills/revido-kit/SKILL.md` - how consumer agents use the Kit.
