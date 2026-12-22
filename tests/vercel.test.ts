import { describe, expect, test } from 'bun:test';
import { createVercelApi, VercelError, type Transport, type VercelApi } from '../src/vercel/api';
import { createConnection as connectionStore, type Credential, type Vault } from '../src/vercel/connection';

let nextId = 0;
const createConnection = (vault: Vault, api: VercelApi) => connectionStore({ vault, api, newId: () => `connection-${++nextId}` });

const deployment = (projectId = 'p1', uid = 'd1') => ({ uid, projectId, name: projectId === 'p1' ? 'LaunchpadPH' : 'Portfolio', state: 'READY', target: 'production', created: 1_700_000_000_000 });
const json = (value: unknown, status = 200) => Promise.resolve(Response.json(value, { status }));
const signal = () => new AbortController().signal;

function memoryVault() {
  let stored: Credential | null = null;
  return {
    read: async () => stored,
    write: async (value: Credential) => { stored = value; },
    clear: async () => { stored = null; },
  } satisfies Vault;
}
function provider(override?: Transport): Transport {
  return (url, options) => {
    if (override) return override(url, options);
    const path = new URL(url).pathname;
    if (path === '/v2/user') return json({ user: { id: 'u1', username: 'jerald' } });
    if (path === '/v2/teams') return json({ teams: [{ id: 'team1', name: 'Studio' }], pagination: { next: null } });
    if (path === '/v10/projects') return json({ projects: [{ id: 'p1', name: 'LaunchpadPH' }, { id: 'p2', name: 'Portfolio' }], pagination: { next: null } });
    return json({ deployments: [deployment(new URL(url).searchParams.get('projectId') ?? 'p1')], pagination: { next: null } });
  };
}
function deferred<T>() {
  let resolve: (value: T) => void = () => {};
  const promise = new Promise<T>(done => { resolve = done; });
  return { promise, resolve };
}

describe('Vercel API boundary', () => {
  test('enumerates project pages and selects production, team and project in deployment requests', async () => {
    const requests: URL[] = [];
    const api = createVercelApi(async (url, options) => {
      const query = new URL(url);
      requests.push(query);
      expect(new Headers(options.headers).get('Authorization')).toBe('Bearer test-token');
      if (query.pathname === '/v10/projects') return json({ projects: [{ id: query.searchParams.has('until') ? 'p2' : 'p1', name: 'Project' }], pagination: { next: query.searchParams.has('until') ? null : 42 } });
      return json({ deployments: [deployment()], pagination: { next: null } });
    });
    expect(await api.projects('test-token', 'team1', signal())).toHaveLength(2);
    await api.deployments({ token: 'test-token', teamId: 'team1', projectId: 'p1', cursor: null, signal: signal() });
    expect(requests[1]?.searchParams.get('until')).toBe('42');
    expect(requests[2]?.searchParams.get('target')).toBe('production');
    expect(requests[2]?.searchParams.get('teamId')).toBe('team1');
    expect(requests[2]?.searchParams.get('projectId')).toBe('p1');
    expect(requests.every(url => !url.toString().includes('test-token'))).toBe(true);
  });
  test('All projects omits the project filter and rejects preview or mismatched deployment data', async () => {
    const api = createVercelApi(async url => {
      expect(new URL(url).searchParams.has('projectId')).toBe(false);
      return json({ deployments: [{ ...deployment(), target: 'preview' }] });
    });
    await expect(api.deployments({ token: 't', teamId: null, projectId: null, cursor: null, signal: signal() })).rejects.toMatchObject({ kind: 'response' });
    const wrong = createVercelApi(async () => json({ deployments: [deployment('p2')] }));
    await expect(wrong.deployments({ token: 't', teamId: null, projectId: 'p1', cursor: null, signal: signal() })).rejects.toMatchObject({ kind: 'response' });
  });
  test('does not echo provider errors or loop repeated pagination', async () => {
    const denied = createVercelApi(async () => json({ error: { message: 'sensitive provider body' } }, 401));
    await expect(denied.projects('t', null, signal())).rejects.toEqual(new VercelError('authentication'));
    const repeated = createVercelApi(async () => json({ projects: [], pagination: { next: 42 } }));
    await expect(repeated.projects('t', null, signal())).rejects.toMatchObject({ kind: 'response' });
  });
  test('scoped resource tokens remain usable when account/team discovery is forbidden', async () => {
    const api = createVercelApi(async () => json({}, 403));
    expect(await api.account('t', signal())).toBe('Scoped Vercel access');
    expect(await api.teams('t', signal())).toEqual([]);
  });
});

