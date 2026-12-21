# Product scope

Moss is a personal, Android-first collection of independent configurable home-screen widgets. Widgets are the product; the app discovers services, connects accounts, configures instances, and optionally shows details. React Native + Expo remains the stack, Bun the package manager. Test an installed native build through scrcpy; Expo Go is insufficient. No Moss backend, Moss login, or cloud synchronization.

## V1

Vercel production deployments in small and medium layouts. Default to All projects within the selected authorized account/team; allow a per-instance project filter. Small shows the latest deployment and project; medium adds a cross-project feed or project history. Latest deployment state does not describe every project's health. Preview deployments are deferred.

A connection is authorized access to an external account, initially through a manually entered Vercel token. Store secrets in platform-backed secure storage; store connection references, per-widget settings, and cached results locally. Disconnect removes the credential and affected cache; provider-token revocation is separate. Resolve backup, reconnect identity, and in-flight cleanup before implementation.

Each Android instance owns service/type, account/resource scope, layout, and display settings. Editing, resizing, cancelling, or removing one leaves others intact. Share cached data and deduplicate requests only within matching authorization/scope boundaries.

## Widget contract

- Define data, authentication, supported sizes, tap actions, refresh policy, and loading/stale/empty/error states per type.
- Target small about 2 by 2, medium 4 by 2, large 4 by 4 only when useful. Actual Android dimensions and resize behavior select layouts. Never stretch a small design or clip large text/long content.
- Support app-initiated placement and Android picker configuration, including cancellation.
- Deployment taps open the correct provider dashboard; configuration opens Moss. Failed refresh preserves last good data, update time, and a distinct failure indicator. Respect Android scheduling and provider limits; no real-time guarantee.

## Later integrations

After Vercel: GitHub with a verified, chosen purpose, then useful large layouts. Copilot uses only officially available usage information and remains separate from GitHub. Reddit requires verified official API/authentication/terms/access; never substitute scraping. Planned integrations stay unavailable until functional.

[DESIGN](../DESIGN.md) owns visuals. [UI stages](ui-stages.md) owns navigation/states. [Tickets](issues/README.md) own implementation order. [Detailed specification](moss-v1-spec.md) retains user stories and candidate ideas. Original unprovided prompt requirements cannot be claimed as validated.
