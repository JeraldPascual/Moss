import { describe, expect, test } from 'bun:test';
import { createInstances, type Instance, type LocalStore } from '../src/instances/repository';
import { widgetProviders } from '../src/instances/widget-types';
function localStore(): LocalStore {
  const map = new Map<string, string>();
  return { get: async key => map.get(key) ?? null, put: async (key, value) => { map.set(key, value); }, remove: async key => { map.delete(key); }, keys: async prefix => [...map.keys()].filter(key => key.startsWith(prefix)) };
}
const instance = (widgetId: number, projectId: string): Instance => ({ widgetId, provider: 'VercelSmall', connectionId: 'connection-a', teamId: null, teamName: 'Account', projectId, projectName: projectId, size: 'small', service: 'vercel', environment: 'production' });
describe('independent widget persistence', () => {
  test('editing and removing one survives recreation without changing another', async () => {
    const store = localStore(); const repo = createInstances(store);
    await repo.save(instance(1, 'first')); await repo.save(instance(2, 'second'));
    const edited = { ...instance(1, 'changed'), size: 'medium' } satisfies Instance;
    await repo.save(edited);
    const restored = createInstances(store);
    expect(await restored.get(1)).toEqual(edited);
    expect(await restored.get(2)).toEqual(instance(2, 'second'));
    await restored.remove(1);
    expect(await restored.list()).toEqual([instance(2, 'second')]);
  });
  test('malformed persisted data fails closed', async () => {
    const store = localStore(); await store.put('instance:1', '{"widgetId":1}');
    await expect(createInstances(store).get(1)).rejects.toThrow();
  });
});

test('a tile without saved settings retains its Android ID through reconfiguration', async () => {
  const store = localStore(); const repo = createInstances(store);
  const target = await repo.editTarget(42, [{ widgetId: 42, widgetName: 'VercelSmall' }]);
  expect(target?.widgetId).toBe(42);
  if (!target) throw new Error('Missing editing target');
  await repo.save({ ...target, connectionId: 'new-account', projectId: 'chosen' });
  expect(await repo.get(42)).toMatchObject({ widgetId: 42, projectId: 'chosen' });
  expect(await repo.editTarget(43, [])).toBeNull();
});

test('a large provider without saved settings gets a large independent instance', async () => {
  const target = await createInstances(localStore()).editTarget(9, [{ widgetId: 9, widgetName: widgetProviders.large }]);
  expect(target).toMatchObject({ widgetId: 9, provider: widgetProviders.large, size: 'large' });
});


test('an unconfigured GitHub tile retains its service and provider during editing', async () => {
  const target = await createInstances(localStore()).editTarget(42, [{ widgetId: 42, widgetName: 'GitHubMedium' }]);
  expect(target).toMatchObject({ widgetId: 42, service: 'github', provider: 'GitHubMedium', size: 'medium', connectionId: 'unconfigured' });
});
