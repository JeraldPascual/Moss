import { expect, test } from 'bun:test';
import { previewActions } from '../src/widgets/preview-actions';
test('in-app preview Configure and Refresh dispatch real app actions', async () => {
  const events: string[] = [];
  const click = previewActions({ configure: () => { events.push('configure:42'); }, select: () => { events.push('select:42'); }, refresh: async () => { events.push('refresh:42'); }, open: async url => { events.push(url); }, error: () => { events.push('error'); } });
  await click({ clickAction: 'CONFIGURE' }); await click({ clickAction: 'REFRESH' }); await click({ clickAction: 'SELECT_WIDGET' });
  expect(events).toEqual(['configure:42', 'refresh:42', 'select:42']);
  await click({ clickAction: 'OPEN_DEPLOYMENT', clickActionData: { uri: 'https://vercel.com/team/project/deployment' } });
  expect(events[3]).toBe('https://vercel.com/team/project/deployment');
  await click({ clickAction: 'OPEN_DEPLOYMENT', clickActionData: { uri: 'https://vercel.com.evil.com/private' } });
  expect(events[4]).toBe('error');
});
