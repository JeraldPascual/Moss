import { describe, expect, test } from 'bun:test';
import { createWidgetData, cacheKey, type CacheStore } from '../src/widgets/data';
import { createVercelApi, dashboardUrl, type Transport } from '../src/vercel/api';
import type { Credential } from '../src/vercel/connection';
import type { WidgetSettings } from '../src/instances/repository';
const scope: WidgetSettings = { service: 'vercel', environment: 'production', connectionId: 'a', teamId: null, teamName: 'Personal', projectId: null, projectName: 'All projects', size: 'small' };
const deployment = { uid: 'd1', projectId: 'p1', name: 'LaunchpadPH', state: 'READY', target: 'production', created: 1700000000000, inspectorUrl: 'https://vercel.com/team/launchpad/deploy1' };
function storage() {
  const data = new Map<string, string>();
  return { data, get: async (key: string) => data.get(key) ?? null, put: async (key: string, value: string) => { data.set(key, value); }, remove: async (key: string) => { data.delete(key); }, keys: async (prefix: string) => [...data.keys()].filter(key => key.startsWith(prefix)), writeIfActive: async (key: string, value: string, connectionId: string) => { if (data.has(`revoked:${connectionId}`)) return false; data.set(key, value); return true; } } satisfies CacheStore & { data: Map<string, string> };
}
function fixture(transport?: Transport) {
  const store = storage(); let clock = 1700000000000; let calls = 0;
  let credential: Credential | null = { id: 'a', token: 'secret', teamId: null };
  const api = createVercelApi(async (url, options) => { calls++; return transport ? transport(url, options) : Response.json({ deployments: [deployment] }); });
  const options = { store, credentials: async () => credential, now: () => clock, api };
  return { store, options, service: createWidgetData(options), advance: (ms: number) => { clock += ms; }, calls: () => calls, disconnect: () => { credential = null; store.data.set('revoked:a', 'true'); for (const key of store.data.keys()) if (key.startsWith('cache:a:')) store.data.delete(key); } };
}
describe('authorized persistent widget cache', () => {
  test('deduplicates matching scopes and restores cached data after service recreation', async () => {
    const f = fixture();
    const [first, second] = await Promise.all([f.service.get(scope), f.service.get({ ...scope, size: 'medium' })]);
    expect(f.calls()).toBe(1); expect(first).toEqual(second);
    expect(await createWidgetData(f.options).get(scope)).toEqual(first);
    expect(f.calls()).toBe(1);
    expect(JSON.stringify([...f.store.data.values()])).not.toContain('secret');
  });
  test('team, connection and project filters never share cache identity', () => {
    const keys = [scope, { ...scope, teamId: 'team1' }, { ...scope, projectId: 'p1' }, { ...scope, connectionId: 'b' }].map(cacheKey);
    expect(new Set(keys).size).toBe(4);
  });
  test('offline refresh retains the last good data and time, then recovers', async () => {
    let offline = false;
    const f = fixture(async () => { if (offline) throw new Error('offline'); return Response.json({ deployments: [deployment] }); });
    const good = await f.service.get(scope);
    f.advance(31 * 60000); offline = true;
    const stale = await f.service.get(scope);
    expect(stale.items).toEqual(good.items); expect(stale.updatedAt).toBe(good.updatedAt); expect(stale.message).toContain('Stale');
    await createWidgetData(f.options).get(scope, true); expect(f.calls()).toBe(2);
    f.advance(61000); offline = false;
    expect((await f.service.get(scope, true)).message).toBeNull();
  });
  test('a disconnect during fetch rejects the late response and leaves no cache', async () => {
    let finish: (value: Response) => void = () => {};
    const delayed = new Promise<Response>(resolve => { finish = resolve; });
    const f = fixture(async () => delayed);
    const pending = f.service.get(scope);
    await new Promise(resolve => setTimeout(resolve, 0));
    f.disconnect(); finish(Response.json({ deployments: [deployment] }));
    expect((await pending).disconnected).toBe(true);
    expect(f.store.data.has(cacheKey(scope))).toBe(false);
  });
  test('rate limits persist across process recreation and apply to other project filters', async () => {
    const f = fixture(async () => new Response('{}', { status: 429, headers: { 'Retry-After': '120' } }));
    await f.service.get(scope); f.advance(61000);
    const delayed = await createWidgetData(f.options).get({ ...scope, projectId: 'p1' }, true);
    expect(delayed.message).toContain('Rate limited'); expect(f.calls()).toBe(1);
    f.advance(61000); await f.service.get(scope, true); expect(f.calls()).toBe(2);
  });
  test('revoked provider access removes previously cached contents', async () => {
    let revoked = false;
    const f = fixture(async () => revoked ? new Response('{}', { status: 401 }) : Response.json({ deployments: [deployment] }));
    await f.service.get(scope); f.advance(31 * 60000); revoked = true;
    const result = await f.service.get(scope);
    expect(result.items).toEqual([]); expect(result.disconnected).toBe(true);
  });
  test('malformed cache is replaced by a validated response', async () => {
    const f = fixture(); f.store.data.set(cacheKey(scope), '{broken');
    expect((await f.service.get(scope)).items).toHaveLength(1);
  });
  test('auto-refresh uses 12m idle TTL, 90s active TTL, and respects maxAgeMs', async () => {
    let state = 'BUILDING';
    const f = fixture(async () => Response.json({ deployments: [{ ...deployment, state }] }));
    await f.service.get(scope); expect(f.calls()).toBe(1);
    f.advance(60_000); await f.service.get(scope); expect(f.calls()).toBe(1);
    f.advance(30_000); await f.service.get(scope); expect(f.calls()).toBe(2);
    state = 'READY';
    f.advance(90_000); await f.service.get(scope); expect(f.calls()).toBe(3);
    f.advance(11 * 60_000); await f.service.get(scope); expect(f.calls()).toBe(3);
    f.advance(60_000); await f.service.get(scope); expect(f.calls()).toBe(4);
    f.advance(60_000); await f.service.get(scope, false, 60_000); expect(f.calls()).toBe(5);
  });
  test('dashboard actions allow only clean Vercel HTTPS URLs', () => {
    expect(dashboardUrl(deployment.inspectorUrl)).toBe(deployment.inspectorUrl);
    for (const url of ['https://evil.com', 'https://vercel.com.evil.com/x', 'https://vercel.com@evil.com', 'http://vercel.com', 'https://vercel.com/x?token=secret', 'javascript:alert(1)']) expect(dashboardUrl(url)).toBeNull();
  });
});
