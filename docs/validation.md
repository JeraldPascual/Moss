# Foundation validation

Recorded during the initial Android widget foundation work. These results describe a local run, not GitHub Actions or a release.

## Passed

- Bun frozen-lockfile installation and Expo dependency compatibility check.
- TypeScript typecheck and Expo ESLint configuration, with zero warnings.
- Seven Bun checks covering widget event dispatch, deletion, unrelated providers, minimum-size content, and larger accessibility text.
- Expo Android native-project generation, including the sample widget provider, resize declaration, and disabled application backup.
- Android JavaScript/Hermes export through Metro.
- Independent standards and ticket-scope source reviews. The standards review identified a minimum-size layout risk; the fix uses available dimensions and font scale to select compact content. Regression checks first failed because the compact sample still contained extra detail, then passed after the fix.

The native widget boundary is replaced in Bun lifecycle/content checks. Those checks verify dispatch and content selection, not Android pixel layout or native module compatibility.

## Pending or blocked

- `expo run:android --device` cannot resolve the Android SDK. The expected default SDK directory is absent; `ANDROID_HOME` is unset. ADB is available within the existing scrcpy installation but is not on the normal command path.
- ADB currently lists no connected devices. Installation, widget placement/resizing/taps, screenshots, and large-text visual acceptance have not run.
- A direct Gradle APK attempt downloaded Gradle and started build preparation, then was stopped after Expo independently confirmed the missing SDK. No APK was produced; JavaScript export is not an APK build.
- No GitHub remote exists, so pushing, opening a PR, GitHub Verified status, and actual CI results are unavailable.
- Bun audit reports two moderate minimatch advisories in the Expo/tooling dependency chain. `bun audit fix` cannot resolve them within Expo fingerprint's dependency range. No forced major override was added.

## Resume

Install/configure the Android SDK and a compatible JDK, expose platform-tools through the command path, connect and authorize the USB-debugging phone, then follow [the development instructions](../README.md). Finish ticket 01's physical acceptance before treating its dependent tickets as unblocked.
