# AI page generation for kit.revido.co — design

Date: 2026-11-18. Status: ready for planning (owner decisions recorded below; the implementer writes the plan). Spans `Revido-LLC/revido-kit` (site) and
`Revido-LLC/revido-kit-builder` (private builder Worker).

## Intent and why

`kit.revido.co/build` should be the best possible first impression of the Kit. A
visitor describes a page, gets a polished, custom-looking page built from real Kit
components, and then **takes it into their own AI coding agent** (Cursor, Claude Code,
Lovable, etc.) to keep iterating. The site is a showcase and a handoff, not an app builder.

Two audiences, one flow:

- **Developers evaluating the Kit** judge whether the output is real, good-looking, and
  something they would trust in their codebase (idiomatic Kit JSX that installs and runs).
- **Vibecoders** judge speed and "wow", and whether they can keep going in the tool they
  already use.

Success one month out is measured by handoffs: of the pages generated, how many end with the
agent prompt copied, the code downloaded, or the install command copied; how many anonymous
visitors convert to a magic-link sign-in; and spend per day staying inside the caps.

## Goals

- A generated page that looks custom and excellent, built only from real Kit components.
- A handoff package: an agent prompt, downloadable real Kit JSX code, and the exact install command.
- Two tiers: anonymous (cheap model, bot protection, no login) and signed-in via emailed
  magic link (strong model).
- One great first draft plus a few quick tweaks on the site; deeper iteration happens in the
  user's own tool.
- Hard bounds on cost and abuse, with a kill switch.

## Non-goals

- Competing with Lovable as an app builder: no multi-page apps, backends, data, auth for the
  generated app, or deployment.
- Full chat-based refinement on the site (explicitly rejected in favor of handoff).
- Saved projects or history beyond the existing 7-day share link.

## Anti-goals (failure even if it technically works)

- Cheap-tier output that embarrasses the Kit in front of developers.
- Model-written code touching the site's origin, cookies, storage, or network.
- Runaway spend, or a public endpoint that becomes a free general-purpose model proxy.
- Exported code that does not install and run on the exact Kit version the site documents.

## Constraints