describe('Vercel connection behavior', () => {
  test('restores secure access, selects resources and never publishes the token', async () => {
    const vault = memoryVault();
    const api = createVercelApi(provider());
    const connection = createConnection(vault, api);
    await connection.restore();
    await connection.connect('test-token');
    await connection.selectTeam('team1');
    await connection.selectProject('p2');
    const state = connection.getSnapshot();
    expect(state).toMatchObject({ kind: 'connected', teamId: 'team1', projectId: 'p2', deployments: { kind: 'ready' } });
    expect(JSON.stringify(state)).not.toContain('test-token');
    const savedId = (await vault.read())?.id;
    const restored = createConnection(vault, api);
    await restored.restore();
    expect(restored.getSnapshot()).toMatchObject({ kind: 'connected', connectionId: savedId, teamId: 'team1', projectId: null });
  });
  test('disconnect drops in-flight account data even if transport ignores cancellation', async () => {
    const delayed = deferred<Response>();
    let delay = false;
    const normal = provider();
    const vault = memoryVault();
    const connection = createConnection(vault, createVercelApi((url, options) => delay && url.includes('/deployments') ? delayed.promise : normal(url, options)));
    await connection.restore(); await connection.connect('account-a');
    const oldId = (await vault.read())?.id;
    delay = true;
    const pending = connection.selectProject('p2');
    await connection.disconnect();
    delayed.resolve(Response.json({ deployments: [deployment('p2')], pagination: { next: null } }));
    await pending;
    expect(connection.getSnapshot()).toEqual({ kind: 'disconnected', message: null });
    expect(await vault.read()).toBeNull();
    delay = false;
    await connection.connect('account-b');
    expect((await vault.read())?.id).not.toBe(oldId);
    expect(connection.getSnapshot()).toMatchObject({ kind: 'connected', teamId: null, projectId: null });
  });
  test('disconnect waits out a pending credential write and deletion failure blocks reconnection', async () => {
    const writing = deferred<void>();
    const started = deferred<void>();
    const vault = memoryVault();
    const connection = createConnection({ ...vault, write: async value => { started.resolve(); await writing.promise; await vault.write(value); } }, createVercelApi(provider()));
    await connection.restore();
    const connecting = connection.connect('test-token');
    await started.promise;
    const disconnecting = connection.disconnect();
    writing.resolve();
    await Promise.all([connecting, disconnecting]);
    expect(await vault.read()).toBeNull();
    const blocked = createConnection({ ...vault, clear: async () => { throw new Error('disk failure'); } }, createVercelApi(provider()));
    await blocked.restore(); await blocked.connect('test-token'); await blocked.disconnect(); await blocked.connect('different-token');
    expect(blocked.getSnapshot()).toMatchObject({ kind: 'blocked' });
  });
  test('an unavailable load-more action cannot cancel a team change', async () => {
    const pending = deferred<Response>();
    const normal = provider();
    const connection = createConnection(memoryVault(), createVercelApi((url, options) => url.includes('/projects') && new URL(url).searchParams.has('teamId') ? pending.promise : normal(url, options)));
    await connection.restore(); await connection.connect('t');
    const selecting = connection.selectTeam('team1');
    await connection.loadMore();
    pending.resolve(Response.json({ projects: [{ id: 'p1', name: 'LaunchpadPH' }], pagination: { next: null } }));
    await selecting;
    expect(connection.getSnapshot()).toMatchObject({ kind: 'connected', teamId: 'team1', projects: { kind: 'ready' } });
  });
});


