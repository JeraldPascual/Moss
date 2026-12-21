# 07: Verify the complete personal-use release

**What to build:** Verify and fix the complete Vercel widget workflow in the installed phone build and configured CI.

**Blocked by:** 05: Add medium deployment history; 06: Reconfigure, disconnect, and reconnect.

**Status:** ready-for-agent

- [ ] Run typecheck, lint, relevant tests, and Android build; report actual results.
- [ ] On the physical phone verify both add flows, cancellation, reconfiguration, resize, removal, taps, large text, and long content.
- [ ] Verify offline/stale/error recovery, process recreation, persistence, deduplication, and connection lifecycle.
- [ ] Record Android/device/launcher/build versions, defects fixed, remaining limits, and any untested scenarios.
- [ ] Verify latest GitHub checks and signed commit status if a remote exists; otherwise report unavailable remote verification.
- [ ] Keep future integrations visibly unavailable and all credentials/data local; do not publish a release without a request.
