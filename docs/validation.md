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

## Initial foundation gaps

- `expo run:android --device` cannot resolve the Android SDK. The expected default SDK directory is absent; `ANDROID_HOME` is unset. ADB is available within the existing scrcpy installation but is not on the normal command path.
- ADB currently lists no connected devices. Installation, widget placement/resizing/taps, screenshots, and large-text visual acceptance have not run.
- A direct Gradle APK attempt downloaded Gradle and started build preparation, then was stopped after Expo independently confirmed the missing SDK. No APK was produced; JavaScript export is not an APK build.
- No GitHub remote exists, so pushing, opening a PR, GitHub Verified status, and actual CI results are unavailable.
- Bun audit reports two moderate minimatch advisories in the Expo/tooling dependency chain. `bun audit fix` cannot resolve them within Expo fingerprint's dependency range. No forced major override was added.

## Chubby UI and standalone build follow-up

- The owner requested rounded, filled two-tone icons and a thick UI treatment. Nunito fonts are bundled for the app and native widgets; the standalone build includes their license.
- Typecheck, lint, seven existing widget checks, Expo prebuild, and Android JavaScript export passed after the UI refinement. Independent source reviews found no remaining actionable issues.
- A browser phone mockup supports catalog, service icons, service widget concepts, home-screen example, and text-size inspection. The silhouette-backed Vercel and GitHub concepts are example data, not live integrations or native screenshots.
- The Android SDK, NDK, CMake, and platform/build tools have now been installed in ignored local task storage, resolving the initial missing-SDK gap.
- Native compilation exposed Windows Ninja path limits, then parallel compiler memory exhaustion. The build now uses short checkout-specific native cache paths, bounded object paths, and serial native compile/link pools.
- The standalone build targets ARM64 only, uses a full JDK 17 with `jlink`, and limits Gradle to one worker with a 1 GB heap and in-process Kotlin compilation. The build script rejects a configured Java runtime without `jlink` before generating the native project.
- Metro's default parallelism stalled during embedded JavaScript packaging on this machine. Limiting Metro to two workers completed the 777-module bundle in about 14 seconds; lint passed after the configuration change.
- The local ARM64 release-mode APK build succeeded on 2026-12-21. The APK is 27,851,728 bytes; Android `apksigner verify --verbose` passed using APK Signature Scheme v2. Package inspection confirmed `me.jeraldpascual.moss`, version `0.1.0`, minimum API 24, target API 36, and only `arm64-v8a` native code. This is a debug-key-signed personal preview, not a published release.
- The updated dependency audit reports five moderate advisories: two in minimatch and three in the CSS selector parser included by react-native-svg. The app uses authored static SVG geometry and does not accept external SVG/CSS input. No cross-major dependency overrides were introduced.
- The owner will handle phone testing. APK generation does not establish correct installation, launcher interaction, font scaling, or visual rendering on that device.

## Resume

The owner confirmed sample placement and resizing at small, medium, and large on a TECNO LI6 through scrcpy, with supplied screenshots of medium and large layouts. Picker cancellation, tap behavior, multiple instances, and large-text launcher behavior remain unverified.

The follow-up UI source removes logo tiles, adds reduced-motion-aware press feedback, and configures enlarged leaf launcher assets. The browser preview covers catalog, service detail, configuration, connections, widget concepts, and icon masks. Seven views showed no horizontal overflow at default and 200% text on a 390 px browser viewport. These are browser layout checks, not native acceptance of the new source. No new APK was built, as requested.

Review [the UI stages](ui-stages.md) before requesting the next build. Finish ticket 01's physical acceptance and UI feedback before treating its dependent tickets as unblocked.

## Wallet catalog and setup review

The owner approved the rounded enlarged-leaf logo. The browser now combines service detail, connection, and instance configuration on one setup page, using realistic sample projects and simulated account access. The catalog has full-size overlapping cards; selection moves a card to the front without expanding it. Service previews contain setup actions, with future integrations unavailable.

Source typecheck, lint, and seven widget checks passed. Browser checks confirmed constant 230 px card heights during selection, scope selection, a cross-project deployment feed, disconnect disabling placement, and small-widget text staying within bounds across six states at 200% text size. Visible demo text contains no em dashes. These checks do not establish native rendering of the revised design. No APK was rebuilt.

