# 03: Place independent small Vercel widgets

**What to build:** Place small live Vercel widgets through Moss or Android's picker, each monitoring its own project.

**Blocked by:** 02: Connect Vercel and select a project.

**Status:** ready-for-agent

- [ ] Both placement entry points support project configuration and cancellation without altering existing instances.
- [ ] Each widget stores its own connection reference, project, and preferences under its Android instance identity.
- [ ] Two instances can monitor different projects and remain independent after edit or removal.
- [ ] Small layout shows the latest production deployment and clearly identifies loading, empty, and error states.
- [ ] Match the current [widget visual direction](../../../DESIGN.md) in native rendering and catalog previews.
- [ ] Deployment tap opens the correct Vercel dashboard; a separate action opens instance configuration in Moss.
- [ ] Verify per-instance behavior through automated acceptance checks and actual launcher placement.
