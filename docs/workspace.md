# Workspace map

| Location | Contents |
| --- | --- |
| `src/screens/` | Native shell, connection/setup, deployment previews and information pages |
| `src/instances/` | Validated per-widget records and private Android persistence bridge |
| `native/moss/`, `plugins/` | Owned pin-success callback/storage bridge and reproducible Expo registration |
| `src/vercel/` | Parsed API boundary, connection state machine and SecureStore adapter |
| `src/components/`, `src/widgets/` | Shared icons and Android widget rendering/handlers |
| `assets/branding/` | Leaf icon source and launcher assets |
| `design/` | Reviewable phone design preview; run `bun run preview:design` |
| `docs/` | Product/specification, implementation plan, UI stages and validation |
| `docs/issues/` | Approved numbered tickets and their acceptance checklists |
| `scripts/` | Reproducible build and preview commands |
| `tests/` | Automated behavior checks |
| `.scratch/` | Ignored local Android tooling, downloads, logs and the existing test APK |
| `android/`, `dist/`, `node_modules/` | Generated native project, exports and dependencies; ignored |

Expo entry points and tool configuration stay at the repository root. Generated folders are hidden from the workspace Explorer through project settings, but remain available on disk. Preserve local SDK/JDK and native caches so a layout review does not require reinstalling build tools.

Loose setup logs, downloads, and one-off build scripts are retained under `.scratch/archive/`. The maintained preview replaces the earlier ignored prototype. Launcher PNGs are committed beside their SVG sources; `scripts/render-branding.ps1` regenerates them on Windows without extra dependencies.

## Android setup and builds

Use a supported Node LTS, full JDK 17 with jlink, and Android SDK; set JAVA_HOME and ANDROID_HOME. Windows native caches use short checkout-specific paths and serial compile pools. Metro is limited to two workers.

### Physical phone with scrcpy

1. Install an Android SDK and compatible JDK, configure `ANDROID_HOME` and `JAVA_HOME`, and put the SDK platform-tools on the command path.
2. Enable USB debugging on the phone, connect USB, and accept its authorization prompt. Confirm `adb devices -l` lists the device as `device`.
3. Run `bun run android` to compile and install the Moss development build. Expo Go does not include the widget native module.
4. Run scrcpy to control the phone. Use the launcher's widget picker for the existing sample. Live Vercel setup is available from Add and the launcher picker.
5. Confirm placement, resizing, and tapping the sample to open Moss. All sample content must remain labeled as example data.

For later sessions, start Metro with `bun start`; use `adb reverse tcp:8081 tcp:8081` for a USB connection if needed. Rebuild after native dependency or widget config changes.

### Standalone personal-test APK

With the Android SDK and a full compatible JDK configured, run `bun run build:apk`. Set `JAVA_HOME` to the JDK, including its `jlink` tool; an IDE's trimmed Java runtime may be insufficient. This generates the native project and builds a release-mode APK with JavaScript, fonts, the font license, and the ARM64 phone architecture included. The output is placed under `.scratch/builds/`. It opens without Metro or a connected computer. This personal test build requires a 64-bit ARM Android OS.

This preview uses the generated project's Android debug signing identity for personal sideloading. Git commit signatures are separate. Store distribution requires a dedicated release-signing setup.

On Windows, the build script keeps native intermediates in a short, checkout-specific directory under the user's `.cache/moss-native/` and limits object-path lengths for Ninja. The source checkout stays in place.
