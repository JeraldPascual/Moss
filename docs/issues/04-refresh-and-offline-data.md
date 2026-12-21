# 04: Refresh and offline data

**Status:** implemented locally; real Android scheduling/process recreation remains in 07.

- [x] Manual/background refresh respects verified Android scheduling and provider rate/retry limits.
- [x] Matching authorized resources share cache/requests; different accounts, teams, environments, and filters remain isolated.
- [x] Failed updates preserve last good data/time and distinguish stale data, authentication, network, and deployment errors.
- [ ] Offline recovery, deduplication, and process-recreation checks pass.

Source checks cover the implemented behavior. Android lifecycle/rendering acceptance is not inferred from Bun tests; see [validation](../validation.md) and [delivery architecture](../widget-delivery.md).
