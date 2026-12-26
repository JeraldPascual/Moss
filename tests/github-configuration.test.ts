import { expect, test } from 'bun:test';
import { loadConfiguredGitHubWidget, restoreGitHubSelection, saveGitHubConfiguration } from '../src/github/configuration';
import { createInstances, type Instance } from '../src/instances/repository';
const repos = [{ id: '1', name: 'owner/first', defaultBranch: 'main' }, { id: '2', name: 'owner/saved', defaultBranch: 'main' }];
const configured: Instance = { widgetId: 42, provider: 'GitHubMedium', service: 'github', connectionId: 'github-a', teamId: 'release', teamName: '99', projectId: '2', projectName: 'owner/saved', size: 'medium', environment: 'production' };
function records() {
  const data = new Map<string, string>();
  const instances = createInstances({ get: async key => data.get(key) ?? null, put: async (key, value) => { data.set(key, value); }, remove: async key => { data.delete(key); }, keys: async prefix => [...data.keys()].filter(key => key.startsWith(prefix)) });
  return { data, instances };
}
test('editing restores the saved repository, workflow and branch rather than the first repository', () => {
  expect(restoreGitHubSelection({ repos, instance: configured, connectionId: 'github-a' })).toEqual({ kind: 'ready', repo: repos[1], workflowId: '99', branch: 'release' });
  expect(restoreGitHubSelection({ repos, instance: { ...configured, teamId: null, teamName: '' }, connectionId: 'github-a' })).toMatchObject({ kind: 'ready', branch: '', workflowId: null });
  expect(restoreGitHubSelection({ repos, instance: configured, connectionId: 'different-account' }).kind).toBe('unavailable');
  expect(restoreGitHubSelection({ repos: repos.slice(0, 1), instance: configured, connectionId: 'github-a' }).kind).toBe('unavailable');
});
test('picker save finishes successfully only after persistence and rendering', async () => {
  const { instances } = records(); const events: string[] = [];
  await instances.save({ ...configured, widgetId: 7, projectName: 'owner/other' });
  await saveGitHubConfiguration({ instance: configured, exists: async () => true, save: async value => { await instances.save(value); events.push('saved'); }, render: async () => { events.push('rendered'); }, finish: result => { events.push(result); } });
  expect(events).toEqual(['saved', 'rendered', 'ok']);
  expect(await instances.get(42)).toEqual(configured);
  expect((await instances.get(7))?.projectName).toBe('owner/other');
  const finished: string[] = [];
  await expect(saveGitHubConfiguration({ instance: configured, exists: async () => false, save: instances.save, render: async () => {}, finish: result => { finished.push(result); } })).rejects.toThrow();
  expect(finished).toEqual([]);
});
test('an unconfigured tile cannot consume a cancelled shared placement draft', async () => {
  const { instances, data } = records(); data.set('gh-pending', JSON.stringify(configured));
  let requests = 0;
  const result = await loadConfiguredGitHubWidget({ widgetId: 42, getInstance: instances.get, load: async () => { requests++; throw new Error('unexpected'); }, manual: false });
  expect(result.data.disconnected).toBe(true); expect(requests).toBe(0); expect(await instances.get(42)).toBeNull();
});
test('removal during a fetch cannot redraw old repository data or recreate settings', async () => {
  const { instances } = records(); await instances.save(configured);
  const result = await loadConfiguredGitHubWidget({ widgetId: 42, getInstance: instances.get, manual: false, load: async () => {
    await instances.remove(42);
    return { items: [{ id: '1', scopeId: '2', scopeName: 'owner/saved', state: 'success', createdAt: 1, description: 'Run', subtitle: 'release', dashboardUrl: null }], updatedAt: 1, message: null, disconnected: false };
  } });
  expect(result.instance).toBeNull(); expect(result.data.items).toEqual([]); expect(await instances.get(42)).toBeNull();
});


test('a failed write never reports successful Android configuration', async () => {
  const events: string[] = [];
  await expect(saveGitHubConfiguration({ instance: configured, exists: async () => true,
    save: async () => { throw new Error('Storage unavailable'); },
    render: async () => { events.push('rendered'); }, finish: result => { events.push(result); },
  })).rejects.toThrow('Storage unavailable');
  expect(events).toEqual([]);
});
