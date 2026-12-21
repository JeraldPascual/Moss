# 03: Independent small widgets

**Status:** implemented locally on stacked issue branches; native acceptance remains in 07.

- [x] Add from Moss or Android's picker; cancellation preserves existing widgets.
- [x] Real instance-backed wallet settings support independent edit/remove for different scopes and projects.
- [x] Small widgets show the latest production deployment/project and clear data states; taps open the correct dashboard or configuration.
- [ ] Instance isolation and launcher lifecycle checks pass.

Use [product scope](../product-definition.md) for instance identity/authorization rules and [DESIGN](../../DESIGN.md) for native/preview parity. Removal stops instance-specific work, not other widgets.

Source checks cover the implemented behavior. Android lifecycle/rendering acceptance is not inferred from Bun tests; see [validation](../validation.md) and [delivery architecture](../widget-delivery.md).
