# 07: Verify the complete personal-use release

**What to build:** Verify and fix the complete Vercel widget workflow in the installed phone build and configured CI.

**Blocked by:** 05, including its connection, instance, and refresh dependency chain. Ticket 06 is superseded.

**Status:** blocked by 05. This is integrated regression and evidence collection, not another implementation of earlier tickets. Build only when requested.

- [ ] Run typecheck, lint, relevant tests, and Android build; report actual results.
- [ ] On the physical phone verify both add flows, cancellation, reconfiguration, resize, removal, taps, large text, and long content.
- [ ] Verify the newly ported app UI, launcher icon, bundled fonts, and reduced-motion behavior. This was deferred from 01, not passed by browser approval.
- [ ] Verify offline/stale/error recovery, process recreation, persistence, deduplication, and connection lifecycle.
- [ ] Record Android/device/launcher/build versions, defects fixed, remaining limits, and any untested scenarios.
- [ ] Verify latest GitHub checks and signed commit status if a remote exists; otherwise report unavailable remote verification.
- [ ] Keep future integrations visibly unavailable and all credentials/data local; do not publish a release without a request.
- [ ] Check Guide/About and finalize Privacy/Terms against actual data handling, third-party practices, contact details, and licensing before any distribution.
