import { getWidgetInfo, requestWidgetUpdateById, type WidgetInfo } from 'react-native-android-widget';
import { instances, widgetBridge } from '../instances/native';
import { githubWidgetProviders, isGitHubProvider, widgetProviders } from '../instances/widget-types';
import { loadConfiguredGitHubWidget } from '../github/configuration';
import { loadGitHubWidgetData } from '../github/runtime';
import { secureVault } from '../vercel/storage';
import { createWidgetData } from './data';
import { GitHubWidget } from './GitHubWidget';
import { nextActiveDelayMs } from './refresh-policy';
import { VercelWidget, type WidgetData } from './VercelWidget';

const widgetData = createWidgetData({ store: widgetBridge, credentials: () => secureVault.read() });
function scheduleBackground(hasWidgets: boolean, activeDelayMs: number) {
  try {
    void widgetBridge.scheduleRefresh?.(hasWidgets, activeDelayMs)?.catch?.(() => {});
  } catch { /* Native scheduling is best effort outside Android builds. */ }
}
export async function syncRefreshSchedule(hasWidgetsOverride?: boolean) {
  if (hasWidgetsOverride === false) { scheduleBackground(false, 0); return; }
  const live = (await Promise.all([...Object.values(widgetProviders), ...Object.values(githubWidgetProviders)].map(getWidgetInfo))).flat();
  scheduleBackground(live.length > 0, 0);
}
export async function loadWidgetData(id: number, manual = false, maxAgeMs?: number): Promise<WidgetData> {
  const instance = await instances.get(id);
  if (!instance) return { items: [], updatedAt: null, message: 'Set up this widget', disconnected: true };
  return widgetData.get(instance, manual, maxAgeMs);
}
export async function widgetElement(info: WidgetInfo, manual = false, maxAgeMs?: number) {
  const instance = await instances.get(info.widgetId);
  if (isGitHubProvider(info.widgetName)) {
    const { instance: activeInstance, data } = await loadConfiguredGitHubWidget({
      widgetId: info.widgetId,
      getInstance: instances.get,
      load: (scope, isManual) => loadGitHubWidgetData(scope, isManual, maxAgeMs),
      manual,
    });
    const activeDelay = nextActiveDelayMs(data.items, Date.now());
    scheduleBackground(true, activeDelay);
    const settings = activeInstance ?? { connectionId: 'none', teamId: null, teamName: '', projectId: null, projectName: 'Set up GitHub', size: 'small', service: 'github', environment: 'production' } satisfies Parameters<typeof GitHubWidget>[0]['settings'];
    return <GitHubWidget settings={settings} data={data} width={info.width} height={info.height} fontScale={info.screenInfo.fontScale} widgetId={info.widgetId} />;
  }
  const settings = instance ?? { connectionId: 'none', teamId: null, teamName: '', projectId: null, projectName: 'Set up widget', size: 'small', service: 'vercel', environment: 'production' } satisfies Parameters<typeof VercelWidget>[0]['settings'];
  let data: WidgetData;
  try { data = await loadWidgetData(info.widgetId, manual, maxAgeMs); }
  catch { data = { items: [], updatedAt: null, message: 'Local data unavailable. Open Moss.', disconnected: false }; }
  if (JSON.stringify(await instances.get(info.widgetId)) !== JSON.stringify(instance)) data = { items: [], updatedAt: null, message: 'Settings changed. Open Moss.', disconnected: true };
  scheduleBackground(true, nextActiveDelayMs(data.items, Date.now()));
  return <VercelWidget settings={settings} data={data} width={info.width} height={info.height} fontScale={info.screenInfo.fontScale} widgetId={info.widgetId} />;
}
export async function redrawWidgets(refreshWidgetId?: number, maxAgeMs?: number) {
  const names = [...Object.values(widgetProviders), ...Object.values(githubWidgetProviders)];
  let count = 0;
  let maxDelay = 0;
  for (const name of names) {
    for (const info of await getWidgetInfo(name)) {
      count++;
      await requestWidgetUpdateById({
        widgetName: name,
        widgetId: info.widgetId,
        renderWidget: async currentInfo => {
          const element = await widgetElement(currentInfo, currentInfo.widgetId === refreshWidgetId, maxAgeMs);
          if (element.props && 'data' in element.props && element.props.data) {
            const delay = nextActiveDelayMs(element.props.data.items, Date.now());
            if (delay > maxDelay) maxDelay = delay;
          }
          return element;
        },
      });
    }
  }
  scheduleBackground(count > 0, maxDelay);
}
