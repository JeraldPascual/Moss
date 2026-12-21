# 05: Add medium deployment history

**What to build:** Resize a Vercel widget into a useful medium layout with recent production deployment history.

**Blocked by:** 04: Refresh widgets and preserve offline data.

**Status:** blocked by 04.

- [ ] Medium adds recent deployments across projects or single-project history, according to the instance filter. Rows identify project, status, and time. Small remains focused on the latest deployment.
- [ ] Choose layout from actual available dimensions, keeping resource and connection configuration intact.
- [ ] History handles long project/deployment names, large text, empty results, and limited height without clipping.
- [ ] Catalog previews match implemented layouts and the [widget visual direction](../../DESIGN.md). Design-review fixtures use realistic content and remain labeled as demo data.
- [ ] History item taps open the corresponding deployment dashboard.
- [ ] Validate resizing and readable layouts on the phone; inherited refresh behavior is covered during final release validation.
