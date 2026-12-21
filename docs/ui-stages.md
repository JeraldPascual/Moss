# UI stages

The chubby catalog branch remains the working design baseline. No APK build is requested for this pass. Service screens are preview concepts until the corresponding integration works.

## 01: Finish the visual foundation

Approval criteria live in [ticket 01](issues/01-run-moss-and-place-sample-widget.md), rather than a second checklist here. The owner approved the third, rounded enlarged-leaf logo. Sample resizing passed; catalog/setup approval and the next requested native check remain pending.

These related design changes remain on the existing `feat/chubby-widget-catalog` branch by owner request. Subsequent independently reviewable checklist work uses issue-prefixed branches, such as `01/fix-large-text` and `01/add-app-icon`.

## Screen sequence

| Screen | Main task | Required content and states |
| --- | --- | --- |
| Catalog | Review configured widgets | The main page contains the widget wallet rather than a second list of sample service cards. Add replaces the Local only badge and opens a centered icon-only service picker. Service management beyond selection is planned for later. |
| Service picker | Choose an integration | Transparent service marks and names; Vercel opens setup, while unsupported integrations remain disabled with Coming soon. |
| Guide | Start the first widget | Get Started opens a short guide with a Choose a service action and an Explore Moss alternative. Returning users can use Add directly. |
| Service setup | Connect and configure a widget | One page for account access, project, size, preview, production scope, refresh/tap limits, and Add widget. Include token validation, loading, empty results, retry, and cancellation. Configuration is per instance; account disconnect has a shared effect. |
| Launcher handoff | Place a widget | A centered popup over setup previews the launcher prompt and fallback instructions. Opening it is distinct from confirmed placement. No separate placement page is required. Picker entry and cancellation remain test cases. |
| Existing instance | Review or change its setup | Current account/resource, last update, stale/error status, refresh and configuration actions. Changes affect only this instance. |

The returning-user route is Catalog → Add → Service picker → Vercel setup → Android placement popup. The empty-wallet route starts with Get Started → Guide → Choose a service. Service detail, connection, and configuration remain combined. Existing-instance editing reuses setup with saved settings.

## Review states

The browser preview's Flow control opens these starting scenarios. Actions are simulated in memory; reloading resets the demo. This is design coverage, not provider or Android implementation acceptance.

| Area | Preview behavior |
| --- | --- |
| Empty catalog | A muted falling-leaf illustration sits above Get Started, centered as a group in the wallet area. The button opens the short guide. |
| Connection | Read-only sample-token entry, connecting, invalid token, expired access, recovery, and disconnect confirmation. Disconnect affects all widgets using the account. Real credentials are not accepted. |
| Configuration | Accessible scopes, loading projects, no projects, load error, retry, sizes, and cancel. Add/Save stays disabled without valid access and a ready project list. |
| Existing widget | Manage loads that instance's saved scope/size. Save updates only it; cancel discards edits. Removal uses one centered confirmation popup and preserves other instances. The browser simulates removal; Android removal happens on the launcher. |
| Placement | A centered popup handles app/picker entry, pending confirmation, cancellation, failure/retry, fallback, and confirmation. No demo instance is created until confirmation. |

Connection and widget setup data remain separate: cancelling widget setup does not disconnect an already established account. Actual token storage, provider calls, launcher callbacks, and durable instance persistence belong to implementation tickets 02–04.

## Help and app information

An About and help menu in the catalog header opens Guide, About, Privacy, and Terms. These are reading/help destinations, not additional steps imposed on widget setup. About shows the actual development version and font-license link. Privacy and Terms remain draft copy for the planned Vercel release; they distinguish current dummy-data behavior from intended secure local storage and direct provider requests. A privacy contact, retention/backup details, third-party practices, and final licensing must be reviewed against the implemented app before distribution. [Google Play's user-data guidance](https://support.google.com/googleplay/android-developer/answer/10144311) is a future publication reference, not a claim that this preview is ready for a store release.

A service is a platform such as Vercel. A connection is authorized access to one account on that service. A resource is a project within that account. Several independently configured widgets may share a connection and resource cache. Moss has no separate account/login or backend; the provider token goes in secure storage, while connection references, per-widget preferences, and cached results stay in a local database. The browser demo keeps sample selections in memory and collects no credentials.

Vercel setup defaults to All projects in the selected authorized account/team scope. A project filter narrows an individual widget. Small shows the latest deployment and project; medium adds a feed with names on the left, statuses on the right, and separate timestamps. This replaces the earlier project-only requirement.

## Service readiness

Follow [the audited ticket index](issues/README.md) for feature ownership and dependencies. Ticket 06 is folded into 02 and 03. A service becomes available only when its implemented flow and native widget match the previews.

Large sample resizing is foundation evidence, not approval of an oversized production layout. Offer a large service widget only when it adds useful content. GitHub needs a selected, API-supported purpose; Copilot and Reddit remain unavailable pending official access checks.

## Motion and acceptance

Press feedback acknowledges actions; status labels remain visible without motion. No looping decorative animation or staggered catalog entrances. Future navigation may use a short fade; a launcher widget itself remains static between supported Android updates. Respect Android reduced motion and the browser equivalent.

Browser review covers layout, text at 100% and 200%, icon masks, and interactive feedback. Physical acceptance covers native font rendering, picker add/cancel, resize, taps, multiple instances, and accessibility. Record each separately in [validation](validation.md).
