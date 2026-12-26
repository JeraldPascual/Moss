# Moss design

The app and widgets use the visual rules in this file. Product scope and limitations are summarized in [README](README.md).

## Visual system

- Forest `#173E2C`, lime `#D0EF7A`, warm paper `#F5F3EA`. Shared tokens are in `src/theme.ts`. Preserve this approved direction; missing original-prompt requirements remain unverified.
- Thick, rounded, filled two-tone utility icons. Service marks keep transparent surroundings rather than colored logo tiles.
- Bundled Nunito 600 body, 800 labels, 900 display. Bundle widget fonts into native assets. Text scales and wraps; touch targets are at least 48 dp.
- Widget corners 28 dp; primary surfaces 32 dp; pill controls; padding between 20 and 24 dp. Avoid decorative grids, gradients, redundant wrappers, em dashes, and middle-dot labels.
- Approved logo: enlarged two-green leaf with forest vein, third rounded variant. Keep transparent adaptive foreground separate from forest background; Android owns its launcher mask.

## Widget and catalog treatment

- Configured widgets are full-size overlapping wallet cards. Selection brings a card forward without resizing and animates the stack unless Reduce Motion is enabled. A subtle warm outline separates same-color cards. Manage widget edits only the selected instance.
- No duplicate Services list beneath the wallet. Header Add opens the icon-only service picker; future integrations remain disabled. Broader service management is deferred.
- Empty wallet: static gray falling-leaf artwork above centered Get Started. Optional Guide precedes first setup; returning users can use Add directly.
- Provider widgets may use a cropped service silhouette at 8 to 12 percent opacity behind readable text.
- Vercel uses no decorative silhouette and shows Production only. Small focuses the selected project or All projects, latest status, and up to seven recent deployment-status blocks. Medium uses a Vercel Production header, scope/latest-status row, up to 14 status blocks, a state legend, and an update/stale footer. Large adds up to five recent deployment rows with commit description, project, state, local date/time, and individual dashboard links.
- GitHub Actions widgets show repository workflow runs with optional workflow and branch filters. Preserve each instance's filters when editing. Disconnect clears access and cached runs; reconnect requires explicit configuration for each existing widget.
- Status blocks represent actual deployment states and use equal heights; they do not imply build duration. The HTML reference contains illustrative duration samples, not production data. Cached offline data remains visible with a stale cue; offline without cached deployments is Unavailable, not an empty history. Latest state is not aggregate account health.
- Placement and removal use centered modal popups with dimmed backdrops, Escape/cancel handling, and large-text scrolling. Actual launcher placement remains Android-controlled.
- Existing widget dimensions are launcher-controlled. Editing preserves the provider, derives the preview from the live widget dimensions, and directs resizing to the launcher.
- Press feedback: 150 ms ease-out to 0.96 scale. Reduced motion skips scale. No continuous widget animation.

## Truthfulness

Browser fixtures use sample project names and a visible Demo data label. Actions do not use real tokens, call provider APIs, or persist data. Privacy and Terms remain drafts. Native previews and launcher widgets must use the same components. Test actual dimensions, long text, and accessibility before claiming parity.
