# Moss working rules

## Context

- Start with [README](README.md), git status/branch, affected source, and existing check results. Preserve user edits. Load only the relevant ticket and linked references; avoid rereading unrelated files or rerunning unchanged checks.
- Use [README](README.md) for product scope. For UI work, read [DESIGN](DESIGN.md).
- For new specifications, complete the requested grill-me interview before implementation. Run deslop on the existing branch diff first when requested; an empty folder has no diff.

## Delivery

- Use Bun and only `bun.lock`; retain Node where Expo requires it.
- One focused branch per independently reviewable change, prefixed by its parent issue: `02/connect-vercel` or `02/fix-token-errors`. Group inseparable acceptance criteria. The current chubby design pass may remain on its existing branch.
- Branch from updated main, or explicitly record an unmerged dependency. Never push directly to main.
- Stage explicit paths and use scoped Conventional Commits. Sign every commit with the existing identity; never fall back to unsigned. Verify locally and check GitHub Verified after pushing, or report the gap.
- Review the complete diff and run relevant checks before pushing. Reuse valid prior evidence when code is unchanged. Check for an existing PR, push/open a PR to main unless a local draft was requested, and check CI for its latest commit.
- PRs explain problem, behavior, validation, reversibility, and blast radius. Configure Android CI with reproducible tools, minimal permissions, and relevant checks; neighboring web workflows supply conventions, not Android commands.
- Merge, publish releases, and build APKs only when requested. Browser previews/source checks suffice for design review; never call them native validation.

## Product and writing

- Keep each Android widget's settings independent. Share caches/requests only within the same authorized connection, account/team, environment, and resource/filter scope.
- Credentials use platform-backed secure storage; exclude them from source, logs, previews, instance settings, and rendered widgets. Design backup, revocation, and disconnect behavior before implementing authentication.
- Report actual device, emulator, and launcher coverage. Distinguish local checks, CI, and releases.
- Shipped UI, PRs, and release/deployment prose use neutral third person, naming Moss or the feature. Keep personal owner messages in private chat. Avoid em dashes; separate metadata with layout or sentences.
