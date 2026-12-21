# Implementation map

Start with [README](../README.md) for status, [ticket index](issues/README.md) for order, and [product scope](product-definition.md) for requirements. This file records responsibility boundaries only.

- App: catalog wallet, service picker, Guide/info, combined connection/configuration, launcher handoff.
- Connection storage: secure tokens and account lifecycle. Instance storage: settings keyed by Android widget ID, without secrets.
- Provider: validated Vercel responses and authorized scopes. Resource cache: shared snapshots/in-flight requests keyed by connection, account/team, environment, and filter.
- Android widget tasks: render snapshots for the requested instance, handle resize/update/removal independently.

Use the selected react-native-android-widget Expo integration before adding custom native infrastructure. Add abstractions only when a real second caller needs them.

Issue 01 is accepted without another build. Implement the approved browser app shell/setup in 02, real wallet/instance behavior in 03, refresh in 04, medium history in 05, then final native regression in 07. Ticket 06 was folded into 02/03. Browser globals and fixtures are not production persistence or provider logic.
