# Public publication review

Status: **in progress; not approval to publish or change repository visibility.**

A local preflight on 2026-11-03 used Gitleaks 8.30.1 against locally reachable
Git refs and reported zero findings. This is a narrow secret-pattern scan; it
is not an audit of remote-only refs, internal/client material, third-party asset
rights, or GitHub runner permissions. Re-run against the actual complete set of
refs immediately before a visibility change. Keep raw findings outside this
repository and record only redacted dispositions.

Before public cutover, record the exact reviewed source commit, list of scanned
remote refs, scanner version and redacted findings; review client/internal
content and font license; verify public-fork runner isolation; confirm npm scope
ownership and version availability; and record the artifact digest, workflow
run and unauthenticated installation results. Do not overwrite previously
published artifacts or change ERP production as part of this release.
