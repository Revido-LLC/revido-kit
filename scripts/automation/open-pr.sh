#!/usr/bin/env bash
# Commits a verified patch and opens or updates its pull request. Used by maintenance.yml only.
# Env: KIND (generated|release), PATCH, GH_TOKEN, and TARGET_BRANCH when refreshing somebody's pull request.
set -euo pipefail
# Index only: the patch never reaches the working tree, so it cannot replace the scripts that judge it.
git apply --cached --binary "$PATCH"
# --no-renames: a moved file must also show the path it disappears from.
git diff --cached --name-only --no-renames -z | node scripts/automation/verify-change.mjs "$KIND"
git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
if [ -n "${TARGET_BRANCH:-}" ]; then
  git commit -m 'docs: refresh generated files'
  # No force: a newer push wins, and its own run refreshes the files again.
  git push origin "HEAD:refs/heads/$TARGET_BRANCH"
  gh workflow run ci.yml --ref "$TARGET_BRANCH"
  exit 0
fi
branch="automation/$KIND"
version=$(git show :package.json | node -p 'JSON.parse(require("fs").readFileSync(0)).version')
if [ "$KIND" = release ]; then
  title="chore(release): Kit $version"
  body=$(printf 'Prepared from the pending changesets. After the checks pass this merges, and `Kit release` stages %s on npm, where a maintainer approves it.\n\n%s\n' "$version" "$(git show :CHANGELOG.md | awk '/^## /{n++} n==1')")
else
  title='docs: refresh generated files'
  body='The committed docs no longer matched the source. This is the output of `pnpm check:generated`; nothing is written by hand.'
fi
git commit -m "$title"
# This branch belongs to automation; every run rebuilds it from staging.
git push --force origin "HEAD:refs/heads/$branch"
number=$(gh pr list --head "$branch" --base staging --state open --json number --jq '.[0].number // empty')
if [ -n "$number" ]; then gh pr edit "$number" --title "$title" --body "$body"
else gh pr create --head "$branch" --base staging --title "$title" --body "$body"; fi
gh workflow run ci.yml --ref "$branch"
