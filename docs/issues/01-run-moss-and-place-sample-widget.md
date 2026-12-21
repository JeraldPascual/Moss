# 01: Run Moss and place a sample widget

**What to build:** Install an Expo development build, browse a minimal service catalog, and place an explicitly labeled sample widget on the Android launcher.

**Blocked by:** None (can start immediately).

**Status:** in-progress; ARM64 APK verified, and the owner confirmed the sample works at small, medium, and large launcher sizes on a TECNO LI6 through scrcpy. Visual refinement follows [the UI stages](../ui-stages.md); no new APK build is requested yet.

After the APK handoff, the owner tests through scrcpy. Prioritize the resulting UI feedback, complete this ticket, then proceed to ticket 02.

- [x] Select an Android widget integration with per-instance configuration support and record the choice.
- [ ] The Android development build launches on the physical phone and a labeled sample widget can be added from the picker.
- [x] The catalog preserves Moss colors and distinguishes the sample from live data; planned integrations cannot be connected. Source reviewed; device visual verification remains pending.
- [x] Document reproducible setup/build commands and establish typecheck, lint, and relevant automated checks.
- [x] Verify widget addition and resizing on the physical phone through scrcpy; owner report and supplied screenshots confirm the sample at small, medium, and large sizes. Picker cancellation, taps, multiple instances, and large text remain unverified.
