# 01: Foundation and visual approval

**Owns:** Expo catalog, sample widget, build workflow, and visual baseline.

**Blocked by:** None (can start immediately).

**Status:** in-progress; ARM64 APK verified, and the owner confirmed the sample works at small, medium, and large launcher sizes on a TECNO LI6 through scrcpy. Visual refinement follows [the UI stages](../ui-stages.md); no new APK build is requested yet.

The next gate is visual approval, then a phone check when another build is requested. Ticket 02 starts after the visual baseline is accepted.

- [x] Select an Android widget integration with per-instance configuration support and record the choice.
- [x] Approve the third, rounded enlarged-leaf logo variant. Android launchers still apply their own masks.
- [x] The catalog preserves Moss colors and distinguishes the sample from live data; planned integrations cannot be connected. Source reviewed; device visual verification remains pending.
- [x] Document reproducible setup/build commands and establish typecheck, lint, and relevant automated checks.
- [x] Verify widget addition and resizing on the physical phone through scrcpy; owner report and supplied screenshots confirm the sample at small, medium, and large sizes. Picker cancellation, taps, multiple instances, and large text remain unverified.
- [ ] Approve the catalog and Vercel setup flow with realistic sample content, following [UI stages](../ui-stages.md). Connection management may be embedded rather than a separate screen.
- [ ] When a build is requested, check the approved UI, fonts, motion, and icon on the phone. Record unavailable coverage in [validation](../validation.md).

Complete picker cancellation, taps, instance isolation, and large-text regression belong to 07 rather than repeated foundation criteria.
