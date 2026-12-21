import { getWidgetInfo, requestWidgetUpdateById, type WidgetInfo } from 'react-native-android-widget';
import { instances } from '../instances/native';
import { secureVault } from '../vercel/storage';
import { createVercelApi, VercelError } from '../vercel/api';
import { VercelWidget, type WidgetData } from './VercelWidget';

export async function loadWidgetData(id: number): Promise<WidgetData> {
  const instance = await instances.get(id);
  const credential = await secureVault.read();
  if (!instance || credential?.id !== instance.connectionId) return { items: [], updatedAt: null, message: 'Connect this widget again', disconnected: true };
  try {
    const page = await createVercelApi().deployments({ token: credential.token, teamId: instance.teamId, projectId: instance.projectId, cursor: null, signal: new AbortController().signal });
    if ((await secureVault.read())?.id !== instance.connectionId) return { items: [], updatedAt: null, message: 'Connection removed', disconnected: true };
    return { items: page.items, updatedAt: Date.now(), message: null, disconnected: false };
  } catch (error) { return { items: [], updatedAt: null, message: error instanceof VercelError ? error.message : 'Local data unavailable', disconnected: false }; }
}
export async function widgetElement(info: WidgetInfo) {
  const instance = await instances.get(info.widgetId);
  const settings = instance ?? { connectionId: 'none', teamId: null, teamName: '', projectId: null, projectName: 'Set up widget', size: 'small', service: 'vercel', environment: 'production' } satisfies Parameters<typeof VercelWidget>[0]['settings'];
  const data = await loadWidgetData(info.widgetId);
  return <VercelWidget settings={settings} data={data} width={info.width} height={info.height} fontScale={info.screenInfo.fontScale} widgetId={info.widgetId} />;
}
export async function redrawWidgets() {
  for (const name of ['VercelSmall', 'VercelMedium']) {
    for (const info of await getWidgetInfo(name)) await requestWidgetUpdateById({ widgetName: name, widgetId: info.widgetId, renderWidget: widgetElement });
  }
}
