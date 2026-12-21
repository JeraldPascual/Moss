# 06: Reconfigure, disconnect, and reconnect

**What to build:** Manage local connections and individual widgets safely, including loss and restoration of access.

**Blocked by:** 04: Refresh widgets and preserve offline data.

**Status:** ready-for-agent

- [ ] Resolve disconnect/cache cleanup, reconnect identity, backup/restore, and token revocation behavior before implementation.
- [ ] Reconfigure one widget without changing other instances; cancellation preserves saved settings.
- [ ] Disconnect removes the local credential and applies the documented policy to affected cache and widgets.
- [ ] Reconnect restores access through explicit connection/resource selection without leaking another account's cached data.
- [ ] Removed instances stop receiving instance-specific work; remaining instances keep functioning.
- [ ] Test disconnect during fetch, authentication failure, reconnect, and instance isolation at observable boundaries.
