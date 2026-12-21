# Moss

Personal Android home-screen widgets built with React Native and Expo. Bun manages dependencies; there is no Moss backend or login.

## Current state

- Issue 01 is complete: the earlier ARM64 sample APK passed owner-reported placement/resizing on a TECNO LI6 through scrcpy; the browser design was approved on 2026-12-22.
- Issues 02 through 05 are implemented locally: secure Vercel setup, confirmed app/picker placement, independent instance settings/wallet, scoped cached refresh, and dimension-aware small/medium rendering. Other integrations remain unavailable.
- Issue 07 has a successfully built and signature-verified standalone ARM64 personal preview (0.1.0, Android build code 2). Phone/live-token acceptance, final policy/notices approval and release approval remain open. No remote is configured, so PR/CI/GitHub Verified evidence is unavailable.
- Work is stacked on unmerged dependencies: `03/independent-vercel-widgets` from `02/connect-vercel` at `ba4caa6`, then `04/refresh-offline-cache`, `05/medium-deployment-history`, and current `07/arm64-personal-preview`. Each contains focused signed commits; nothing was merged or published.

Local [APK](.scratch/builds/moss-0.1.0-preview.apk), [testing walkthrough](docs/issues/07-verify-personal-use-release.md#personal-apk-testing-walkthrough), and [validation evidence](docs/validation.md). The APK is an ignored personal build output, not a published release.

## Work

Use Bun 1.4.5 and retain Node for Expo tooling.

~~~sh
bun install --frozen-lockfile
bun run preview:design
bun run typecheck
bun run lint
bun test
~~~

The [preview](http://127.0.0.1:4179/?view=catalog) uses sample data and resets on reload. APK builds happen only on request.

## Local data

Vercel credentials, a connection ID, and selected team use Android-backed SecureStore with backup disabled. Tokens never enter public UI state or widget configuration. Each Android widget has a private settings record. Deployment caches are shared only for matching connection/team/production/project scopes; network failures retain the last successful result/time. Android requests updates every 30 minutes and may delay them. Manual refresh has a one-minute minimum and persistent retry/rate-limit delays. Disconnect clears access and fetched data; provider token revocation remains in Vercel settings.

## Read only what the task needs

- [Product scope](docs/product-definition.md): behavior and integration boundaries.
- [Design](DESIGN.md): approved visual decisions. [UI stages](docs/ui-stages.md): routes and states.
- [Ticket index](docs/issues/README.md): ownership, status, dependencies.
- [Workspace and Android setup](docs/workspace.md): file map, SDK/JDK, builds, scrcpy.
- [Validation](docs/validation.md): observed checks and historical build evidence.
- [Detailed specification](docs/moss-v1-spec.md): requirements not answered above.
