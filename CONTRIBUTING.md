# Contributing to Moss

Contributions should preserve Moss's local-only credential handling, independent widget settings, and production-only Vercel scope.

## Development setup

Use Bun 1.4.5 with the committed `bun.lock`. Node.js 24, JDK 17, and the Android SDK are required for the Android checks in CI.

Run the following checks before opening a pull request:

```sh
bun install --frozen-lockfile
bun run typecheck
bun run lint
bun test
```

For Android changes, also run `bun run prebuild` and `bun run export:android`. The [CI workflow](.github/workflows/ci.yml) runs these source checks and exports the Android JavaScript bundle. It does not compile or device-test an APK. Native changes also require native compilation and launcher testing before release.

After changing runtime dependencies, run `bun run notices`. The command updates the license catalog shown in Moss under **About and help > Open-source notices**. APK builds also include the Nunito font license.

## Branches and pull requests

Use GitHub Flow. Start from an updated `main` branch and use one focused branch for each independently reviewable change. Prefix the branch with its issue number, such as `07/fix-widget-wrapping`. If work depends on an unmerged change, base the pull request on that branch and state the dependency.

Sign every commit with the configured SSH or GPG signing key. GitHub verifies commit signatures; a pull request is not signed separately. Do not push directly to `main`.

Each pull request should describe the problem, user-visible behavior, validation, reversibility, and affected areas. Keep credentials, tokens, and private deployment data out of source, logs, screenshots, and pull request text.

Moss is distributed under the [MIT license](LICENSE). Third-party packages and fonts retain their own license terms.
