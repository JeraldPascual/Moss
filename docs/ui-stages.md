# Approved UI routes and states

Visual baseline accepted 2026-12-22 without another APK build. [DESIGN](../DESIGN.md) owns appearance; [tickets](issues/README.md) own work. Browser behavior remains simulated until ported into Expo.

## Routes

- Returning user: Catalog wallet ? Add ? centered service-icon picker ? combined Vercel setup ? Android placement popup.
- Empty wallet: gray leaves/Get Started ? optional Guide ? service picker. Add bypasses onboarding.
- Existing widget: select card ? Manage widget ? same setup, loading saved instance settings.
- About and help menu: Guide, About, Privacy, Terms. Reading pages return to Widgets; policies remain drafts. Broader service management is future work.

## States to preserve

| Area | Behavior |
| --- | --- |
| Connection | Token entry, connecting, invalid/expired access, retry, disconnect confirmation. Disconnect affects all widgets using that account. Cancelling widget setup does not disconnect an established account. |
| Configuration | All projects or project filter, size/preview, loading/empty/error project list, retry, save/cancel. Save is disabled without valid access and ready resource data. |
| Instance | Editing/cancelling/removing affects one instance only. Removal uses one confirmation popup; real Android removal is launcher-controlled. |
| Placement | App and picker entry, confirmation, cancel, failure/retry, picker fallback. Opening a prompt is not placement; create an instance only after the appropriate launcher result. |
| Data | Loading, deployment failure, refresh error, empty, stale/offline, disconnected. Preserve last successful data where allowed. |

## Acceptance boundary

Earlier sample placement/resizing passed on the TECNO LI6 through scrcpy. New browser designs have owner approval but have not been fully ported or device-verified. Native implementation belongs to 02/03; icon/font/motion, large text, launcher lifecycle, and integration regression remain in 07 when a build is requested.

Before distribution, finalize Privacy/Terms against implemented data handling, contact/retention/backup details, third-party practices, and licensing. [Google Play user-data guidance](https://support.google.com/googleplay/android-developer/answer/10144311) is a publication reference, not a store-readiness claim.
