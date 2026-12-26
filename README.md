<p align="center">
  <img src="assets/branding/moss-icon.png" alt="Moss leaf icon" width="120" />
</p>

<h1 align="center">Moss</h1>

<p align="center">
  Android home-screen widgets for monitoring developer services.
</p>

## Features

- Small, medium, and large Vercel widgets adapt to the launcher's available space.
- GitHub Actions widgets show workflow runs for a repository, with optional workflow and branch filters.
- Each widget keeps its own connection and resource settings.
- Deployment status blocks show deployment state only. They do not represent build duration.
- Cached deployment and workflow data remains available during network errors with a stale-data notice.
- Moss stores Vercel and GitHub credentials in Android-backed secure storage. It has no Moss account, backend, or cloud sync.

Vercel supports production deployments. GitHub supports Actions workflow runs. Copilot, Reddit, and other integrations are unavailable.

## Privacy

Widget settings and cached provider details stay in private app storage. Disconnecting Moss removes the local credential and cached data. It does not revoke the token at the provider. Revoke unused tokens in Vercel or GitHub settings.

## Automatic updates

Vercel and GitHub home-screen widgets request a background update every 30 minutes. Android controls delivery and can delay updates to save power. Moss treats a successful fetch as fresh for 30 minutes. Older cached data can remain visible during failures, and provider rate limits can delay retries. Updates are not real-time.

Refresh requests an earlier update, subject to a one-minute cooldown and provider retry limits. The sample widget uses static example data and does not poll a service.

See [Android widget update guidance](https://developer.android.com/develop/ui/views/appwidgets/advanced#update-periodically).

## Validation status

The merged GitHub lifecycle fixes passed 75 local tests, typecheck, lint, Android prebuild/export, and native ARM64 APK compilation. Main CI passed for commit `fe4109f`.

Device testing on a TECNO LI6 confirmed independent Launchpad and Moss GitHub widget data, GitHub disconnect without affecting Vercel, disconnected state after reopening Moss, and explicit per-widget configuration after reconnecting. Picker save, cancelled placement, and unattended background refresh still need device verification. These checks do not establish coverage for other devices or launchers.

## Release status

The latest published release is [v1.1.0](https://github.com/JeraldPascual/Moss/releases/tag/v1.1.0). Source changes after that tag require separate validation and a new release before appearing in the downloadable APK.

## Documentation

- [Contributing](CONTRIBUTING.md)
- [MIT license](LICENSE)

The app's **About and help > Open-source notices** page lists the notices for bundled packages and fonts.
