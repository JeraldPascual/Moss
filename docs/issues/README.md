# Ticket index

Six active tickets cover v1. Existing numbers are preserved. No APK build is requested.

| Ticket | Owns | Status / dependency |
| --- | --- | --- |
| [01](01-run-moss-and-place-sample-widget.md) | Foundation and visual approval | In progress; sample resizing passed, rounded leaf approved |
| [02](02-connect-vercel-and-select-project.md) | Vercel API, secure connection lifecycle, project selection | Blocked by 01 |
| [03](03-place-independent-small-vercel-widgets.md) | Instance add/edit/cancel/remove and small rendering | Blocked by 02 |
| [04](04-refresh-and-offline-data.md) | Shared fetch/cache, scheduling and offline recovery | Blocked by 03 |
| [05](05-medium-deployment-history.md) | Medium history and dimension-based layouts | Blocked by 04 |
| [07](07-verify-personal-use-release.md) | Integrated release regression and evidence | Blocked by 05; build only when requested |

Each checklist item is an acceptance criterion, not automatically a separate branch. Use one issue-prefixed branch per independently reviewable change, grouping criteria needed to deliver that change. The current chubby pass stays on its existing branch by request.
