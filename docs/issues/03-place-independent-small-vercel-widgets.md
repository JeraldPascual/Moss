# 03: Place independent small Vercel widgets

**What to build:** Place small live Vercel widgets through Moss or Android's picker, each with its own All projects scope or project filter.

**Blocked by:** 02: Connect Vercel and select a project.

**Status:** blocked by 02.

- [ ] Both placement entry points support project configuration and cancellation without altering existing instances.
- [ ] Each widget stores its own connection reference, account/team scope, All projects or project selection, and preferences under its Android instance identity.
- [ ] Implement the approved wallet cards against real instance settings, preserving selection, editing, and removal isolation; keep browser fixtures out of the native data path.
- [ ] Add, reconfigure, cancel edits, and remove instances independently. Two instances can monitor different projects; removal stops instance-specific work and preserves remaining widgets.
- [ ] Small shows the latest production deployment and its project, with loading, empty, and error states. All projects means the latest deployment in the authorized scope, not aggregate project health.
- [ ] Match the current [widget visual direction](../../DESIGN.md) in native rendering and catalog previews.
- [ ] Deployment tap opens the correct Vercel dashboard; a separate action opens instance configuration in Moss.
- [ ] Verify per-instance behavior through automated acceptance checks and actual launcher placement.
