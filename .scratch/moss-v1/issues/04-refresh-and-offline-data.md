# 04: Refresh widgets and preserve offline data

**What to build:** Keep widgets current through shared authorized-resource fetching and preserve useful data when updates fail.

**Blocked by:** 03: Place independent small Vercel widgets.

**Status:** ready-for-agent

- [ ] Resolve and document background/manual refresh policy against official Android and Vercel limits before scheduling.
- [ ] Cache and in-flight requests are shared for identical authorized resources without crossing connection boundaries.
- [ ] Failed refresh retains last successful deployment data, update time, and an understandable stale/error indicator.
- [ ] Authentication errors are distinguished from network errors and deployment failures.
- [ ] Refresh survives ordinary app backgrounding/process recreation and respects provider retry/rate-limit guidance.
- [ ] Test shared-resource deduplication, offline recovery, empty results, and authorization boundaries.