- Kit version lockstep: the site accepts the Studio only when the builder's `kitVersion`
  equals the site's kit version (see `docs/releases.md`). Generated code and the export must
  pin that exact version (`KIT_VERSION` in the builder's `composer/contract.ts`).
- Architecture today: static Next export + site Worker -> service binding -> private builder
  Worker. The builder has a Durable Object admission coordinator (leases, micro-USD
  reservations, provider attempts and receipts), a D1 share store (7-day TTL), and signed
  session-cookie plus hashed-IP identity. There is currently no bot protection and no login.
- Today's generator composes only 13 hand-made catalog types from fixed candidates; the Kit
  publishes a generated catalog of 264 components (`src/generated/catalog/json-render.json`,
  1.3 MB), useful as reference material for prompts but too large to send whole.
- Today's export is a Vite project that renders `page.json` through a small runtime. It must
  become plain Kit JSX.
- The repository's production builder config pins `GENERATION_ENABLED=false`, while the live
  production builder reports generation enabled. This must be resolved deliberately before
  release (see Open decisions).
- Provider keys, Turnstile secrets, and email credentials never reach the browser.

## Approaches considered

1. **Stretch the curated catalog.** Safe and cheap, but a low ceiling; stays template-like.
2. **Validated spec over the full catalog, deterministic JSX export.** Safe and idiomatic, no
   generated code running in browsers; costs a retrieval layer and an exporter. This was the
   builder's recommendation.
3. **Model writes JSX directly, rendered in a sandboxed iframe (Lovable-style).** Highest
   ceiling and "wow"; costs sandboxing, validation, and a larger abuse and cost surface.

**Chosen by the product owner: approach 3.** Approach 2 remains the fallback if the sandbox
or validation cost proves too high.

## Design

### Pipeline (builder's call, proposed)

1. Request passes admission: tier, identity, bot check, quota, spend reservation.
2. The tier's model writes a single `Page.tsx` component. Prompt context: the user's idea, a
   compact Kit reference built from the generated catalog (a relevant subset per request,
   chosen by retrieval over component descriptions), the Kit rules from `site/AGENTS.md`
   (spacing, layers, direction, positioning, sizing, styling contract), and 2-3 gold
   examples.
3. Static validation on the server, before anything is shown: parse to an AST; imports limited
   to an allow-list (`@revido-llc/kit`, `react`, `lucide-react`, `motion`); reject `eval`,
   `Function`, dynamic `import()`, `fetch`/`XMLHttpRequest`/`WebSocket`, DOM globals
   (`document`, `window`, `localStorage`, `parent`, `top`), `dangerouslySetInnerHTML`, external
   URLs other than `data:` images, size and node-count limits. Transpile with a fixed toolchain.
4. Up to two bounded repair attempts feed validator and compile errors back to the model.
5. Stream progress to the browser ("choosing components", "laying out", "polishing") and render
   the finished page; render partial code only when it parses.

### Sandboxed preview

- The preview is an iframe with `sandbox="allow-scripts"` and **no** `allow-same-origin`, served
  from a separate origin (for example `sandbox.kit.revido.co`) or an opaque-origin `srcdoc`.
- Strict CSP inside it: `default-src 'none'`; scripts from the pre-built Kit runtime bundle and
  the transpiled module only; `connect-src 'none'`; images `data:` only.
- No cookies, storage, or network. The parent and the frame exchange only typed `postMessage`
  messages (render, error, resize). Runtime errors are caught by an error boundary and reported
  back, and they count toward the repair loop on the server-side render check.
- The pre-built runtime bundle is Kit plus React at `KIT_VERSION`; generated code is data to it.

### Tiers

| | Anonymous | Signed in (magic link) |
|---|---|---|
| Identity | signed session cookie + hashed IP (today's) | session bound to a verified email |
| Bot protection | Cloudflare Turnstile, verified server-side per generation | Turnstile at sign-in request |
| Model | cheap model (`MODEL_ANON`) | strong model (`MODEL_AUTH`) |
| Daily limit per identity | proposed: 3 generations or tweaks | proposed: 10 |
| Global daily spend cap | proposed: $5 | proposed: $25 |

Cap hit behavior: generation stops for that tier, the page says so plainly, and anonymous
visitors are offered sign-in for the better tier. Spend uses the existing admission
coordinator's reservations; a kill switch (`GENERATION_ENABLED`) is honored per tier.

### Magic-link sign-in

- Email entered -> single-use token (random, only its hash stored in D1, 15-minute expiry) sent
  through Resend from a Revido-domain sender -> verify endpoint sets a signed `__Host-` session
  cookie bound to a user record.
- Rate-limit sends per IP and per email; same response whether or not the email exists; no
  passwords. Token consumed on first use.
- Builder implements this in the private Worker; the site only renders the form and the
  signed-in state.

### Models

- Model ids are configuration, selected by evaluation, not hardcoded: extend the builder's
  existing private quality harness with a code-generation corpus (about 50 prompts across
  dashboards, tables, forms, settings, marketing, empty states).
- Ship gates per tier: compile-and-render rate, validator pass rate, and a reviewed visual
  sample. The anonymous tier must clear a quality floor; if no cheap model does, the anonymous
  tier falls back to curated starting points plus the Kit's existing examples rather than
  shipping weak output.

### Handoff package

Shown next to the preview after generation:

1. **Copy prompt for your agent.** Markdown containing the user's intent, the page code, the
   exact install command, the Kit rules (derived from `site/AGENTS.md`), and instructions to
   iterate in place.
2. **Download code.** A Vite + React + Tailwind project with the generated JSX in `src/App.tsx`,
   `@revido-llc/kit` pinned to `KIT_VERSION`, and a short README. This replaces today's JSON
   runtime starter.
3. **Copy install command** pinned to the version.
4. Ship the Kit rules inside the npm package (an `AGENTS.md`/`KIT_AGENT_RULES.md` in `files`)
   so any agent in the user's project learns the rules from `node_modules`.

Quick tweaks on the site: a small fixed set (for example "make it denser", "dark mode",
"add a table") re-run generation with the previous code as context, within the same quota.

### Sharing

Share links keep their 7-day TTL and store code plus `KIT_VERSION`; shared code is re-validated
and rendered only in the same sandbox on load.

### Analytics

Privacy-respecting product events: `generate_started/succeeded/failed` by tier,
`prompt_copied`, `code_downloaded`, `install_copied`, `signin_requested/verified`, `cap_hit`.
No prompt text or generated code in analytics.

### Rollout

Per-tier flags, staging first, then production released in lockstep with the site (builder
then site, back to back). Existing curated generator stays as the fallback until the new
pipeline passes its gates.

## Security and testing

- Sandbox escape tests: generated code attempts `fetch`, cookie and storage reads,
  `parent`/`top` access, navigation, `postMessage` abuse, and network via CSS or images.
- Validator fuzzing with hostile and obfuscated inputs; allow-list enforced on the AST, never on
  strings.
- Admission tests: bot token replay, quota races, cap exhaustion, kill switch.
- Magic link: token reuse, expiry, enumeration, send-rate abuse.
- Exported project is built in CI (`npm install && npm run build`) against the published kit
  for every release of the Kit.
- Site e2e: generate, hand off, copy prompt, download, sign in (with a stubbed mailer).

## Calls made after the builder check (builder's calls, not agreed with the product owner)

- **Ship gates.** Gold examples (3) are written by the builder and reviewed by the product
  owner. Thresholds on the 50-prompt corpus: signed-in tier compiles and renders at 95% or
  better and passes the validator at 98% or better; anonymous tier 85% and 95%. The product
  owner reviews a sample of 20 pages per tier before launch. The curated-starting-points
  fallback for the anonymous tier is built as a parallel track from the start, not as a
  contingency, because it is cheap and the cheap model may not clear the bar.
- **Infrastructure lead time.** The plan front-loads the requests that have external lead
  time: Resend sender domain and DNS, the sandbox origin and its Cloudflare route, and the
  Turnstile site key. Until they exist, magic-link e2e uses a stubbed mailer and the
  origin-isolation tests run against a local second origin.
- **Sharing and moderation.** Only signed-in users can create share links (anonymous users
  keep preview, copy and download). Shared pages are `noindex` and `no-referrer`, the existing
  revoke token is the takedown path, and the model provider's built-in safety is the only
  output filter in v1; a dedicated classifier is out of scope unless abuse appears.
- **Analytics.** Events go to PostHog (the organization already has it) using cookieless,
  anonymous distinct ids with no prompt text or code. Anonymous and signed-in events are linked
  only at sign-in and only for users who sign in, so no consent banner is needed for the
  anonymous tier. Revisit if counsel disagrees.
- **Interim state of live generation.** Until the new pipeline passes its gates, nothing changes
  on live production: today's generator keeps its existing session and IP daily cap and
  spend reservations. The new pipeline ships behind per-tier flags and replaces it only after
  passing staging.

## Decisions made by the product owner (2026-11-18)

- **Generation is always on in production.** It is not to be switched off during this work or
  by a release. Consequence: the builder's production release pipeline currently hard-codes
  the opposite (`wrangler.production.jsonc` sets `GENERATION_ENABLED=false`,
  `scripts/production-release-config.ts` enforces it, and `production-release.yml` requires the
  typed acknowledgement "DISABLE GENERATION"). That workflow has never run; live production was
  deployed some other way. Reconciling the pipeline with "always on" is the first task, and it must not weaken the
  admission, spend and ingress gates.
- **Emails are used only for sign-in.** The sign-in form states that we may send product emails
  in future. No marketing consent checkbox now, no marketing sends, no email list export. Any
  future sends need their own consent and unsubscribe design reviewed by counsel; the notice
  alone is not consent to marketing.
- **Approach 3** (model-written JSX in a sandbox) over the builder's recommendation of approach 2.

## Still open

- Daily spend ceilings and per-identity limits above are proposals, not agreed numbers.
- Sender domain and DNS for Resend, and the sandbox origin name.
- Counsel review of the sign-in notice and of prompts going to third-party model providers.

## Left to the builder

Exact models, validator and transpiler tooling, prompt engineering and retrieval design,
iframe origin naming, the "quick tweaks" list, UI layout details, and how to stage the work.