Vercel's official access-token documentation confirms deployment listing within the selected token/team scope. Actual provider integration and pagination remain ticket 02 work. All projects is now the default design scope, with a per-instance project filter; it is not an aggregate-health metric.

## Setup and placement state review

The browser preview now includes a centered Get Started empty state, sample-token connection states, project-loading/empty/error recovery, existing-instance edit/cancel/remove, and app/picker placement outcomes. No provider requests, real credentials, durable storage, or native placement are involved.

- Typecheck, lint, seven existing widget checks, and diff whitespace checks passed.
- Browser interaction checks passed for empty-wallet setup, successful sample-token connection, invalid-token recovery, cancelled disconnect, and confirmed disconnect clearing the sample field and disabling placement.
- Editing cancellation preserved all instance settings; saving changed only the selected instance; cancelled removal preserved the wallet and confirmed removal removed only that instance.
- Placement cancellation created no instance. Opening the prompt created no instance. Confirmation created exactly one. Project retry and picker fallback returned to usable configuration.
- All 16 flow scenarios showed no horizontal overflow at 200% text size, with no page errors during the scenario check.

These results verify the browser demo, not the Android implementation. Ticket 01 remains open for visual acceptance and the next requested phone build. No APK was built in this pass.

## Metadata and popup refinement

Browser checks confirmed exact right-edge alignment of service status/time, Production labels in small layouts and history, a plain Vercel heading, and no small-widget text overflow across six states at 200% text size. The separate service-icon view contains no sample projects, counts, or deployment activity. Muted leaf artwork occupies the empty wallet above Get Started.

Placement and removal now use modal dialogs over setup. The default placement dialog matched the phone content area's horizontal and vertical center exactly. Removal exposed one pair of confirmation actions. Keyboard Escape and cancellation preserved instance counts; the large-text popup stayed within the viewport and had no horizontal overflow. Typecheck, lint, and seven existing widget tests passed. These are browser checks only; no APK was built.

## Service picker and app information

The browser catalog now shows configured widgets, Add, and an About and help menu. Add opens the centered service-icon picker directly; Get Started opens the optional Guide, which links to the same picker. Guide, About, Privacy, and Terms are available from the information menu. Policy text is visibly draft and separates planned release behavior from the current simulation.

Browser checks passed for both service-selection entry points, Vercel selection opening connection/setup, Escape dismissing the picker, menu navigation, and Add bypassing onboarding. All four information pages and the icon picker showed no horizontal overflow at 200% text size; the picker icons have transparent surroundings and future services are disabled. Typecheck, lint, and seven existing widget tests passed. Service management, actual provider access, final policy approval, and native rendering remain pending. No APK was built.

## Owner acceptance, 2026-12-22

The owner approved the design baseline and accepted issue 01 without another build, relying on the earlier sample phone test. This closes foundation/design acceptance only. The browser app shell still needs porting into Expo in 02/03; revised native UI, icon/font/motion, and integrated launcher checks remain in 07. Issue 02 is ready. No new APK, phone run, CI result, or provider integration is implied.

## Release acceptance matrix

When a build is requested, record device/Android/launcher/build versions and verify: both add entry points; cancel/edit/remove isolation; small/medium resize; dashboard/configuration taps; long content and large text; icon/fonts/reduced motion; loading/empty/stale/offline/errors; background/process recreation; persistence; deduplicated fetching and authorization boundaries; disconnect/reconnect. Record untested cases, actual CI/commit-signature evidence, and fixed defects. Browser approval does not pass this matrix.


## Issue 02 local implementation, 2026-12-22

Branch `02/connect-vercel` depends on unmerged `feat/chubby-widget-catalog` at `1e99033`. Native screens now implement Add/service selection, secure Vercel setup, team/project selection, small/medium production-data previews and Guide/About/Privacy/Terms. Future integrations and live placement remain unavailable. The existing sample provider remains in the launcher picker.

- Bun tests: 18 passed, 44 assertions. Provider responses are controlled test inputs. Coverage includes production/project filters, pagination, scoped-token discovery, restore, unique connection identities, failed secure deletion, late credential writes, account switches, revoked access and cancellation races.
- TypeScript and ESLint passed. Expo dependency compatibility passed. Android JavaScript/Hermes export passed with 889 modules and three Nunito assets; this is not an APK or native runtime check.
- SecureStore is configured with backup exclusions and Android backup disabled. Actual Android persistence, network access with a real token, font/layout/motion and launcher behavior require a requested build and device checks in 07.
- No remote is configured. No PR, CI result, GitHub Verified status, release or new APK is available. Commits are signed and verified locally.

