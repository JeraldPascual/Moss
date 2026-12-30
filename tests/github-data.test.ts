import { expect, test } from 'bun:test';
import { createGitHubWidgetData, githubCacheKey, type GitHubCacheStore, type GitHubScope } from '../src/github/data';
import { GitHubError, type GitHubApi } from '../src/github/api';
import type { Credential } from '../src/vercel/connection';

function memoryStore(): GitHubCacheStore & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    async get(key) { return map.get(key) ?? null; },
    async put(key, value) { map.set(key, value); },
    async remove(key) { map.delete(key); },
    async keys(prefix) { return [...map.keys()].filter(k => k.startsWith(prefix)); },
    async writeIfActive(key, value, connectionId) {
      if (map.has(`revoked:${connectionId}`)) return false;
      map.set(key, value);
      return true;
    },
  };
}

const credential: Credential = { id: 'gh-1', token: 'ghp_test', teamId: null };
const scope: GitHubScope = { connectionId: 'gh-1', repoFullName: 'JeraldPascual/Moss', workflowId: null, branch: 'main' };

test('githubCacheKey isolates repo, workflow, branch, and connection', () => {
  expect(githubCacheKey(scope)).not.toBe(githubCacheKey({ ...scope, branch: 'dev' }));
  expect(githubCacheKey(scope)).not.toBe(githubCacheKey({ ...scope, workflowId: '99' }));
  expect(githubCacheKey(scope)).not.toBe(githubCacheKey({ ...scope, connectionId: 'gh-2' }));
});

test('caches successful runs and retains stale data when offline', async () => {
  const store = memoryStore();
  let time = 1_000_000;
  let online = true;
  const api: GitHubApi = {
    account: async () => 'JeraldPascual',
    repos: async () => [],
    workflows: async () => [],
    runs: async () => {
      if (!online) throw new GitHubError('network');
      return {
        fetchedAt: time,
        items: [{
          id: '1',
          scopeId: '10',
          scopeName: 'JeraldPascual/Moss',
          state: 'success',
          createdAt: time,
          description: 'Verify Android',
          subtitle: 'main (push)',
          dashboardUrl: 'https://github.com/JeraldPascual/Moss/actions/runs/1',
        }],
      };
    },
  };

  const service = createGitHubWidgetData({ store, credentials: async () => credential, api, now: () => time });
  const first = await service.get(scope);
  expect(first.items).toHaveLength(1);
  expect(first.message).toBeNull();

  // Offline manual refresh after cooldown preserves stale items.
  online = false;
  time += 61_000;
  const stale = await service.get(scope, true);
  expect(stale.items).toHaveLength(1);
  expect(stale.message).toContain('Stale data.');
});

test('revoked connection returns disconnected state without leaking cached data', async () => {
  const store = memoryStore();
  store.map.set(`revoked:${credential.id}`, '1');
  const service = createGitHubWidgetData({
    store,
    credentials: async () => credential,
    api: {
      account: async () => 'JeraldPascual',
      repos: async () => [],
      workflows: async () => [],
      runs: async () => { throw new Error('should not fetch'); },
    },
  });
  const result = await service.get(scope, true);
  expect(result.disconnected).toBe(true);
  expect(result.items).toHaveLength(0);
});

test('auto-refresh uses 90s TTL for active workflow runs and 12m for completed runs', async () => {
  const store = memoryStore();
  let time = 1_000_000;
  let calls = 0;
  let state = 'in_progress';
  const api: GitHubApi = {
    account: async () => 'JeraldPascual',
    repos: async () => [],
    workflows: async () => [],
    runs: async () => {
      calls++;
      return {
        fetchedAt: time,
        items: [{
          id: '1',
          scopeId: '10',
          scopeName: 'JeraldPascual/Moss',
          state,
          createdAt: time,
          description: 'Verify Android',
          subtitle: 'main (push)',
          dashboardUrl: 'https://github.com/JeraldPascual/Moss/actions/runs/1',
        }],
      };
    },
  };
  const service = createGitHubWidgetData({ store, credentials: async () => credential, api, now: () => time });
  await service.get(scope); expect(calls).toBe(1);
  time += 60_000; await service.get(scope); expect(calls).toBe(1);
  time += 30_000; await service.get(scope); expect(calls).toBe(2);
  state = 'success';
  time += 90_000; await service.get(scope); expect(calls).toBe(3);
  time += 11 * 60_000; await service.get(scope); expect(calls).toBe(3);
  time += 60_000; await service.get(scope); expect(calls).toBe(4);
});
