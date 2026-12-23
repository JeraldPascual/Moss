import { expect, mock, test } from 'bun:test';
import { Children, isValidElement, type ReactNode } from 'react';
import type { WidgetSettings } from '../src/instances/repository';
import type { GitHubWidgetData } from '../src/widgets/GitHubWidget';

mock.module('react-native-android-widget', () => Object.fromEntries(
  ['FlexWidget', 'TextWidget', 'OverlapWidget', 'SvgWidget'].map(name => [
    name,
    Object.assign(() => null, { __name__: name, convertProps: (props: unknown) => props }),
  ]),
));

const { GitHubWidget } = await import('../src/widgets/GitHubWidget');

type Node = { name: string; text?: string; maxLines?: number; truncate?: string; accessibilityLabel?: string; style?: { width?: number; height?: number } };

function nodes(node: ReactNode): Node[] {
  if (!isValidElement<{ children?: ReactNode; text?: string; maxLines?: number; truncate?: string; accessibilityLabel?: string; style?: { width?: number; height?: number } }>(node)) return [];
  const name = typeof node.type === 'function' ? node.type.name : String(node.type);
  const children = node.props.children;
  const list = Children.toArray(children);
  return [{ name, text: node.props.text, maxLines: node.props.maxLines, truncate: node.props.truncate, accessibilityLabel: node.props.accessibilityLabel, style: node.props.style }, ...list.flatMap(nodes)];
}

const settings: WidgetSettings = {
  service: 'vercel',
  connectionId: 'gh-1',
  teamId: null,
  teamName: 'JeraldPascual',
  projectId: '1',
  projectName: 'JeraldPascual/Moss',
  environment: 'production',
  size: 'large',
};

const sampleData = (overrides: Partial<GitHubWidgetData> = {}): GitHubWidgetData => ({
  items: [
    {
      id: '101',
      scopeId: '1',
      scopeName: 'JeraldPascual/Moss',
      state: 'success',
      createdAt: Date.parse('2026-12-24T00:00:00Z'),
      description: 'Verify Android',
      subtitle: 'main (push)',
      dashboardUrl: 'https://github.com/JeraldPascual/Moss/actions/runs/101',
    },
    {
      id: '102',
      scopeId: '1',
      scopeName: 'JeraldPascual/Moss',
      state: 'failure',
      createdAt: Date.parse('2026-12-23T22:00:00Z'),
      description: 'Release Android APK',
      subtitle: 'v1.0.0 (push)',
      dashboardUrl: 'https://github.com/JeraldPascual/Moss/actions/runs/102',
    },
  ],
  updatedAt: Date.parse('2026-12-24T00:05:00Z'),
  message: null,
  disconnected: false,
  ...overrides,
});

test('GitHubWidget renders small, medium, and large layouts with status labels', () => {
  const small = nodes(GitHubWidget({ settings, data: sampleData(), width: 176, height: 176, fontScale: 1 }));
  expect(small.some(n => n.text === 'Passing')).toBe(true);
  expect(small.some(n => n.text === 'Pass')).toBe(true);
  expect(small.some(n => n.accessibilityLabel === 'Refresh workflow runs')).toBe(true);

  const medium = nodes(GitHubWidget({ settings, data: sampleData(), width: 320, height: 190, fontScale: 1 }));
  expect(medium.some(n => n.text === 'GitHub Actions')).toBe(true);
  expect(medium.some(n => n.text === 'Passing')).toBe(true);

  const large = nodes(GitHubWidget({ settings, data: sampleData(), width: 320, height: 520, fontScale: 1 }));
  expect(large.some(n => n.text === 'Verify Android' && n.maxLines === 2)).toBe(true);
  expect(large.some(n => n.text === 'Release Android APK' && n.maxLines === 2)).toBe(true);
  expect(large.some(n => n.text === 'Failed')).toBe(true);
});

test('GitHubWidget handles empty and disconnected states', () => {
  const empty = nodes(GitHubWidget({ settings, data: sampleData({ items: [], disconnected: false }), width: 320, height: 190, fontScale: 1 }));
  expect(empty.some(n => n.text === 'No runs yet')).toBe(true);

  const off = nodes(GitHubWidget({ settings, data: sampleData({ items: [], disconnected: true, updatedAt: null }), width: 320, height: 190, fontScale: 1 }));
  expect(off.some(n => n.text === 'Connect GitHub')).toBe(true);
});

test('buildWidgetTree accepts GitHubWidget', async () => {
  const { buildWidgetTree } = await import('../node_modules/react-native-android-widget/src/api/build-widget-tree');
  const widget = GitHubWidget({ settings, data: sampleData(), width: 320, height: 520, fontScale: 1, widgetId: 9 });
  expect(() => buildWidgetTree(widget)).not.toThrow();
});