Per-instance placement/configuration belongs to 03; durable provider cache and scheduling belong to 04. Selected project and size are session-only until 03. Disconnect clears public data and secure access; revocation remains a Vercel settings action.

The two-axis review found an icon-only picker mismatch and fetched history hidden by the compact preview. Both were corrected: accessible icon-only choices remain disabled for planned services, and all fetched deployments appear in a separate setup history list. No account/scope or credential-lifetime defect was identified.


## Combined 03/04/05 personal preview, 2026-12-22

Implementation is stacked above `ba4caa6` on issue-prefixed 03, 04, 05, and 07 branches with separate signed commits. No branch was merged or published.

- 35 Bun tests passed with 93 assertions. TypeScript, zero-warning ESLint and Expo dependency compatibility passed. The Android boundary is replaced in Bun widget tests; native pixel layout and bridge behavior are not established by these tests.
- Tests cover independent persisted settings, restoring an unconfigured live ID, cached service recreation, scope keys, shared requests, offline last-good data/time, persistent retry limits, revoked in-flight results, validated dashboard URLs, and dimension/text-based content selection.
- The stale-time regression was demonstrated against the prior renderer: expected `Updated`, received `Stale data. Offline.`. It passes after preserving the time beside the failure indicator.
- Standards review identified undersized actions and duplicate draft construction. Spec review identified lost tile identity after saved-settings removal, filtered preview scope, and a hidden stale timestamp. Both reviewers confirmed the corrections; action targets are 48 dp and save/placement share one settings builder.
- Expo prebuild generated both Vercel providers with 2x2/4x2 targets, horizontal/vertical resize, required configuration activity, and 1,800,000 ms updates. The owned native package/confirmation receiver is registered and application backup remains disabled.
- ADB listed no connected devices. No real credential, phone, emulator, launcher, Android process-recreation or actual scheduling test has been claimed. The browser preview remains a separate simulation. These checks remain open in 07.

The personal APK remains version 0.1.0 with Android versionCode 2, ARM64 only and bundled JavaScript. It is not v1.0.0. Final distribution policies, dependency notices/contact approval, device matrix, and owner release approval remain pending. There is no remote, PR, GitHub CI or GitHub Verified evidence.

A final shared-vault regression covers concurrent setup roots: queued credential writes complete before disconnect revokes/deletes access, revoked identities cannot be written again, and a fresh identity remains usable. Other app roots synchronize account changes without exposing credentials. Targeted standards review found no defect.

The minimum 110 dp layout regression first failed (`minimal` expected true, received false) and then passed after reserving full-height actions only where they fit. Compact layouts retain essential production/state content, update time where space permits, and the full status in the accessibility label. Wallet cards avoid a duplicate heading that consumed preview height. Native pixel acceptance remains pending.


### APK build and inspection

The ARM64 release-mode personal APK built successfully in 17 minutes 55 seconds (644 Gradle tasks). Android lintVital passed. JavaScript/Hermes packaging included 899 modules and three app assets; native Java compilation included the owned bridge. The previous foundation APK is retained locally as `moss-0.1.0-foundation.apk`.

- Output: `.scratch/builds/moss-0.1.0-preview.apk`, 28,700,473 bytes. Application source commit `6f9fc29`; later changes only record documentation/evidence.
- Package `me.jeraldpascual.moss`, version `0.1.0`, versionCode `2`, minimum API 24, target API 36, compile API 37. APK inspection found only `arm64-v8a` native libraries.
- `apksigner verify --verbose --print-certs` passed with APK Signature Scheme v2. Signing uses the Android debug identity for personal sideloading, not a distribution key.
- Inspection found the embedded `assets/index.android.bundle`, Nunito 600/800 widget fonts, Nunito font license, and owned native bridge class. App font assets were bundled by Metro. This build opens without Metro; actual launch/visual/launcher behavior still needs the phone walkthrough.
- SHA-256: `CFBD14C0BB747F6B39AE4BEDCC8FC57B537C6C300F40DD415C65A2D36874EDE6`.

No APK was installed and no release was published. The [personal walkthrough](issues/07-verify-personal-use-release.md#personal-apk-testing-walkthrough) is ready for the owner. Third-party Gradle/Kotlin deprecation warnings were emitted; they did not fail this build.