describe('Vercel recovery boundaries', () => {
  test('invalid input never reaches storage or the provider', async () => {
    const vault = memoryVault();
    let calls = 0;
    const connection = createConnection(vault, createVercelApi(async () => { calls++; return json({}); }));
    await connection.restore(); await connection.connect('invalid token');
    expect(calls).toBe(0);
    expect(await vault.read()).toBeNull();
    expect(connection.getSnapshot().kind).toBe('disconnected');
  });
  test('a failed next page can be retried without losing the first page', async () => {
    let fail = true;
    const normal = provider();
    const connection = createConnection(memoryVault(), createVercelApi((url, options) => {
      const query = new URL(url);
      if (!query.pathname.includes('/deployments')) return normal(url, options);
      if (!query.searchParams.has('until')) return json({ deployments: [deployment()], pagination: { next: 42 } });
      if (fail) return json({}, 503);
      return json({ deployments: [deployment('p2', 'd2')], pagination: { next: null } });
    }));
    await connection.restore(); await connection.connect('t'); await connection.loadMore();
    expect(connection.getSnapshot()).toMatchObject({ kind: 'connected', deployments: { kind: 'ready', value: { items: [{ id: 'd1' }] } } });
    fail = false; await connection.loadMore();
    expect(connection.getSnapshot()).toMatchObject({ deployments: { kind: 'ready', value: { items: [{ id: 'd1' }, { id: 'd2' }], next: null } }, message: null });
  });
  test('revoked access clears public data and requires credential removal', async () => {
    let revoked = false;
    const normal = provider();
    const connection = createConnection(memoryVault(), createVercelApi((url, options) => revoked ? json({}, 401) : normal(url, options)));
    await connection.restore(); await connection.connect('t');
    revoked = true; await connection.selectProject('p2');
    expect(connection.getSnapshot()).toEqual({ kind: 'blocked', message: new VercelError('authentication').message });
    await connection.connect('replacement');
    expect(connection.getSnapshot().kind).toBe('blocked');
    await connection.disconnect();
    expect(connection.getSnapshot().kind).toBe('disconnected');
  });
});

test('offline restore keeps the saved credential and offers retry instead of removal', async () => {
  const vault = memoryVault(); const online = createConnection(vault, createVercelApi(provider()));
  await online.restore(); await online.connect('saved-token');
  const offline = createConnection(vault, createVercelApi(async () => { throw new Error('offline'); }));
  await offline.restore();
  expect(offline.getSnapshot()).toMatchObject({ kind: 'connected', projects: { kind: 'error' } });
  expect((await vault.read())?.token).toBe('saved-token');
});

test('failed refresh retains a matching scope but never carries data into a different team', async () => {
  let offline = false; const normal = provider();
  const connection = createConnection(memoryVault(), createVercelApi((url, options) => offline ? Promise.reject(new Error('offline')) : normal(url, options)));
  await connection.restore(); await connection.connect('t'); await connection.selectProject('p2');
  offline = true; await connection.selectTeam(null);
  expect(connection.getSnapshot()).toMatchObject({ kind: 'connected', projectId: 'p2', deployments: { kind: 'ready' } });
  await connection.selectTeam('team1');
  expect(connection.getSnapshot()).toMatchObject({ kind: 'connected', teamId: 'team1', projectId: null, projects: { kind: 'error' }, deployments: { kind: 'error' } });
});

test('a saved team can recover after offline discovery without reverting to default scope', async () => {
  const vault = memoryVault();
  const online = createConnection(vault, createVercelApi(provider()));
  await online.restore(); await online.connect('t'); await online.selectTeam('team1');
  let offline = true; const normal = provider();
  const restored = createConnection(vault, createVercelApi((url, options) => offline ? Promise.reject(new Error('offline')) : normal(url, options)));
  await restored.restore(); offline = false; await restored.selectTeam('team1');
  expect(restored.getSnapshot()).toMatchObject({ kind: 'connected', teamId: 'team1', projects: { kind: 'ready' }, account: 'jerald' });
});
