# Moss design system

Mode: Operate. The companion app is used briefly on a personal Android phone to find and configure home-screen widgets.

The user-defined palette is forest, lime, warm off-white, and rounded forms. Initial semantic colors are maintained in the shared theme module: forest for primary surfaces, lime for emphasis on forest, warm off-white for the app ground, green-tinted text and separators. These are implementation defaults, not recovered original-prompt tokens.

Use Android system typography with scalable text, safe-area insets, scrollable content, and touch targets of at least 48 dp. Service rows wrap at narrow widths and larger font scales. Widget labels identify example data explicitly. The in-app sample preview uses the same Android widget component as the home-screen sample.

Surfaces use 24 dp rounding; controls use rounded ends. Avoid decorative gradients, fabricated service metrics, and unavailable connection controls. Widget states use words as well as color.

Current rendering has not been verified on a device. Theme variants and large-text launcher behavior require the physical-phone validation ticket.
