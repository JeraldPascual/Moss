import { FlexWidget, TextWidget } from 'react-native-android-widget';
import { colors, fonts } from '../theme';
import type { WidgetData } from './data';
import type { WidgetSettings } from '../instances/repository';
export type { WidgetData } from './data';
const labels: Record<string, string> = { READY: 'Ready', ERROR: 'Error', BUILDING: 'Building', QUEUED: 'Queued', INITIALIZING: 'Starting', CANCELED: 'Cancelled', BLOCKED: 'Blocked' };
export const deploymentStateLabel = (state: string) => labels[state] ?? 'Unknown state';
export function widgetLayout({ width, height, fontScale }: { width: number; height: number; fontScale: number }) {
  const effectiveHeight = height / Math.max(1, fontScale);
  const medium = width / Math.max(1, fontScale) >= 250 && effectiveHeight >= 150;
  return { medium, minimal: effectiveHeight < 90, hideProject: effectiveHeight < 50, rows: medium ? Math.max(0, Math.min(3, Math.floor((effectiveHeight - 126) / 48))) : 0 };
}
export function VercelWidget({ settings, data, width, height, fontScale, widgetId = 0 }: {
  settings: WidgetSettings; data: WidgetData; width: number; height: number; fontScale: number; widgetId?: number;
}) {
  const latest = data.items[0];
  const layout = widgetLayout({ width, height, fontScale });
  const configure = { clickAction: 'OPEN_URI', clickActionData: { uri: `moss://widget/${widgetId}` } };
  const action = (url: string | null | undefined) => url && !data.disconnected ? { clickAction: 'OPEN_URI', clickActionData: { uri: url } } : configure;
  const state = data.disconnected ? 'Connect Vercel' : latest ? deploymentStateLabel(latest.state) : data.message ? 'Unavailable' : data.updatedAt ? 'No deployments' : 'Loading';
  const timestamp = data.updatedAt ? new Date(data.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null;
  const status = timestamp ? `Updated ${timestamp}${data.message ? `. ${data.message}` : ''}` : data.message ?? 'Waiting for data';
  return <FlexWidget {...configure} style={{ width: 'match_parent', height: 'match_parent', backgroundColor: colors.forest, borderRadius: 28, padding: layout.minimal ? 6 : layout.medium ? 8 : 12, justifyContent: 'space-between' }} accessibilityLabel={`Vercel ${settings.projectName}. Production. ${state}. ${status}`}>
    {!layout.minimal && <TextWidget text="Vercel" maxLines={1} truncate="END" style={{ fontFamily: fonts.body, fontSize: 10, color: colors.onForestMuted }} />}
    <FlexWidget {...action(latest?.dashboardUrl)} style={{ flexDirection: layout.medium ? 'row' : 'column', alignItems: layout.medium ? 'flex-start' : 'center', justifyContent: 'space-between', width: 'match_parent' }}>
      <FlexWidget style={{ flex: layout.medium ? 1 : undefined, alignItems: layout.medium ? 'flex-start' : 'center' }}>
        {!layout.hideProject && <TextWidget text={layout.medium && !settings.projectId ? 'All projects' : latest?.projectName ?? settings.projectName} maxLines={1} truncate="END" style={{ fontFamily: fonts.title, fontSize: layout.minimal ? 12 : 16, color: colors.paper, textAlign: layout.medium ? 'left' : 'center' }} />}
        <TextWidget text="Production" maxLines={1} style={{ fontFamily: fonts.body, fontSize: layout.minimal ? 9 : 10, color: colors.onForestMuted }} />
      </FlexWidget>
      <TextWidget text={state} maxLines={1} truncate="END" style={{ fontFamily: fonts.title, fontSize: layout.minimal ? 14 : 22, color: latest?.state === 'ERROR' ? '#FFBFB2' : colors.lime }} />
    </FlexWidget>
    {data.items.slice(0, layout.rows).map(item => <FlexWidget key={item.id} {...action(item.dashboardUrl)} style={{ width: 'match_parent', flexDirection: 'row', justifyContent: 'space-between', height: 48, borderTopWidth: 2, borderColor: '#C7D6C755', paddingTop: 3 }}>
      <FlexWidget style={{ flex: 1 }}><TextWidget text={item.projectName} maxLines={1} truncate="END" style={{ color: colors.paper, fontFamily: fonts.title, fontSize: 11 }} /><TextWidget text="Production" maxLines={1} style={{ color: colors.onForestMuted, fontFamily: fonts.body, fontSize: 9 }} /></FlexWidget>
      <FlexWidget style={{ alignItems: 'flex-end' }}><TextWidget text={deploymentStateLabel(item.state)} maxLines={1} style={{ color: item.state === 'ERROR' ? '#FFBFB2' : colors.lime, fontFamily: fonts.title, fontSize: 11 }} /><TextWidget text={new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} maxLines={1} style={{ color: colors.onForestMuted, fontFamily: fonts.body, fontSize: 9 }} /></FlexWidget>
    </FlexWidget>)}
    {!layout.minimal && <TextWidget text={status} maxLines={1} truncate="END" style={{ color: colors.onForestMuted, fontFamily: fonts.body, fontSize: 10 }} />}
    {layout.minimal && data.message && !layout.hideProject && <TextWidget text={data.disconnected ? 'Disconnected' : 'Stale or unavailable'} maxLines={1} truncate="END" style={{ color: colors.onForestMuted, fontFamily: fonts.body, fontSize: 9 }} />}
    {!layout.minimal && <FlexWidget style={{ flexDirection: 'row', justifyContent: 'space-between', width: 'match_parent' }}>
      <FlexWidget {...configure} style={{ width: 80, height: 48, alignItems: 'center', justifyContent: 'center' }}><TextWidget text="Configure" style={{ color: colors.lime, fontFamily: fonts.title, fontSize: 10 }} /></FlexWidget>
      <FlexWidget clickAction="REFRESH" style={{ width: 64, height: 48, alignItems: 'center', justifyContent: 'center' }}><TextWidget text="Refresh" style={{ color: colors.lime, fontFamily: fonts.title, fontSize: 10 }} /></FlexWidget>
    </FlexWidget>}
  </FlexWidget>;
}
