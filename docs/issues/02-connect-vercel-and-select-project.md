# 02: Vercel connection and setup

**Status:** implemented locally; real-token and revised native UI/device validation remain pending in 07. Depends on completed 01. No APK was built.

- [x] Native app follows the approved shell/setup and Guide/info design, with future services unavailable.
- [x] Vercel connects securely, restores access, and disconnects/reconnects without retaining another account's data.
- [x] All projects or one project shows real production deployments, with loading, empty, error, and retry states.
- [x] Provider and connection tests pass, including cancellation during fetch and account/scope isolation.

[Connection design and API contracts](../vercel-connection.md) carry implementation/security details. Placement and real instance-wallet behavior belong to 03; refresh scheduling belongs to 04.

Validation: 18 tests, TypeScript, ESLint, Expo dependency compatibility and Android JavaScript/Hermes export passed. Provider tests use controlled responses; they do not establish live account access or Android SecureStore behavior. See [validation](../validation.md).
