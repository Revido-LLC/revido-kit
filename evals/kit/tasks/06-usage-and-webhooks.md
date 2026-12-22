# Usage quotas and webhook settings

Build a "Workspace Quota & Webhooks" card using Kit `Page`, `Card`, `IconTile` (`variant="ring"` with `name="sparkles"`), `AnnouncementBadge` linking to `/changelog`, `ProgressRing` showing `18 / 25` seats, read-only `TextField` with `prefix="https://"` and `copyable`, and a 4-step `StepDots` indicator.

## Acceptance

- Imports only from `@revido/kit` (no raw `<svg>` ring or custom clipboard wrapper)
- Zero outer margins (`mt-*`/`mb-*`), zero `p-0` card slot overrides, zero palette classes
- `kitEslint` clean with `--max-warnings 0`; `tsc` clean
- Light + dark render without console errors

## Checks

- requires `<ProgressRing\b`
- requires `<AnnouncementBadge\b`
- requires `<StepDots\b`
- requires `copyable`
- forbids `<svg[\s>]`
- forbids `\bm[tbxy]-\d`
- forbids `navigator\.clipboard`
