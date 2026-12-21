# Ticket index

Issue 01 is complete; four implementation/validation tickets remain after local issue 02 implementation. Existing numbers are preserved. No APK build is requested.

| Ticket | Owns | Status / dependency |
| --- | --- | --- |
| [01](01-run-moss-and-place-sample-widget.md) | Foundation and visual approval | Complete, owner accepted 2026-12-22; new native checks deferred to 07 |
| [02](02-connect-vercel-and-select-project.md) | Native shell/setup, Vercel API and secure connection lifecycle | Implemented locally; live account/device checks pending |
| [03](03-place-independent-small-vercel-widgets.md) | Instance add/edit/cancel/remove and small rendering | Ready; branch from the unmerged 02 dependency |
| [04](04-refresh-and-offline-data.md) | Shared fetch/cache, scheduling and offline recovery | Blocked by 03 |
| [05](05-medium-deployment-history.md) | Medium history and dimension-based layouts | Blocked by 04 |
| [07](07-verify-personal-use-release.md) | Integrated release regression and evidence | Blocked by 05; build only when requested |

Each checklist item is an acceptance criterion, not automatically a separate branch. Use one issue-prefixed branch per independently reviewable change, grouping criteria needed to deliver that change. The current chubby pass stays on its existing branch by request.
