import { getWidgetInfo, requestWidgetUpdateById, type WidgetInfo } from 'react-native-android-widget';
import { instances, widgetBridge } from '../instances/native';
import { githubWidgetProviders, isGitHubProvider, widgetProviders } from '../instances/widget-types';
import { loadGitHubWidgetData } from '../github/runtime';
import { secureVault } from '../vercel/storage';
import { createWidgetData } from './data';
import { GitHubWidget, type GitHubWidgetData } from './GitHubWidget';
import { VercelWidget, type WidgetData } from './VercelWidget';

const widgetData = createWidgetData({ store: widgetBridge, credentials: () => secureVault.read() });
export async function loadWidgetData(id: number, manual = false): Promise<WidgetData> {
  const instance = await instances.get(id);
  if (!instance) return { items: [], updatedAt: null, message: 'Set up this widget', disconnected: true };
  return widgetData.get(instance, manual);
}
export async function widgetElement(info: WidgetInfo, manual = false) {
  const instance = await instances.get(info.widgetId);
  if (isGitHubProvider(info.widgetName)) {
    let activeInstance = instance;
    if (!activeInstance) {
      try {
        const pendingRaw = await widgetBridge.get('gh-pending');
        if (pendingRaw) {
          const pending = JSON.parse(pendingRaw) as Omit<NonNullable<typeof instance>, 'widgetId'>;
          if (pending.provider === info.widgetName) {
            activeInstance = { ...pending, widgetId: info.widgetId };
            await instances.save(activeInstance);
            await widgetBridge.remove('gh-pending');
          }
        }
      } catch {
        // Ignore malformed pending draft and fall through to Connect GitHub.
      }
    }
    const settings = activeInstance ?? { connectionId: 'none', teamId: null, teamName: '', projectId: null, projectName: 'Set up GitHub', size: 'small', service: 'vercel', environment: 'production' } satisfies Parameters<typeof GitHubWidget>[0]['settings'];
    let data: GitHubWidgetData;
    if (!activeInstance) {
      data = { items: [], updatedAt: null, message: 'Connect GitHub', disconnected: true };
    } else {
      try {
        data = await loadGitHubWidgetData({
          connectionId: activeInstance.connectionId,
          repoFullName: activeInstance.projectName,
          workflowId: activeInstance.teamName || null,
          branch: activeInstance.teamId,
        }, manual);
      } catch {
        data = { items: [], updatedAt: null, message: 'Local data unavailable. Open Moss.', disconnected: false };
      }
    }
    return <GitHubWidget settings={settings} data={data} width={info.width} height={info.height} fontScale={info.screenInfo.fontScale} widgetId={info.widgetId} />;
  }
  const settings = instance ?? { connectionId: 'none', teamId: null, teamName: '', projectId: null, projectName: 'Set up widget', size: 'small', service: 'vercel', environment: 'production' } satisfies Parameters<typeof VercelWidget>[0]['settings'];
  let data: WidgetData;
  try { data = await loadWidgetData(info.widgetId, manual); }
  catch { data = { items: [], updatedAt: null, message: 'Local data unavailable. Open Moss.', disconnected: false }; }
  if (JSON.stringify(await instances.get(info.widgetId)) !== JSON.stringify(instance)) data = { items: [], updatedAt: null, message: 'Settings changed. Open Moss.', disconnected: true };
  return <VercelWidget settings={settings} data={data} width={info.width} height={info.height} fontScale={info.screenInfo.fontScale} widgetId={info.widgetId} />;
}
export async function redrawWidgets(refreshWidgetId?: number) {
  for (const name of [...Object.values(widgetProviders), ...Object.values(githubWidgetProviders)]) {
    for (const info of await getWidgetInfo(name)) await requestWidgetUpdateById({ widgetName: name, widgetId: info.widgetId, renderWidget: info => widgetElement(info, info.widgetId === refreshWidgetId) });
  }
}
