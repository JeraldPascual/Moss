# Implementation plan

The seven approved tickets live individually under [the local issue directory](../.scratch/moss-v1/issues/). Implement in dependency order and record verification honestly.

## Shape and ownership

Two approaches were considered: a bespoke Kotlin widget bridge beside the Expo app, or an existing Expo-compatible Android widget integration. Prefer the latter when it supports Android instance IDs, configuration activities, resize events, and background handlers; this keeps the Android lifecycle accessible from TypeScript without a second application architecture.

The app owns catalog and connection/configuration screens. Provider code owns validated Vercel responses. Connection storage owns secrets; instance storage owns resource and connection references keyed by Android widget ID. A shared resource cache owns deployment snapshots. Android task handlers render those snapshots for the requested instance.

Start with a labeled sample rendered from the same widget component used by the in-app preview. Do not advertise Vercel as live until the connection and deployment slice works. Add abstractions only when a second real caller needs them.

## Current delivery state

- Tickets approved by the owner; implementation authorized.
- Initial folder has no remote or application. Establish a local signed baseline and feature branch before runtime changes.
- Phone installation, Android build tooling, and GitHub verification require observed evidence; missing tools or access must be reported.
