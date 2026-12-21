# Moss

Personal Android home-screen widgets built with React Native and Expo. Bun manages dependencies; there is no Moss backend or login.

## Current state

- Issue 01 is complete: the earlier ARM64 sample APK passed owner-reported placement/resizing on a TECNO LI6 through scrcpy; the browser design was approved on 2026-12-22.
- Issue 02 implements the native shell/setup, secure Vercel connection, account/team and project selection, and production deployment previews. Source checks pass; real-token and revised native UI checks remain unverified. No new APK was built.
- Next: [03, independent Vercel widgets](docs/issues/03-place-independent-small-vercel-widgets.md). Live placement is disabled until 03; other integrations remain unavailable.
- Current branch: `02/connect-vercel`, stacked on unmerged `feat/chubby-widget-catalog` at `1e99033` (itself dependent on the Android foundation). No remote exists, so PR/CI/GitHub signature verification is unavailable.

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

Vercel credentials, a connection ID, and selected team use Android-backed SecureStore with backup disabled. Tokens never enter public UI state or widget configuration. Fetched provider data stays in memory; per-widget settings and durable caches belong to 03/04. Disconnect clears access and fetched data; provider token revocation remains in Vercel settings.

## Read only what the task needs

- [Product scope](docs/product-definition.md): behavior and integration boundaries.
- [Design](DESIGN.md): approved visual decisions. [UI stages](docs/ui-stages.md): routes and states.
- [Ticket index](docs/issues/README.md): ownership, status, dependencies.
- [Workspace and Android setup](docs/workspace.md): file map, SDK/JDK, builds, scrcpy.
- [Validation](docs/validation.md): observed checks and historical build evidence.
- [Detailed specification](docs/moss-v1-spec.md): requirements not answered above.
