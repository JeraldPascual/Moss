# Moss product definition

Status: user-provided direction; specification interview pending. This folder initially contains no application or Git repository. The referenced original prompt is unavailable here; its exact design tokens, secure-storage decisions, Android development workflow, and validation requirements must be recovered or agreed before implementation.

## Product and catalog

Moss is an Android-first collection of configurable home-screen widgets for developer tools and online services. The widgets are the primary product; the mobile app provides a catalog, connection management, configuration, and optional detail views.

Organize the catalog by Vercel, GitHub, GitHub Copilot, Reddit, and future services. Each service page presents widget types, supported sizes, accurate previews, connection requirements, configuration, and refresh/interaction limitations. Preserve recognizable service identities within Moss's forest, lime, warm off-white, and rounded visual system. Planned integrations remain visibly unavailable or coming soon until functional.

## Layout and instances

Target small (about 2 × 2 launcher cells), medium (4 × 2), and large (4 × 4) only where useful. Actual available Android dimensions and supported resizing determine the layout; launcher cell counts do not guarantee physical dimensions. Small focuses on one metric or state, medium adds context, and large adds useful detail or a collection. Handle large text, long content, resizing, and different launcher grids without clipping or empty padding added merely to fill a size.

Every placed instance owns its service, widget type, connected account, resource, layout preferences, and optional display settings. Removing or resizing one instance leaves the others' configuration intact. Share cached provider data and deduplicate API requests for instances using the same authorized resource.

## User flow

1. Browse services and select a widget type.
2. Preview available sizes and connect the service if needed.
3. Select a project, repository, account, or subreddit and supported options.
4. Add through the supported Android flow, then resize and interact on the launcher.

Also support configuration initiated directly from Android's widget picker.

## Integrations

| Service | Intended content | Access boundary |
| --- | --- | --- |
| Vercel | Deployment status and history | Verify authentication, resource access, and refresh limits. |
| GitHub | A clearly selected purpose involving repositories, issues, pull requests, reviews, or notifications | Choose scope after verifying official API access. |
| GitHub Copilot | Officially available usage information | Separate from general GitHub widgets; verify eligibility and account access. |
| Reddit | Selected subreddit posts or other supported content | Confirm official API access, authentication, terms, and access requirements before implementation. Scraping is not a substitute. |

Each widget type must specify data requirements, supported sizes, authentication, tap actions, refresh behavior, and loading, stale, empty, and error states. Refresh promises must reflect provider and Android limits.

## Implementation order

1. Shared catalog and independent per-instance configuration foundation.
2. Vercel deployment widget in small and medium sizes.
3. GitHub widget with a clearly chosen purpose.
4. Large layouts where additional content is useful.
5. Copilot and Reddit after official API feasibility is established.

## Confirmed interview decisions

- First usable release: catalog, connections, independent per-instance configuration, and Vercel small/medium widgets. Other integrations remain coming soon.
- React Native + Expo is the implementation direction, preserving the user's familiar web ecosystem. Use an installed Moss development build with native Android widget support. Test on the user's physical phone, viewed and controlled through scrcpy.
- Personal use is the initial audience.
- Manually entered Vercel access tokens are acceptable, with secure on-device storage and credential removal on disconnect.
- Each initial Vercel widget defaults to production deployments across all accessible projects in its selected account/team scope, with an optional specific-project filter. Small shows the latest deployment and its project; medium adds a cross-project feed or that project's history. A latest deployment's state is not an aggregate health claim. Preview deployments remain deferred.
- Credentials, configuration, and cached data stay on-device; there is no Moss backend or Moss account.
- Deployment taps open the Vercel dashboard in the browser; a separate configuration action opens Moss.
- Failed refreshes preserve the last successful data, display its update time, and indicate the refresh failure.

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

## Open specification decisions

The interview must settle the first release boundary, implementation stack, supported Android versions, authentication and account lifecycle, cache/refresh policy, offline behavior, layout and tap contracts, design tokens, and build/release validation. Record decisions as they are confirmed rather than silently treating recommendations as requirements.
