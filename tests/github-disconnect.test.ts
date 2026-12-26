import { expect, test } from 'bun:test';
import { createSecureVault } from '../src/vercel/vault';

test('GitHub disconnect purges its cached records without deleting other connections', async () => {
  let secret: string | null = JSON.stringify({ id: 'github-a', token: 'private', teamId: null });
  const data = new Map([
    ['gh-pending', 'obsolete draft'], ['gh-cache:github-a:[repo]', 'runs'], ['gh-cooldown:github-a', '123'],
    ['gh-cache:github-b:[repo]', 'other runs'], ['cache:vercel-a:[project]', 'deployments'],
  ]);
  const { vault } = createSecureVault({
    getItemAsync: async () => secret,
    setItemAsync: async (_key, value) => { secret = value; },
    deleteItemAsync: async () => { secret = null; },
  }, {
    get: async key => data.get(key) ?? null,
    keys: async prefix => [...data.keys()].filter(key => key.startsWith(prefix)),
    remove: async key => { data.delete(key); },
    revoke: async id => { data.set(`revoked:${id}`, 'true'); },
  }, 'github');
  await vault.clear();
  expect([...data.keys()].filter(key => key.startsWith('gh-cache:github-a') || key === 'gh-cooldown:github-a')).toEqual([]);
  expect(data.get('gh-cache:github-b:[repo]')).toBe('other runs');
  expect(data.get('cache:vercel-a:[project]')).toBe('deployments');
  expect(data.has('gh-pending')).toBe(false);
  expect(data.get('revoked:github-a')).toBe('true');
  expect(await vault.read()).toBeNull();
});


test('malformed GitHub credentials only purge the GitHub cache namespace', async () => {
  const data = new Map([['gh-cache:old:repo', 'runs'], ['gh-cooldown:old', '123'], ['cache:vercel:project', 'deployments'], ['cooldown:vercel', '456']]);
  const { vault } = createSecureVault({
    getItemAsync: async () => '{broken', setItemAsync: async () => {}, deleteItemAsync: async () => {},
  }, {
    get: async key => data.get(key) ?? null,
    keys: async prefix => [...data.keys()].filter(key => key.startsWith(prefix)),
    remove: async key => { data.delete(key); }, revoke: async () => { throw new Error('Unknown identity'); },
  }, 'github');
  await vault.clear();
  expect([...data]).toEqual([['cache:vercel:project', 'deployments'], ['cooldown:vercel', '456']]);
});
