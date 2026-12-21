import { expect, mock, test } from 'bun:test';
import { Children, isValidElement, type ReactNode } from 'react';
mock.module('react-native-android-widget', () => Object.fromEntries(['FlexWidget', 'TextWidget', 'OverlapWidget', 'SvgWidget'].map(name => [name, Object.assign(() => null, { __name__: name, convertProps: (props: unknown) => props })])));
const { VercelWidget, widgetLayout } = await import('../src/widgets/VercelWidget');
const settings = { connectionId: 'a', teamId: null, teamName: 'Default', projectId: null, projectName: 'All projects', size: 'small', service: 'vercel', environment: 'production' } satisfies Parameters<typeof VercelWidget>[0]['settings'];
const items = [1, 2, 3].map(n => ({ id: `d${n}`, projectId: `p${n}`, projectName: `Project ${n}`, environment: 'production', state: 'READY', createdAt: 1700000000000, description: 'Change', dashboardUrl: `https://vercel.com/team/project/d${n}` } satisfies Parameters<typeof VercelWidget>[0]['data']['items'][number]));
function nodes(node: ReactNode): { text?: string; clickActionData?: Record<string, unknown> }[] {
  return Children.toArray(node).flatMap(child => isValidElement<{ text?: string; children?: ReactNode; clickActionData?: Record<string, unknown> }>(child) ? [child.props, ...nodes(child.props.children)] : []);
}
test('small stays focused while medium uses available height for independently linked history', () => {
  const data = { items, updatedAt: 1700000000000, message: null, disconnected: false };
  const small = nodes(VercelWidget({ settings, data, width: 170, height: 190, fontScale: 1 }));
  expect(small.map(n => n.text)).not.toContain('Project 2');
  const medium = nodes(VercelWidget({ settings, data, width: 320, height: 230, fontScale: 1 }));
  expect(medium.map(n => n.text)).toContain('Project 2');
  expect(medium.some(n => n.clickActionData?.uri === items[1]?.dashboardUrl)).toBe(true);
});
test('large text and narrow resize choose a compact layout without altering settings', () => {
  expect(widgetLayout({ width: 320, height: 180, fontScale: 2 }).medium).toBe(false);
  expect(widgetLayout({ width: 110, height: 110, fontScale: 3 }).hideProject).toBe(true);
  expect(settings.size).toBe('small');
});
test('offline state retains production data and a distinct stale indicator', () => {
  const content = nodes(VercelWidget({ settings, data: { items, updatedAt: 1700000000000, message: 'Stale data. Offline.', disconnected: false }, width: 170, height: 190, fontScale: 1 }));
  expect(content.map(n => n.text)).toContain('Ready');
  expect(content.find(n => n.text?.includes('Stale data. Offline.'))?.text).toContain('Updated');
  expect(content.map(n => n.text)).toContain('Production');
});

test('a selected-project medium preview retains the selected scope', () => {
  const content = nodes(VercelWidget({ settings: { ...settings, projectId: 'p1', projectName: 'Project 1' }, data: { items: items.slice(0, 1), updatedAt: 1700000000000, message: null, disconnected: false }, width: 320, height: 190, fontScale: 1 }));
  expect(content.map(n => n.text)).not.toContain('All projects');
  expect(content.map(n => n.text)).toContain('Project 1');
});

test('minimum launcher dimensions omit full-height controls to preserve essential content', () => {
  expect(widgetLayout({ width: 110, height: 110, fontScale: 1 }).minimal).toBe(true);
});

test('Configure uses Android configuration directly and expanded medium uses more history', () => {
  const content = nodes(VercelWidget({ settings, data: { items, updatedAt: null, message: null, disconnected: false }, width: 320, height: 520, fontScale: 1, widgetId: 42 }));
  expect(content.some(n => 'clickAction' in n && n.clickAction === 'OPEN_CONFIGURATION')).toBe(true);
  expect(widgetLayout({ width: 320, height: 520, fontScale: 1 }).rows).toBeGreaterThan(3);
});

test('the real widget serializer accepts the layered renderer and controls', async () => {
  const { buildWidgetTree } = await import('../node_modules/react-native-android-widget/src/api/build-widget-tree');
  const widget = VercelWidget({ settings, data: { items, updatedAt: null, message: null, disconnected: false }, width: 320, height: 520, fontScale: 1, widgetId: 42 });
  expect(() => buildWidgetTree(widget)).not.toThrow();
});

test('expanded history reserves scaled row height for larger Android text', () => {
  const layout = widgetLayout({ width: 640, height: 900, fontScale: 2 });
  expect(layout.rowHeight).toBeGreaterThanOrEqual(96);
  expect(layout.rows * layout.rowHeight + 116 * 2).toBeLessThanOrEqual(900);
});
