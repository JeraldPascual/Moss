# 02: Vercel connections and project selection

**What to build:** Enter a Vercel token securely, choose an accessible project, and view real production deployment information in Moss.

**Dependency:** 01, complete.

**Status:** ready. No APK build is authorized by this status change.

- [ ] Port the approved catalog shell, service picker, Guide/info pages, and combined connection/setup flow into Expo as needed for this slice. Browser demo globals are not production storage or authentication.

- [ ] Verify official Vercel authentication, team/project scope, production filtering, pagination, and API response contracts.
- [ ] Offer All projects within the selected account/team and token authorization scope, plus a specific-project filter. Verify both deployment queries; do not treat a latest deployment's state as account-wide health. [Official access-token documentation](https://vercel.com/docs/accounts/access-tokens) confirms scope-aware deployment listing.
- [ ] Token persists in platform-backed secure storage, never in widget configuration, logs, or source.
- [ ] Define backup/restore, local disconnect versus provider revocation, cache cleanup, and reconnect identity before storing credentials.
- [ ] Disconnect removes the credential and affected authorized cache; widgets retain setup references only to show connection-required state. Reconnect uses explicit account/resource selection; an in-flight response cannot restore disconnected data.
- [ ] Accessible projects are selectable; invalid tokens, restricted access, no projects, loading, and network errors have recovery paths.
- [ ] Selected project shows validated live production deployment information.
- [ ] Test connection/project/deployment behavior, disconnect during fetch, reconnect, and account boundaries with controlled provider responses.

Instance placement/edit/removal belongs to 03; scheduling and shared cache mechanics belong to 04. Connection controls can live within service setup rather than requiring a top-level Connections screen.
