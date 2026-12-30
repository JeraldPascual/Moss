import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { isGitHubProvider, widgetProviders } from '../instances/widget-types';
import { SampleWidget } from './SampleWidget';

export async function widgetTaskHandler({
  widgetInfo,
  widgetAction,
  renderWidget,
  clickAction,
}: WidgetTaskHandlerProps) {
  if (Object.values(widgetProviders).some(name => name === widgetInfo.widgetName) || isGitHubProvider(widgetInfo.widgetName)) {
    const { instances } = await import('../instances/native');
    if (widgetAction === 'WIDGET_DELETED') {
      await instances.remove(widgetInfo.widgetId);
      const { syncRefreshSchedule } = await import('./runtime');
      await syncRefreshSchedule?.();
      return;
    }
    const { widgetElement, redrawWidgets } = await import('./runtime');
    const refresh = widgetAction === 'WIDGET_ADDED' || widgetAction === 'WIDGET_RESIZED' || widgetAction === 'WIDGET_CLICK' && clickAction === 'REFRESH';
    const element = await widgetElement(widgetInfo, refresh);
    renderWidget(element);
    if (widgetAction === 'WIDGET_CLICK' && clickAction === 'REFRESH') await redrawWidgets();
    return;
  }
  if (widgetInfo.widgetName !== 'MossSample' || widgetAction === 'WIDGET_DELETED') return;
  renderWidget(<SampleWidget width={widgetInfo.width} height={widgetInfo.height} fontScale={widgetInfo.screenInfo.fontScale} />);
}
