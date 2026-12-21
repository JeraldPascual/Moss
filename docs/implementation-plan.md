# Implementation plan

The [audited ticket index](issues/README.md) defines ownership and dependency order. Ticket 06 is folded into 02 and 03, preserving its number for references. Record verification honestly.

## Shape and ownership

Two approaches were considered: a bespoke Kotlin widget bridge beside the Expo app, or an existing Expo-compatible Android widget integration. Prefer the latter when it supports Android instance IDs, configuration activities, resize events, and background handlers; this keeps the Android lifecycle accessible from TypeScript without a second application architecture.

The app owns catalog and connection/configuration screens. Provider code owns validated Vercel responses. Connection storage owns secrets; instance storage owns resource and connection references keyed by Android widget ID. A shared resource cache owns deployment snapshots. Android task handlers render those snapshots for the requested instance.

Start with a labeled sample rendered from the same widget component used by the in-app preview. Do not advertise Vercel as live until the connection and deployment slice works. Add abstractions only when a second real caller needs them.

## Current delivery state

- Tickets approved by the owner; implementation authorized.
- A signed planning baseline exists on local `main`; runtime work is on `feat/android-widget-foundation`. No remote is configured.
- Selected `react-native-android-widget` with its Expo config plugin: it exposes per-instance Android IDs, configuration-screen registration, resize events, and headless task handling. Native compatibility still requires an APK build and phone acceptance.
- Bun is the package manager, per the owner's instruction. Keep its text lockfile and use frozen installs in CI.
- The UI refinement branch `feat/chubby-widget-catalog` depends on the unmerged local foundation branch. The owner requested the rounded two-tone icon reference and a standalone APK for self-managed device testing.
- Ticket 01 source checks and APK verification passed. The owner confirmed sample placement/resizing at small, medium, and large on a TECNO LI6 through scrcpy. Remaining launcher checks and visual acceptance are tracked in [ticket 01](issues/01-run-moss-and-place-sample-widget.md).
- Owner-confirmed next steps: deliver the standalone APK, receive scrcpy testing feedback, focus on UI refinement, complete ticket 01, then start ticket 02. Do not mark ticket 01 complete based on a build alone.
- The owner selected ARM64-only for the current personal-test APK; 32-bit Android support is deferred.
- Phone installation, Android build tooling, and GitHub verification require observed evidence; missing tools or access must be reported.
- Current work refines [UI stages](ui-stages.md) on the existing chubby branch without building. Subsequent checklist branches use the parent issue prefix, such as `01/fix-large-text`. Tickets now live under `docs/issues/`; the maintained browser preview lives under `design/`.
