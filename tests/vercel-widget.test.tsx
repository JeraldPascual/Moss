import { expect, mock, test } from 'bun:test';
import { Children, isValidElement, type ReactNode } from 'react';

mock.module('react-native-android-widget', () => Object.fromEntries(
  ['FlexWidget', 'TextWidget', 'OverlapWidget', 'SvgWidget'].map(name => [
    name,
    Object.assign(() => null, { __name__: name, convertProps: (props: unknown) => props }),
  ]),
));

const { VercelWidget, widgetLayout } = await import('../src/widgets/VercelWidget');
const settings = {
  connectionId: 'a', teamId: null, teamName: 'Default', projectId: null,
  projectName: 'All projects', size: 'small', service: 'vercel', environment: 'production',
} satisfies Parameters<typeof VercelWidget>[0]['settings'];
const items = [1, 2, 3].map(n => ({
  id: `d${n}`, projectId: `p${n}`, projectName: `Project ${n}`, environment: 'production',
  state: 'READY', createdAt: 1700000000000, description: 'Change',
  dashboardUrl: `https://vercel.com/team/project/d${n}`,
} satisfies Parameters<typeof VercelWidget>[0]['data']['items'][number]));
const statusItems = Array.from({ length: 20 }, (_, index) => ({
  ...items[index % 3]!,
  id: `status-${index}`,
  projectName: `Project ${index + 1}`,
  description: `Commit ${index + 1}`,
  state: index % 4 === 0 ? 'BUILDING' : index % 7 === 0 ? 'ERROR' : 'READY',
  createdAt: 1700000000000 - index * 60_000,
  dashboardUrl: `https://vercel.com/team/project/status-${index}`,
}));
const data = (deployments = items, updatedAt: number | null = 1700000000000, message: string | null = null) => ({
  items: deployments, updatedAt, message, disconnected: false,
});

type WidgetNode = {
  name?: string;
  text?: string;
  clickAction?: string;
  clickActionData?: Record<string, unknown>;
  accessibilityLabel?: string;
  maxLines?: number;
  style?: Record<string, unknown>;
  svg?: string;
  truncate?: 'START' | 'MIDDLE' | 'END';
};

function nodes(node: ReactNode): WidgetNode[] {
  return Children.toArray(node).flatMap(child => isValidElement<WidgetNode & { children?: ReactNode }>(child)
    ? [{ name: (child.type as { __name__?: string }).__name__, ...child.props }, ...nodes(child.props.children)]
    : []);
}

