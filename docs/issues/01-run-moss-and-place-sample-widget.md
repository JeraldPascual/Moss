# 01: Foundation and visual approval

**Owns:** Expo catalog, sample widget, build workflow, and visual baseline.

**Blocked by:** None (can start immediately).

**Status:** complete, accepted by the owner on 2026-12-22 without another APK build. The earlier ARM64 sample passed owner-reported placement/resizing on the TECNO LI6; the newer browser design is approved, not native-verified.

Ticket 02 is unblocked. Implement the approved app shell/setup in 02 and real instance wallet behavior in 03. Native verification of the revised UI, fonts, motion, and icon is deferred to 07 when a build is requested.

- [x] Select an Android widget integration with per-instance configuration support and record the choice.
- [x] Approve the third, rounded enlarged-leaf logo variant. Android launchers still apply their own masks.
- [x] The catalog preserves Moss colors and distinguishes the sample from live data; planned integrations cannot be connected. Source reviewed; device visual verification remains pending.
- [x] Document reproducible setup/build commands and establish typecheck, lint, and relevant automated checks.
- [x] Verify widget addition and resizing on the physical phone through scrcpy; owner report and supplied screenshots confirm the sample at small, medium, and large sizes. Picker cancellation, taps, multiple instances, and large text remain unverified.
- [x] Approve the catalog, service picker, combined setup, Guide/info pages, and realistic sample states in [UI stages](../ui-stages.md).

**Deferred, not passed:** new-design phone validation moves to 07 by owner decision. Browser prototypes are not implemented service integrations or proof of native parity.

Complete picker cancellation, taps, instance isolation, and large-text regression belong to 07 rather than repeated foundation criteria.
