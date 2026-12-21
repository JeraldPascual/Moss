# Moss design system

Mode: Operate. The companion app is used briefly on a personal Android phone to find and configure home-screen widgets.

The user-defined palette is forest, lime, warm off-white, and rounded forms. Initial semantic colors are maintained in the shared theme module: forest for primary surfaces, lime for emphasis on forest, warm off-white for the app ground, green-tinted text and separators. These are implementation defaults, not recovered original-prompt tokens.

The owner requested a thick, chubby UI based on a supplied reference of filled, two-tone rounded icons. Use bundled Nunito SemiBold for body copy, ExtraBold for labels, and Black for display text. Service marks sit directly on the page with transparent surroundings; remove colored tiles and enclosing badges. Utility icons retain rounded, filled two-tone geometry from the reference. Service names remain explicit, and unavailable integrations remain visibly unavailable.

Keep scalable text, safe-area insets, scrollable content, and touch targets of at least 48 dp. Service rows wrap at narrow widths and larger font scales. Widget labels identify example data explicitly. The in-app sample preview uses the same Android widget component as the home-screen sample. Bundle widget fonts into native assets so launcher rendering does not depend on the app loading fonts first.

Primary sample surfaces use 32 dp rounding, widgets 28 dp, and controls rounded ends. Use generous 20–24 dp padding. Place icons without additional background shapes. Avoid decorative gradients, patterned backgrounds, fabricated service metrics, and unavailable connection controls. Widget states use words as well as color.

Provider widget direction: use a large, cropped silhouette of the service mark behind the content, around 8–12% opacity. Keep provider names and status text explicit and fully readable. The silhouette supplies service identity rather than information. Initial Vercel and GitHub examples are design concepts with clearly labeled example data; a concept is not a working integration.

Write plain labels and use layout hierarchy instead of decorative middle-dot separators between text fragments.

Design reviews use realistic sample content for LaunchpadPH, 2Agenda, and the portfolio. Mark the browser frame as Demo data, keep actions explicitly simulated, and show meaningful deployment times/history, loading, empty, stale, error, and disconnected states. Production availability in the native app remains unchanged until integration work is accepted.

The catalog uses full-size overlapping cards for configured widget instances. Selecting a card moves it to the front while every card keeps its dimensions. A separate Manage widget action opens setup. The header's Add action opens an icon-only service picker; a second service-preview list is omitted from the main page. Planned integrations stay unavailable. The reference supplies the stacking interaction; Moss retains its forest/lime/paper palette and chubby icon system.

Medium Vercel layouts balance scope/project information against the latest deployment status, then use full-width rows with project names, right-aligned states, and separate times. Small layouts center the essential project/state information. Metadata uses layout, not em dashes. All projects remains scoped to the selected authorized account/team.

Provider headings use only Vercel; scope remains in the main title. Environment labels sit beneath project names, including small widgets and history rows. The v1 samples show Production because preview deployments remain outside the current release. Status and time share a right-aligned group, and history dividers are visibly stronger. The empty wallet pairs Get Started with a static, grayed falling-leaf arrangement. A separate service-icon view contains names and availability/setup actions without sample account activity.

Placement and removal confirmations appear as modal popups centered in the phone preview, with a dimmed backdrop, keyboard dismissal, and scrolling for large text. They do not add separate app pages. Actual Android placement remains controlled by the launcher.

Get Started opens a short optional guide. Add remains a direct path to service selection. An overflow menu contains Guide, About, Privacy, and Terms; reading pages use clear headings, a Widgets back action, and plain prose. Policy copy stays visibly draft until it matches the implemented release. Future service management is not implied by the current picker.

App identity uses the existing leaf enlarged to fill the icon canvas, with its two greens and forest vein. The owner approved the third, rounded variant. Maintain separate transparent adaptive foreground and solid forest launcher background; the launcher owns the actual mask. The rounded mark is the preferred composed logo, with no tiny leaf centered inside a second tile.

Interaction feedback uses a 150 ms ease-out press to 0.96 scale, restoring on release. Reduced motion keeps static opacity feedback and skips scale. Future navigation should preserve continuity without delaying tasks. Static launcher widgets have no continuous animation.

The owner confirmed the installed sample works at small, medium, and large launcher sizes on a TECNO LI6 through scrcpy. This supports resize acceptance for the sample, not verification of service layouts, the latest icon/motion changes, theme variants, or large-text behavior. Follow [the UI stages](docs/ui-stages.md) before the next build.
