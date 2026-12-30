import { describe, expect, mock, test } from 'bun:test';
import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { Children, isValidElement, type ReactNode } from 'react';

// Native widgets run on Android; replace only that boundary for lifecycle dispatch checks.
mock.module('react-native-android-widget', () => Object.fromEntries(['FlexWidget', 'TextWidget', 'OverlapWidget', 'SvgWidget'].map(name => [name, Object.assign(() => null, { __name__: name, convertProps: (props: unknown) => props })])));
const widgetElement = mock(async () => null);
const redrawWidgets = mock(async () => {});
const syncRefreshSchedule = mock(async () => {});
mock.module('../src/instances/native', () => ({ instances: { remove: mock(async () => {}) } }));
mock.module('../src/widgets/runtime', () => ({ widgetElement, redrawWidgets, syncRefreshSchedule }));

const { widgetTaskHandler } = await import('../src/widgets/task-handler');
const { SampleWidget } = await import('../src/widgets/SampleWidget');

function texts(node: ReactNode): string[] {
  return Children.toArray(node).flatMap((child) => {
    if (!isValidElement<{ text?: string; children?: ReactNode }>(child)) return [];
    return [...(child.props.text ? [child.props.text] : []), ...texts(child.props.children)];
  });
}

test('minimum-size sample keeps the example label and omits extra detail', () => {
  const content = texts(SampleWidget({ width: 110, height: 110, fontScale: 1 }));
  expect(content).not.toContain('Example deployment');
  expect(content).toContain('Sample');
  expect(content).toContain('Ready');
});

test('larger accessibility text selects a compact sample', () => {
  const content = texts(SampleWidget({ width: 164, height: 164, fontScale: 2 }));
  expect(content).not.toContain('Example deployment');
  expect(content).toContain('Sample');
});

function event({
  widgetName = 'MossSample',
  widgetAction = 'WIDGET_ADDED',
}: {
  widgetName?: string;
  widgetAction?: WidgetTaskHandlerProps['widgetAction'];
} = {}): WidgetTaskHandlerProps {
  return {
    widgetInfo: {
      widgetName,
      widgetId: 42,
      width: 164,
      height: 164,
      screenInfo: { screenHeightDp: 800, screenWidthDp: 400, density: 2, densityDpi: 320, fontScale: 1 },
    },
    widgetAction,
    renderWidget: mock(() => {}),
  };
}

describe('sample widget lifecycle', () => {
  test.each(['WIDGET_ADDED', 'WIDGET_UPDATE', 'WIDGET_RESIZED'] satisfies WidgetTaskHandlerProps['widgetAction'][])(
    '%s renders the requested widget',
    async (widgetAction) => {
      const props = event({ widgetAction });
      await widgetTaskHandler(props);
      expect(props.renderWidget).toHaveBeenCalledTimes(1);
    },
  );

  test('deletion does not redraw a removed instance', async () => {
    const props = event({ widgetAction: 'WIDGET_DELETED' });
    await widgetTaskHandler(props);
    expect(props.renderWidget).not.toHaveBeenCalled();
  });

  test('an unrelated provider is left alone', async () => {
    const props = event({ widgetName: 'AnotherProvider' });
    await widgetTaskHandler(props);
    expect(props.renderWidget).not.toHaveBeenCalled();
  });
});

test.each(['WIDGET_ADDED', 'WIDGET_RESIZED'] satisfies WidgetTaskHandlerProps['widgetAction'][] )(
  '%s refreshes cached data for Vercel widgets',
  async (widgetAction) => {
    const props = event({ widgetName: 'VercelMedium', widgetAction });
    await widgetTaskHandler(props);
    expect(widgetElement).toHaveBeenCalledWith(props.widgetInfo, true);
    expect(props.renderWidget).toHaveBeenCalledTimes(1);
  },
);

test('the large provider routes through the Vercel widget lifecycle', async () => {
  const props = event({ widgetName: 'VercelLarge' });
  await widgetTaskHandler(props);
  expect(widgetElement).toHaveBeenCalledWith(props.widgetInfo, true);
  expect(props.renderWidget).toHaveBeenCalledTimes(1);
});
