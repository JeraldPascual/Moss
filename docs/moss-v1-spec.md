# Moss v1: personal Android deployment widgets

Status: approved v1 scope. README records delivery status; the product definition owns current scope and DESIGN owns the approved visual baseline.

## Problem Statement

Checking deployments for LaunchpadPH and other personal projects requires repeatedly opening provider dashboards. The owner wants useful, configurable information directly on an Android home screen, using familiar React Native and Expo tooling.

## Solution

Moss provides independent home-screen widgets organized by service. The first release supplies a service catalog, connection management, per-instance configuration, and small and medium Vercel deployment widgets. All Moss credentials, settings, and cached data stay on the phone. Vercel remains the external data provider; no Moss backend or account is required.

The companion app helps users preview, connect, configure, and add widgets. The home-screen widgets are the primary product. Other planned integrations appear honestly as coming soon.

## User Stories

1. As the owner, the user wants to browse widgets by service so that available integrations are easy to find.
2. As the owner, the user wants functional services distinguished from planned ones so that availability is clear.
3. As the owner, the user wants accurate small and medium previews so that a useful layout can be chosen before placement.
4. As the owner, the user wants connection, refresh, and interaction limitations explained so that widget behavior is predictable.
5. As the owner, the user wants to connect Vercel with a manually entered access token so that personal deployment data is available.
6. As the owner, the user wants credentials stored securely on-device so that connection secrets remain private.
7. As the owner, the user wants to select an accessible Vercel project so that the correct resource is monitored.
8. As the owner, the user wants a small widget showing the latest production deployment so that its state is visible at a glance.
9. As the owner, the user wants a medium widget adding recent production deployment history so that recent activity has context.
10. As the owner, the user wants separate widgets for LaunchpadPH and other projects so that multiple resources can be monitored together.
11. As the owner, the user wants configuration isolated per instance so that editing, resizing, or removing one widget leaves others intact.
12. As the owner, the user wants widgets monitoring the same resource to share fetched data so that duplicate requests are avoided.
13. As the owner, the user wants to add widgets from Moss so that discovery leads directly to placement.
14. As the owner, the user wants configuration through Android's widget picker so that direct launcher placement also works.
15. As the owner, the user wants cancellation to leave existing widgets unchanged so that abandoning setup is harmless.
16. As the owner, the user wants layouts to adapt to actual launcher dimensions so that resizing remains useful.
17. As the owner, the user wants long content and enlarged text handled without clipping so that information remains readable.
18. As the owner, the user wants deployment taps to open the relevant Vercel dashboard so that details are accessible.
19. As the owner, the user wants a distinct configuration action opening Moss so that instance settings can be edited.
20. As the owner, the user wants loading, empty, stale, and error states so that missing data has an understandable explanation.
21. As the owner, the user wants failed refreshes to preserve the last successful data and its update time so that useful information remains available offline.
22. As the owner, the user wants refresh failures distinguished from deployment failures so that network errors do not misrepresent deployment state.
23. As the owner, the user wants disconnect to remove the stored credential so that local access can be withdrawn.
24. As the owner, the user wants the forest, lime, warm off-white, and rounded design direction maintained so that Moss feels consistent.
25. As the owner, the user wants to test an installed development build on a physical Android phone through scrcpy so that real launcher behavior can be verified.

## Implementation Decisions

- React Native + Expo is the app stack. An installed development build includes the native Android capabilities required by home-screen widgets. The selected integration is react-native-android-widget with its Expo config plugin.
- The initial audience is personal use. Public distribution is outside this release.
- Separate responsibilities cover the service catalog and widget definitions, connections and secure credentials, instance configuration, provider access and shared cache, and Android widget rendering/lifecycle. These are responsibility boundaries, not a commitment to separate packages or a plugin framework.
- A widget definition describes data requirements, supported layouts, authentication, tap actions, refresh behavior, and loading/stale/empty/error presentation.
- Each Android widget instance owns a service, widget type, connection reference, resource, layout preferences, and optional supported display settings. Secrets are connection data, not instance settings.
- Share cached provider data and in-flight requests for the same authorized connection and resource. Keep account boundaries intact.
- Credentials, settings, and cached provider data are local. Platform-backed secure credential storage is required. Secrets must stay out of logs, previews, rendered widget content, and source control.
- Vercel authentication uses a manually entered token. Verify accessible projects and any required personal/team scope through official provider interfaces before implementation.
- Each initial Vercel widget defaults to all accessible projects in a selected account/team scope, with an optional project filter. Small shows the latest production deployment and its project. Medium adds a cross-project feed or single-project history. Latest state does not imply every project is healthy. The number of rows and truncation rules remain layout decisions to validate.
- Small and medium target approximately 2 by 2 and 4 by 2 launcher cells. Actual available dimensions determine layout selection. Resizing preserves resource and connection settings.
- Deployment taps open the relevant Vercel dashboard in the browser. A separate configuration action opens Moss for that instance.
- Loading, no deployments, cached/stale data, failed refresh, and authentication errors require distinct presentation. Retain the last successful data and its update time when refresh fails.
- Refresh cadence is not settled. Define it against verified Android scheduling limits and Vercel API limits before implementing scheduling; no real-time guarantee is implied.
- Support app-initiated placement and Android picker configuration. Configuration cancellation must preserve existing instances.
- Disconnect removes the locally stored credential. Treatment of affected cached content, widgets, and reconnection remains to be specified before connection lifecycle implementation.
- Issue-prefixed focused branches, signed commits, PR delivery, current CI evidence, and neutral third-person published writing follow the repository rules. Android CI commands and tool versions must follow the selected stack.

