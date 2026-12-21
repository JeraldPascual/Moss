# Vercel connection design

Branch `02/connect-vercel` depends on unmerged `feat/chubby-widget-catalog` at `1e99033`. No remote is configured and no APK build is requested.

Prefer a headless connection store over authentication/fetching inside React: the API boundary parses provider JSON, the store owns request lifetimes and credentials, SecureStore owns persistence, and screens consume public snapshots without tokens. Start with one active Vercel connection; changing accounts requires disconnect. Instance references and durable cache belong to 03/04.

Persist credentials, a unique connection ID, and selected team only in platform-backed SecureStore. Keep Android backup disabled and configure SecureStore exclusion; reinstall/restore requires reconnection. Biometric prompts cannot gate background widget access. Local disconnect does not revoke a provider token; revocation happens in Vercel settings.

Disconnect invalidates requests and clears public data immediately. Serialize secure writes/deletion so a late write cannot restore access. Deletion failure is visible and blocks reconnect until retry succeeds. Reconnect revalidates identity, scope, and resources. Do not log raw provider responses, headers, or token input. Distinguish authentication, permission, rate limit, malformed data, server, and network failures with fixed messages.

Use official GET `/v10/projects`, `/v7/deployments`, `/v2/user`, and `/v2/teams`. Every deployment request uses `target=production`; All projects omits `projectId`, while a specific project includes it. A selected team adds `teamId`; default scope follows the token. Scoped tokens may forbid user/team discovery, so successful resource access determines validity. Enumerate project/team pages without repeated cursors; expose deployment pages on demand. Parse only needed fields. Dashboard tap actions belong to 03 and must validate any provider URL before opening it. A fresh connection ID on reconnect prevents future widget instances from silently rebinding to another account.

Sources: [deployments](https://vercel.com/docs/rest-api/deployments/list-deployments), [projects](https://vercel.com/docs/rest-api/projects/retrieve-a-list-of-projects), [token scope](https://vercel.com/docs/accounts/access-tokens), [SecureStore/backup](https://docs.expo.dev/versions/latest/sdk/securestore/).
