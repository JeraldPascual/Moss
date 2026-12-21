import { FlexWidget, OverlapWidget, SvgWidget, TextWidget } from 'react-native-android-widget';
import { colors, fonts } from '../theme';
import type { WidgetData } from './data';
import type { WidgetSettings } from '../instances/repository';
export type { WidgetData } from './data';
const labels: Record<string, string> = { READY: 'Ready', ERROR: 'Error', BUILDING: 'Building', QUEUED: 'Queued', INITIALIZING: 'Starting', CANCELED: 'Cancelled', BLOCKED: 'Blocked' };
export const deploymentStateLabel = (state: string) => labels[state] ?? 'Unknown state';
export function widgetLayout({ width, height, fontScale }: { width: number; height: number; fontScale: number }) {
  const effectiveHeight = height / Math.max(1, fontScale);
  const medium = width / Math.max(1, fontScale) >= 250 && effectiveHeight >= 164;
  return { medium, rowHeight: Math.ceil(48 * Math.max(1, fontScale)), minimal: !medium && effectiveHeight < 170, hideProject: effectiveHeight < 50, rows: medium ? Math.max(0, Math.min(10, Math.floor((effectiveHeight - 116) / 48))) : 0 };
}
export function VercelWidget({ settings, data, width, height, fontScale, widgetId = 0, surface = 'launcher' }: {
  settings: WidgetSettings; data: WidgetData; width: number; height: number; fontScale: number; widgetId?: number; surface?: 'launcher' | 'preview' | 'wallet';
}) {
  const latest = data.items[0];
  const layout = widgetLayout({ width, height, fontScale });
  const configure = { clickAction: surface === 'launcher' ? 'OPEN_CONFIGURATION' : 'CONFIGURE', clickActionData: { widgetId } };
  const rootAction = surface === 'wallet' ? { clickAction: 'SELECT_WIDGET' } : configure;
  const action = (url: string | null | undefined) => url && !data.disconnected ? { clickAction: surface === 'launcher' ? 'OPEN_URI' : 'OPEN_DEPLOYMENT', clickActionData: { uri: url } } : configure;
  const state = data.disconnected ? 'Connect Vercel' : latest ? deploymentStateLabel(latest.state) : data.message ? 'Unavailable' : data.updatedAt ? 'No deployments' : 'Loading';
  const timestamp = data.updatedAt ? new Date(data.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null;
  const status = timestamp ? `Updated ${timestamp}${data.message ? `. ${data.message}` : ''}` : data.message ?? 'Waiting for data';
  const controls = <FlexWidget style={{ flexDirection: 'row', width: 128, height: 48 }}>
    <FlexWidget {...configure} style={{ width: 64, height: 48, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel="Configure this widget"><TextWidget text="Configure" style={{ color: colors.lime, fontFamily: fonts.title, fontSize: 10 }} /></FlexWidget>
    <FlexWidget clickAction="REFRESH" style={{ width: 64, height: 48, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel="Refresh deployments"><TextWidget text="Refresh" style={{ color: colors.lime, fontFamily: fonts.title, fontSize: 10 }} /></FlexWidget>
  </FlexWidget>;
  return <OverlapWidget {...rootAction} style={{ width: 'match_parent', height: 'match_parent', backgroundColor: colors.forest, borderRadius: 28, overflow: 'hidden' }} accessibilityLabel={`Vercel ${settings.projectName}. Production. ${state}. ${status}`}>
    <SvgWidget svg={'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240" preserveAspectRatio="xMaxYMid slice"><path d="M238 -20 398 258 78 258Z" fill="#85C963" fill-opacity="0.09"/></svg>'} style={{ width: 'match_parent', height: 'match_parent' }} />
    <FlexWidget style={{ width: 'match_parent', height: 'match_parent', padding: layout.minimal ? 8 : 10, justifyContent: layout.minimal ? 'center' : 'flex-start' }}>
    {!layout.minimal && <FlexWidget style={{ width: 'match_parent', flexDirection: 'row', alignItems: 'center', height: layout.medium ? 48 : 20 }}><FlexWidget style={{ flex: 1 }}><TextWidget text="Vercel" maxLines={1} style={{ fontFamily: fonts.title, fontSize: 12, color: colors.paper }} /></FlexWidget>{layout.medium && controls}</FlexWidget>}
    <FlexWidget {...action(latest?.dashboardUrl)} style={{ flexDirection: layout.medium ? 'row' : 'column', alignItems: layout.medium ? 'flex-start' : 'center', justifyContent: 'space-between', width: 'match_parent' }}>
      <FlexWidget style={{ flex: layout.medium ? 1 : undefined, alignItems: layout.medium ? 'flex-start' : 'center' }}>
        {!layout.hideProject && <TextWidget text={layout.medium && !settings.projectId ? 'All projects' : latest?.projectName ?? settings.projectName} maxLines={1} truncate="END" style={{ fontFamily: fonts.title, fontSize: layout.minimal ? 12 : 16, color: colors.paper, textAlign: layout.medium ? 'left' : 'center' }} />}
        <TextWidget text="Production" maxLines={1} style={{ fontFamily: fonts.body, fontSize: layout.minimal ? 9 : 10, color: colors.onForestMuted }} />
      </FlexWidget>
      <TextWidget text={state} maxLines={1} truncate="END" style={{ fontFamily: fonts.title, fontSize: layout.minimal ? 14 : 22, color: latest?.state === 'ERROR' ? '#FFBFB2' : colors.lime }} />
    </FlexWidget>
    {data.items.slice(0, layout.rows).map(item => <FlexWidget key={item.id} {...action(item.dashboardUrl)} style={{ width: 'match_parent', flexDirection: 'row', justifyContent: 'space-between', height: layout.rowHeight, borderTopWidth: 2, borderColor: '#C7D6C755', paddingTop: 3 }}>
      <FlexWidget style={{ flex: 1 }}><TextWidget text={item.projectName} maxLines={2} truncate="END" style={{ color: colors.paper, fontFamily: fonts.title, fontSize: 11 }} /><TextWidget text="Production" maxLines={1} style={{ color: colors.onForestMuted, fontFamily: fonts.body, fontSize: 9 }} /></FlexWidget>
      <FlexWidget style={{ alignItems: 'flex-end' }}><TextWidget text={deploymentStateLabel(item.state)} maxLines={1} style={{ color: item.state === 'ERROR' ? '#FFBFB2' : colors.lime, fontFamily: fonts.title, fontSize: 11 }} /><TextWidget text={new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} maxLines={1} style={{ color: colors.onForestMuted, fontFamily: fonts.body, fontSize: 9 }} /></FlexWidget>
    </FlexWidget>)}
    {!layout.minimal && <TextWidget text={status} maxLines={1} truncate="END" style={{ color: colors.onForestMuted, fontFamily: fonts.body, fontSize: 10 }} />}
    {layout.minimal && !layout.hideProject && <TextWidget text={status} maxLines={1} truncate="END" style={{ color: colors.onForestMuted, fontFamily: fonts.body, fontSize: 9 }} />}
    {!layout.minimal && !layout.medium && <FlexWidget style={{ flexDirection: 'row', justifyContent: 'space-between', width: 'match_parent' }}>{controls}</FlexWidget>}
    </FlexWidget>
  </OverlapWidget>;
}
