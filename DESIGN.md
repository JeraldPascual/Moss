# Moss design system

Mode: Operate. The companion app is used briefly on a personal Android phone to find and configure home-screen widgets.

The user-defined palette is forest, lime, warm off-white, and rounded forms. Initial semantic colors are maintained in the shared theme module: forest for primary surfaces, lime for emphasis on forest, warm off-white for the app ground, green-tinted text and separators. These are implementation defaults, not recovered original-prompt tokens.

The owner requested a thick, chubby UI based on a supplied reference of filled, two-tone rounded icons. Use bundled Nunito SemiBold for body copy, ExtraBold for labels, and Black for display text. Pair the forest/lime/cream system with small lilac, sky, and peach service-icon fields. Icons are authored SVG geometry with full silhouettes and rounded strokes; service names remain explicit. Preserve recognizable provider cues without treating unavailable integrations as interactive.

Keep scalable text, safe-area insets, scrollable content, and touch targets of at least 48 dp. Service rows wrap at narrow widths and larger font scales. Widget labels identify example data explicitly. The in-app sample preview uses the same Android widget component as the home-screen sample. Bundle widget fonts into native assets so launcher rendering does not depend on the app loading fonts first.

Primary sample surfaces use 32 dp rounding, widgets 28 dp, and controls rounded ends. Use generous 20–24 dp padding and filled icon tiles. Avoid decorative gradients, fabricated service metrics, and unavailable connection controls. Widget states use words as well as color.

Provider widget direction: use a large, cropped silhouette of the service mark behind the content, around 8–12% opacity. Keep provider names and status text explicit and fully readable. The silhouette supplies service identity rather than information. Initial Vercel and GitHub examples are design concepts with clearly labeled example data; a concept is not a working integration.

Write plain labels and use layout hierarchy instead of decorative middle-dot separators between text fragments.

Current rendering has not been verified on a device. Theme variants and large-text launcher behavior require the physical-phone validation ticket.
