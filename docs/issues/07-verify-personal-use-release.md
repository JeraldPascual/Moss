# 07: Validate v1.0.0

**Status:** in progress. The combined 03/04/05 ARM64 personal APK is built and signature-verified. Device acceptance and v1.0.0 release approval remain open; nothing is published.

- [x] Source checks and local Android build/signature checks pass. GitHub CI remains unavailable without a remote.
- [ ] The [device acceptance matrix](../validation.md#release-acceptance-matrix) passes on the physical phone, with actual versions and coverage recorded.
- [ ] Guide/About, Privacy/Terms, contact/licensing, and data-handling disclosures match the implemented app; future services stay unavailable.
- [ ] Remaining limits are documented and the owner approves v1.0.0 before the GitHub release/APK publication.

Native UI/icon/font/motion checks deferred from 01 are included in the matrix. Missing remote/GitHub verification must be reported, not inferred.

## Personal APK testing walkthrough

Use the ARM64 personal preview on the phone, with scrcpy for viewing and control. This is a standalone build; Metro and the computer are not required after installation. Record the phone model, Android version, launcher, and APK version before testing.

1. **Install/update.** Install the supplied preview APK over the existing Moss sample. Keep existing app data. If Android refuses the update, report the exact error before uninstalling, since uninstalling removes local settings and credentials.
2. **First open.** Expect the leaf branding, empty wallet with Get Started, Add, and About and help. Get Started opens Guide; Add opens the service icons directly. Only Vercel is enabled. Guide, About, Privacy, and Terms should open and return normally. Policies remain preview drafts.
3. **Connect Vercel.** Add > Vercel. Paste an access token authorized for the intended account/team's projects and deployments, then connect. Choose the team scope and confirm actual project names. All projects should be the default. Production is the only supported environment. Latest state describes one deployment, not the health of every project.
4. **Place the first widget.** Choose Small and All projects. Add widget opens the centered Moss explanation; Open Android placement opens the launcher's prompt. Cancel once: no new wallet card or saved widget should appear. Repeat and confirm, then return to Moss and tap Done. Expect one configured card and one home-screen tile.
5. **Place a second widget differently.** Add another Vercel widget, select a specific project and Medium, then confirm placement. Expect two independent cards/tiles. Tap exposed cards to move them forward; their height should not expand. Their scope and deployment content should differ when the underlying data differs.
6. **Try Android's picker.** Long-press the home screen > Widgets > Moss > Vercel small or medium. Moss setup should open. Cancel once and confirm no extra configured instance remains. Repeat, save, and confirm the launcher's placement flow. The existing two widgets must keep their settings.
7. **Resize and tap.** Resize a tile narrow and wide. Small should focus on project, Production, and state. Wider layouts add history when the actual dimensions/text size allow it. A deployment tap opens its Vercel dashboard when a valid provider link is available. Configure opens that particular widget in Moss. Check longer project names and a larger Android text-size setting, then restore the normal text size. At minimum size, extra actions/history may be omitted; resize to expose Refresh.
8. **Edit/cancel/remove one.** Configure one widget, choose another project, then Cancel: its saved project stays unchanged. Repeat and Save: only that instance changes. Cancel removal once, then remove its saved settings. Other instances remain unchanged. The launcher tile itself stays until removed through Android; its Configure tap should let the same tile be configured again, without requesting a new tile.
9. **Refresh and offline behavior.** After a successful update, wait at least one minute before manual Refresh. Turn off network access and refresh again after that interval. Cached deployment content and its last successful time should remain with a stale/error indication. Restore networking; wait for the displayed retry delay, then refresh. A successful update clears the failure indication. Repeated taps inside the one-minute throttle or retry deadline may not issue another request. A rate limit may require a longer wait.
10. **Close and reopen.** Swipe Moss from Recents and reopen it. Account access, cards, and saved scopes should remain. For a process-restart check, force-stop Moss through Android settings, then explicitly reopen it and verify settings/manual refresh. Test normal background scheduling separately with Moss allowed to run; Android can delay the nominal 30-minute update.
11. **Disconnect/reconnect.** Disconnect Vercel. Existing tiles should stop displaying account data and ask for setup; their saved references must not silently attach to a different account. Connect again and explicitly use the connected account when reconfiguring an old tile. Confirm another widget is not changed accidentally.

If a check fails, capture the step number, actual behavior, screenshot, phone/Android/launcher versions, and whether networking was enabled. Keep the access token out of screenshots and messages. Passing this walkthrough supplies phone evidence for the device matrix; it does not approve or publish v1.0.0.
