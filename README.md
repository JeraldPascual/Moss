# Moss

Personal Android home-screen widgets built with React Native and Expo. Bun manages dependencies; there is no Moss backend or login.

## Current state

- Issue 01 is complete: the earlier ARM64 sample APK passed owner-reported placement/resizing on a TECNO LI6 through scrcpy; the browser design was approved on 2026-12-22.
- The approved browser screens are not yet fully implemented or device-verified in Expo. No new APK was requested. Native UI implementation belongs to 02/03; final device checks remain in 07.
- Next: [02, Vercel connection and setup](docs/issues/02-connect-vercel-and-select-project.md), on focused `02/...` branches. Other integrations remain unavailable.
- Current branch: `feat/chubby-widget-catalog`, stacked on unmerged `feat/android-widget-foundation`. No remote exists, so PR/CI/GitHub signature verification is unavailable.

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

## Read only what the task needs

- [Product scope](docs/product-definition.md): behavior and integration boundaries.
- [Design](DESIGN.md): approved visual decisions. [UI stages](docs/ui-stages.md): routes and states.
- [Ticket index](docs/issues/README.md): ownership, status, dependencies.
- [Workspace and Android setup](docs/workspace.md): file map, SDK/JDK, builds, scrcpy.
- [Validation](docs/validation.md): observed checks and historical build evidence.
- [Detailed specification](docs/moss-v1-spec.md): requirements not answered above.
