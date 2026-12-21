import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { SampleWidget } from './SampleWidget';

export async function widgetTaskHandler({
  widgetInfo,
  widgetAction,
  renderWidget,
}: WidgetTaskHandlerProps) {
  if (widgetInfo.widgetName !== 'MossSample' || widgetAction === 'WIDGET_DELETED') return;
  renderWidget(<SampleWidget width={widgetInfo.width} height={widgetInfo.height} fontScale={widgetInfo.screenInfo.fontScale} />);
}
