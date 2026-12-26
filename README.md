# Moss

<p align="center">
  <img src="assets/branding/moss-icon.png" alt="Moss leaf icon" width="120" />
</p>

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

## Privacy and release status

Widget settings and cached provider details stay in private app storage. Disconnecting Moss removes the local credential and cached data. It does not revoke the token at the provider. Revoke unused tokens in Vercel or GitHub settings.

Android controls widget placement and background update timing. Updates are not real-time.

The latest published release is [v1.1.0](https://github.com/JeraldPascual/Moss/releases/tag/v1.1.0). Source changes after that tag require separate validation and a new release before appearing in the downloadable APK.

## Documentation

- [Contributing](CONTRIBUTING.md)
- [MIT license](LICENSE)

The app's **About and help > Open-source notices** page lists the notices for bundled packages and fonts.
