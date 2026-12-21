# 05: Medium deployment history

**Status:** implemented locally; native visual/resize acceptance remains in 07.

- [x] Medium adds useful cross-project or project history with project, environment, state, time, and correct deployment links.
- [x] Layout follows actual dimensions; resize preserves configuration and handles long content/large text without clipping.
- [ ] Native rendering and previews follow [DESIGN](../../DESIGN.md); small stays focused on the latest deployment.

Phone regression and inherited refresh behavior are covered by 07.

Source checks cover the implemented behavior. Android lifecycle/rendering acceptance is not inferred from Bun tests; see [validation](../validation.md) and [delivery architecture](../widget-delivery.md).
