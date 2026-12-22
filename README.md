# Moss

<p align="center">
  <img src="assets/branding/moss-icon.png" alt="Moss leaf icon" width="120" />
</p>

<p align="center">
  Moss is an Android app for configurable developer-service home-screen widgets. Its first integration shows Vercel production deployments.
</p>

## Features

- Small, medium, and large Vercel widgets adapt to the launcher's available space.
- Each widget keeps its own account and project settings.
- Deployment status blocks show deployment state only. They do not represent build duration.
- Cached deployment data remains available during network errors with a stale-data notice.
- Moss stores Vercel credentials in Android-backed secure storage. It has no Moss account, backend, or cloud sync.

Vercel preview deployments and other service integrations are not currently supported.

## Privacy and release status

Widget settings and cached deployment details stay in private app storage. Disconnecting Moss removes the local credential and cached data. It does not revoke the token in Vercel.

Android controls widget placement and background update timing. Updates are not real-time.

Moss is a pre-release project. Privacy and terms disclosures still need final review. Version 1.0.0 has not been published.

## Documentation

- [Contributing](CONTRIBUTING.md)
- [MIT license](LICENSE)

The app's **About and help > Open-source notices** page lists the notices for bundled packages and fonts.
