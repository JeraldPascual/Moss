import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { SampleWidget } from './SampleWidget';

export async function widgetTaskHandler({
  widgetInfo,
  widgetAction,
  renderWidget,
}: WidgetTaskHandlerProps) {
  if (widgetInfo.widgetName === 'VercelSmall' || widgetInfo.widgetName === 'VercelMedium') {
    const { instances } = await import('../instances/native');
    if (widgetAction === 'WIDGET_DELETED') { await instances.remove(widgetInfo.widgetId); return; }
    const { widgetElement } = await import('./runtime');
    const element = await widgetElement(widgetInfo);
    renderWidget(element);
    return;
  }
  if (widgetInfo.widgetName !== 'MossSample' || widgetAction === 'WIDGET_DELETED') return;
  renderWidget(<SampleWidget width={widgetInfo.width} height={widgetInfo.height} fontScale={widgetInfo.screenInfo.fontScale} />);
}
