# UI stages

The chubby catalog branch remains the working design baseline. No APK build is requested for this pass. Service screens are preview concepts until the corresponding integration works.

## 01: Finish the visual foundation

- [x] Record owner-reported sample placement and resizing at small, medium, and large sizes on the TECNO LI6 through scrcpy.
- [x] Remove colored tiles behind service logos and the Moss wordmark leaf.
- [x] Preserve filled, rounded, two-tone utility icons from the reference; avoid decorative grids, redundant badges, and middle-dot labels.
- [x] Add 150 ms press feedback with a 0.96 scale, interruptible easing, and reduced-motion support.
- [ ] Approve the enlarged leaf app icon in square, circular, and rounded launcher masks.
- [ ] Approve the catalog, service detail, configuration, and connection concepts in the browser preview.
- [ ] Request the next APK after visual approval, then verify the actual app and launcher.

These related design changes remain on the existing `feat/chubby-widget-catalog` branch by owner request. Subsequent independently reviewable checklist work uses issue-prefixed branches, such as `01/fix-large-text` and `01/add-app-icon`.

## Screen sequence

| Screen | Main task | Required content and states |
| --- | --- | --- |
| Catalog | Find a service and widget | Plain service marks, widget purpose, availability. Sample remains a separate trial area. Unavailable services have no connection action. |
| Service detail | Choose a widget and size | Vercel deployment status first; accurate small/medium previews, production scope, connection requirement, refresh/tap limitations. |
| Connection | Add or remove an account | Token entry, local secure storage explanation, validation progress, invalid/expired token recovery, disconnect consequences. No token appears in previews. |
| Configuration | Select a resource and instance options | Account, project, production environment, layout and example preview. Loading, empty project list, retry, cancel, and save. Configuration is per Android instance. |
| Launcher handoff | Place a widget | Request placement, explain fallback picker flow, distinguish opening the prompt from confirmed placement. Picker entry and cancellation remain test cases. |
| Existing instance | Review or change its setup | Current account/resource, last update, stale/error status, refresh and configuration actions. Changes affect only this instance. |

## Service readiness

Ticket 02 implements connection and project selection after ticket 01 acceptance. Tickets 03–06 add independent small widgets, refresh/cache states, meaningful medium history, and connection lifecycle. Each checklist change gets a focused branch when independently reviewable. A service becomes available only when its implemented flow and native widget match the previews.

Large sample resizing is foundation evidence, not approval of an oversized production layout. Offer a large service widget only when it adds useful content. GitHub needs a selected, API-supported purpose; Copilot and Reddit remain unavailable pending official access checks.

## Motion and acceptance

Press feedback acknowledges actions; status labels remain visible without motion. No looping decorative animation or staggered catalog entrances. Future navigation may use a short fade; a launcher widget itself remains static between supported Android updates. Respect Android reduced motion and the browser equivalent.

Browser review covers layout, text at 100% and 200%, icon masks, and interactive feedback. Physical acceptance covers native font rendering, picker add/cancel, resize, taps, multiple instances, and accessibility. Record each separately in [validation](validation.md).
