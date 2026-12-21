# Workspace map

| Location | Contents |
| --- | --- |
| `src/` | Shared theme, app components, Android widget rendering and handlers |
| `assets/branding/` | Leaf icon source and launcher assets |
| `design/` | Reviewable phone design preview; run `bun run preview:design` |
| `docs/` | Product/specification, implementation plan, UI stages and validation |
| `docs/issues/` | Approved numbered tickets and their acceptance checklists |
| `scripts/` | Reproducible build and preview commands |
| `tests/` | Automated behavior checks |
| `.scratch/` | Ignored local Android tooling, downloads, logs and the existing test APK |
| `android/`, `dist/`, `node_modules/` | Generated native project, exports and dependencies; ignored |

Expo entry points and tool configuration stay at the repository root. Generated folders are hidden from the workspace Explorer through project settings, but remain available on disk. Preserve local SDK/JDK and native caches so a layout review does not require reinstalling build tools.

Loose setup logs, downloads, and one-off build scripts are retained under `.scratch/archive/`. The maintained preview replaces the earlier ignored prototype. Launcher PNGs are committed beside their SVG sources; `scripts/render-branding.ps1` regenerates them on Windows without extra dependencies.