function localDateTime(timestamp: number) {
  const date = new Date(timestamp);
  const hour = date.getHours();
  return `${date.getMonth() + 1}/${date.getDate()} ${hour % 12 || 12}:${String(date.getMinutes()).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}

test('small stays focused and renders up to seven linked deployment statuses', () => {
  const content = nodes(VercelWidget({ settings, data: data(statusItems), width: 170, height: 190, fontScale: 1 }));
  expect(content.map(n => n.text)).toContain('Building');
  expect(content.filter(n => n.accessibilityLabel?.startsWith('Status timeline'))).toHaveLength(7);
  expect(content.some(n => n.clickActionData?.uri === statusItems[1]?.dashboardUrl)).toBe(true);
  expect(content.map(n => n.text)).not.toContain('Project 2');
});

test('medium matches the production composition with up to fourteen status blocks', () => {
  const content = nodes(VercelWidget({ settings, data: data(statusItems), width: 320, height: 190, fontScale: 1 }));
  const text = content.map(n => n.text);
  expect(text.filter(value => value === 'Vercel Production')).toHaveLength(1);
  expect(text).not.toContain('Vercel');
  expect(text).toContain('All projects');
  expect(text).toContain('Ready');
  expect(text).toContain('Building');
  expect(text).toContain('Failed');
  expect(content.filter(n => n.accessibilityLabel?.startsWith('Status timeline'))).toHaveLength(14);
  expect(text.find(value => value?.startsWith('Updated'))).toContain(`Updated ${localDateTime(1700000000000)}`);
});

test('large renders up to five recent deployment detail rows', () => {
  const content = nodes(VercelWidget({ settings, data: data(statusItems), width: 320, height: 520, fontScale: 1 }));
  const text = content.map(n => n.text);
  expect(text).toContain('Project 1');
  expect(text).toContain('Commit 1');
  expect(text).toContain('Project 5');
  expect(text).not.toContain('Project 6');
  expect(text).toContain('Building');
  expect(text).toContain(localDateTime(statusItems[0]!.createdAt));
  expect(text.filter(value => value?.startsWith('Commit '))).toHaveLength(5);
  expect(text.filter(value => value === 'Vercel Production')).toHaveLength(1);
  expect(text).not.toContain('Vercel');
});

test('large timeline follows the reference scale while keeping every status block equal-height', () => {
  const content = nodes(VercelWidget({ settings, data: data(statusItems), width: 320, height: 520, fontScale: 1 }));
  const blocks = content.filter(n => n.accessibilityLabel?.startsWith('Status timeline'));
  expect(widgetLayout({ width: 320, height: 520, fontScale: 1 }).timelineHeight).toBe(112);
  expect(blocks.map(n => n.style?.height)).toEqual(Array.from({ length: 14 }, () => 112));
});

test('small status legend fits in one compact row', () => {
  const content = nodes(VercelWidget({ settings, data: data(statusItems), width: 170, height: 190, fontScale: 1 }));
  expect(content.some(n => n.name === 'FlexWidget' && n.style?.flexDirection === 'row' && n.style.height === 20)).toBe(true);
  const text = content.map(n => n.text);
  expect(text).toContain('Ready');
  expect(text).toContain('Building');
  expect(text).toContain('Failed');
});

test('narrow small widgets omit content that cannot fit', () => {
  expect(widgetLayout({ width: 110, height: 190, fontScale: 1 }).minimal).toBe(true);
});

test('long large-widget details wrap description within bounded left and right columns', () => {
  const longItem = {
    ...items[0]!,
    id: 'long-detail',
    projectName: 'project-name-that-is-long-enough-to-wrap-within-the-card',
    description: 'A deployment description that wraps without pushing the state and timestamp outside the widget',
    state: 'UNRECOGNIZED_DEPLOYMENT_STATE',
  };
  const content = nodes(VercelWidget({ settings, data: data([longItem]), width: 320, height: 520, fontScale: 1 }));
  const descriptions = content.filter(n => n.text === longItem.description);
  const singleLineDetails = content.filter(n => [longItem.projectName, localDateTime(longItem.createdAt)].includes(n.text ?? ''));
  expect(descriptions.length).toBeGreaterThanOrEqual(1);
  expect(descriptions.every(n => n.maxLines === 2 && n.truncate === 'END')).toBe(true);
  expect(singleLineDetails.length).toBeGreaterThanOrEqual(2);
  expect(singleLineDetails.every(n => n.maxLines === 1 && n.truncate === 'END')).toBe(true);
  expect(content.some(n => n.name === 'FlexWidget' && n.style?.width === 88)).toBe(true);
});

test('large detail rows are limited by the actual available height', () => {
  const layout = widgetLayout({ width: 320, height: 400, fontScale: 1 });
  const content = nodes(VercelWidget({ settings, data: data(statusItems), width: 320, height: 400, fontScale: 1 }));
  expect(layout.size).toBe('large');
  expect(layout.detailRows).toBeGreaterThan(0);
  expect(layout.detailRows).toBeLessThan(5);
  expect(content.filter(n => n.text?.startsWith('Commit '))).toHaveLength(layout.detailRows);
});

test('small and resized dimensions select layouts without changing saved settings', () => {
  expect(widgetLayout({ width: 170, height: 190, fontScale: 1 }).size).toBe('small');
  expect(widgetLayout({ width: 320, height: 190, fontScale: 1 }).size).toBe('medium');
  expect(widgetLayout({ width: 320, height: 520, fontScale: 1 }).size).toBe('large');
  expect(widgetLayout({ width: 320, height: 180, fontScale: 2 }).size).toBe('small');
  expect(widgetLayout({ width: 110, height: 110, fontScale: 3 }).hideProject).toBe(true);
  expect(settings.size).toBe('small');
});

test('large text reserves scaled height for detail rows', () => {
  const layout = widgetLayout({ width: 640, height: 900, fontScale: 2 });
  expect(layout.rowHeight).toBeGreaterThanOrEqual(96);
  expect(layout.detailRows * layout.rowHeight).toBeLessThanOrEqual(900);
});

test('selected-project previews retain their configured scope', () => {
  const scopedSettings = { ...settings, projectId: 'p1', projectName: 'Project 1' };
  const content = nodes(VercelWidget({ settings: scopedSettings, data: data(items.slice(0, 1)), width: 320, height: 190, fontScale: 1 }));
  expect(content.map(n => n.text)).not.toContain('All projects');
  expect(content.map(n => n.text)).toContain('Project 1');
});

test('offline cached deployments remain visible with a stale timestamp', () => {
  const content = nodes(VercelWidget({
    settings, data: data(items, 1700000000000, 'Stale data. Offline.'),
    width: 170, height: 190, fontScale: 1,
  }));
  expect(content.map(n => n.text)).toContain('Ready');
  expect(content.find(n => n.text?.includes('Stale data. Offline.'))?.text)
    .toContain(`Updated ${localDateTime(1700000000000)}`);
  expect(content.map(n => n.text)).toContain('Production');
});

test('offline without cache says unavailable, not no deployments', () => {
  const message = 'Vercel could not be reached. Check the connection and retry.';
  const content = nodes(VercelWidget({
    settings, data: data([], null, message), width: 320, height: 400, fontScale: 1,
  }));
  const text = content.map(n => n.text);
  expect(text).toContain('Unavailable');
  expect(text).not.toContain('No deployments');
  expect(text).toContain(message);
});

test('empty successful data explains that no production deployments are available yet', () => {
  const content = nodes(VercelWidget({ settings, data: data([], 1700000000000), width: 320, height: 190, fontScale: 1 }));
  expect(content.map(n => n.text)).toContain('No production deployments yet');
  expect(content.map(n => n.text)).toContain('Push to your production branch to see the first one here.');
});

test('approved design has no decorative triangle behind its icons', () => {
  const content = nodes(VercelWidget({ settings, data: data(), width: 320, height: 190, fontScale: 1 }));
  expect(content.some(n => n.name === 'SvgWidget' && n.svg?.includes('viewBox="0 0 320 240"'))).toBe(false);
});

test('configure and refresh are accessible 48dp icon actions', () => {
  const content = nodes(VercelWidget({ settings, data: data(), width: 320, height: 190, fontScale: 1 }));
  const controls = content.filter(n => n.accessibilityLabel === 'Configure this widget' || n.accessibilityLabel === 'Refresh deployments');
  expect(controls.map(n => n.accessibilityLabel)).toEqual(['Configure this widget', 'Refresh deployments']);
  expect(controls.every(n => n.style?.width === 48 && n.style.height === 48)).toBe(true);
  expect(content.some(n => n.text === 'Configure' || n.text === 'Refresh')).toBe(false);
});

test('minimum launcher dimensions omit full-height controls', () => {
  expect(widgetLayout({ width: 110, height: 110, fontScale: 1 }).minimal).toBe(true);
});

test('the real widget serializer accepts the redesigned renderer', async () => {
  const { buildWidgetTree } = await import('../node_modules/react-native-android-widget/src/api/build-widget-tree');
  const widget = VercelWidget({ settings, data: data(items, null), width: 320, height: 520, fontScale: 1, widgetId: 42 });
  expect(() => buildWidgetTree(widget)).not.toThrow();
});