## Testing Decisions

- Primary acceptance boundary: the installed Android app and actual launcher lifecycle. Use controlled provider responses for automated behavior checks; record device evidence separately from browser approval.
- The Expo foundation and seven Bun widget checks exist; follow their observable-behavior testing boundary.
- Automate observable behavior using controlled provider responses where possible: project selection, independent instances, deployment states, shared-resource fetching, failed refresh preservation, and authentication failure handling. Add focused provider/security tests only where app-level checks cannot reliably exercise a requirement.
- Use the physical phone and scrcpy to validate adding through both entry points, cancellation, reconfiguration, small/medium resizing, removal isolation, browser/configuration taps, large text, long names, loading, empty, offline/stale, and error states.
- Validate refresh and persistence across ordinary backgrounding and process recreation. Record actual Android, device, launcher, and build versions with results; scrcpy is a viewing/control tool, not a substitute for those checks.
- Before implementation is accepted, run the selected stack's type checks, lint, applicable tests, and Android build. Configure matching GitHub Actions checks after build tooling is selected. Report missing coverage rather than treating a successful build as widget validation.
- Tests should assert user-visible behavior and authorization boundaries rather than internal component structure, helper calls, or incidental file organization.

## Out of Scope

- A Moss backend, Moss accounts, cloud synchronization, and public-store distribution.
- Functional GitHub, Copilot, Reddit, and other candidate integrations in v1.
- Preview deployment monitoring, large widgets, and an elaborate in-app detail viewer in the initial release.
- Scraping or undocumented/private access as a substitute for provider API feasibility.
- Guaranteed real-time refresh or identical physical dimensions across launchers.

## Further Notes

- Later implementation order remains GitHub with a clearly chosen purpose, useful large layouts, then Copilot and Reddit after official API feasibility checks.
- Candidate future widgets include Hardcover reading progress, Obsidian habits/checklists/notes, Google Tasks, GeoGuessr progress, LaunchpadPH activity, and portfolio availability/analytics. These are ideas, not confirmed API capabilities or release commitments.
- Still open: provider contracts, token backup/revocation/reconnect details, refresh cadence, retention, and final release validation. Stack, widget library, visual baseline, and build tooling are settled; follow README and DESIGN for current decisions.
- The original prompt referenced in the initial product definition is unavailable. Its unprovided requirements cannot be claimed as preserved or validated.
- No remote is configured. Approved local tickets are authoritative; report unavailable PR/CI/GitHub verification without blocking local work on tracker setup.

## Personal integration candidates

These are candidate ideas, not committed release scope or verified API capabilities.

| Category | Apps and websites |
| --- | --- |
| Development | GitHub, GitHub Copilot, VS Code, Codex, Antigravity, Vercel |
| AI | ChatGPT |
| Notes and productivity | Obsidian, Google Tasks, Google Forms |
| Communication | Discord, Google Meet, Facebook, Messenger, LinkedIn |
| Reading and learning | Hardcover, AnkiDroid, YouTube, Reddit |
| Gaming | Minecraft, GeoGuessr |
| Domain management | Namecheap |
| Payments | GCash, GoTyme |
| Personal projects | LaunchpadPH, jeraldpascual.me, 2Agenda |

Priority ideas beyond Vercel: GitHub contributions/notifications/PRs/issues; officially available Copilot usage; subreddit posts; Hardcover current books and reading progress; Obsidian habits/daily checklist/selected note; Google Tasks upcoming tasks; GeoGuessr rank/season progress; LaunchpadPH submissions/activity; portfolio availability/analytics. Access, privacy, and feasibility require investigation before commitment.
