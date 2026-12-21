# Moss design

Approved 2026-12-22. Mode: Operate. The browser prototype is the visual reference, not proof of native implementation. Scope lives in [product definition](docs/product-definition.md); routes/states live in [UI stages](docs/ui-stages.md).

## Visual system

- Forest `#173E2C`, lime `#D0EF7A`, warm paper `#F5F3EA`. Shared tokens are in `src/theme.ts`. Preserve this approved direction; missing original-prompt requirements remain unverified.
- Thick, rounded, filled two-tone utility icons; recognizable service marks with transparent surroundings, never colored logo tiles.
- Bundled Nunito 600 body, 800 labels, 900 display. Bundle widget fonts into native assets. Text scales and wraps; touch targets are at least 48 dp.
- Widget corners 28 dp; primary surfaces 32 dp; pill controls; padding 20�24 dp. No decorative grids/gradients, redundant wrappers, em dashes, or middle-dot labels.
- Approved logo: enlarged two-green leaf with forest vein, third rounded variant. Keep transparent adaptive foreground separate from forest background; Android owns its launcher mask.

## Widget and catalog treatment

- Configured widgets are full-size overlapping wallet cards. Selection brings a card forward without resizing. A subtle warm outline separates same-color cards. Manage widget edits only the selected instance.
- No duplicate Services list beneath the wallet. Header Add opens the icon-only service picker; future integrations remain disabled. Broader service management is deferred.
- Empty wallet: static gray falling-leaf artwork above centered Get Started. Optional Guide precedes first setup; returning users can use Add directly.
- Provider widgets may use a cropped service silhouette at 8�12% opacity, behind readable text.
- Vercel heading is simply Vercel. Scope occupies the main title; environments sit below project names, including small/history layouts. V1 is Production only.
- Small centers essential project/environment/state. Medium balances project/scope on the left with status and time on the right; history spans the width with stronger dividers. Latest state is not aggregate account health.
- Placement and removal use centered modal popups with dimmed backdrops, Escape/cancel handling, and large-text scrolling. Actual launcher placement remains Android-controlled.
- Press feedback: 150 ms ease-out to 0.96 scale. Reduced motion skips scale. No continuous widget animation.

## Truthfulness

Browser fixtures use LaunchpadPH, 2Agenda, and the portfolio with a visible Demo data label. Actions are simulations with no real tokens/API calls or persistence. Privacy/Terms remain drafts. Native preview and launcher rendering must share implemented widget components; validate real dimensions, long text, and accessibility before claiming parity.
