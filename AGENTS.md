# Moss working rules

## Context and specification

- Read [the product definition](docs/product-definition.md) before product or architecture work.
- Complete the requested `/grill-me` interview and confirm shared understanding before implementing the specification. Run `/deslop` against an existing branch diff before the interview when requested; an empty folder has no diff to clean.
- Inspect the working tree, branch, affected source, and current checks at the start of work. Preserve user edits.

## GitHub delivery

- Use Bun for dependency installation and project scripts. Commit `bun.lock` as the single package-manager lockfile; retain Node for Expo tooling that requires it.

- During initialization, name branches with the parent issue number: `01/fix-service-logos`, `01/add-app-icon`, or `02/connect-vercel`. Each independently reviewable checklist fix or feature gets its own branch; group only inseparable changes. Keep the current chubby UI refinement on its existing branch, as requested.
- Branch from updated `main`. Make any dependency on an unmerged branch explicit. Keep direct pushes to `main` out of the workflow.
- Stage explicit task paths and use scoped Conventional Commit subjects. Sign every commit with the existing signing identity; never fall back to unsigned commits. Verify the signature locally and confirm GitHub reports Verified after pushing, or report the verification gap.
- Review the complete diff and run relevant local checks before pushing. Push the branch and open a PR targeting `main` for implementation work unless the user requests a local draft. Check for an existing PR first.
- PR descriptions explain the problem, resulting behavior, validation, reversibility, and blast radius. Check current GitHub Actions results for the latest commit before reporting readiness. Merge and publish releases only when requested.
- Configure Android CI after the stack and build workflow are settled. Use reproducible tool versions, minimal permissions, and relevant build, lint, and test checks. Existing neighboring web workflows supply delivery conventions, not Android build commands.

## Published writing

- Write shipped UI, deployment announcements, release notes, and PR descriptions in neutral third person. Name Moss or the affected feature as the subject: "Moss now supports independent Vercel widgets."
- Keep personal messages to the owner and conversational agent commentary out of published artifacts. Private chat may address the owner directly.
- Report only observed checks and deployment status; distinguish local validation, CI, and published releases.
- Avoid em dashes in UI and writing. Separate metadata with layout or ordinary sentences.

## Product safeguards

- Keep widget settings isolated by Android widget instance; share provider caches by account and resource while respecting authorization boundaries.
- Keep credentials in platform-backed secure storage and out of source control, logs, previews, and widget-rendered data. Authentication, revocation, and backup behavior require explicit design.
- Validate widget behavior on Android, including picker configuration, add/cancel, resize, multiple instances, loading, stale data, empty/error states, large text, and long content. Report emulator, launcher, and physical-device coverage accurately.
- Preserve the forest, lime, warm off-white, and rounded visual direction. Exact tokens and any missing original-prompt requirements remain unresolved until supplied or agreed during specification.
- For UI work, follow [the design stages](docs/ui-stages.md) and [the design system](DESIGN.md). Build an APK only when requested; browser previews and source checks are sufficient for a design review handoff.
