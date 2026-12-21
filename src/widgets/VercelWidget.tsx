import { FlexWidget, TextWidget } from 'react-native-android-widget';
import { colors, fonts } from '../theme';
import type { Deployment } from '../vercel/api';
import type { WidgetSettings } from '../instances/repository';

export type WidgetData = { items: Deployment[]; updatedAt: number | null; message: string | null; disconnected: boolean };
const labels: Record<string, string> = { READY: 'Ready', ERROR: 'Error', BUILDING: 'Building', QUEUED: 'Queued', INITIALIZING: 'Starting', CANCELED: 'Cancelled', BLOCKED: 'Blocked' };
export const deploymentStateLabel = (state: string) => labels[state] ?? 'Unknown state';
export function VercelWidget({ settings, data, width, height, fontScale, widgetId = 0 }: {
  settings: WidgetSettings; data: WidgetData; width: number; height: number; fontScale: number; widgetId?: number;
}) {
  const latest = data.items[0];
  const compact = height / fontScale < 125 || width / fontScale < 140;
  const uri = `moss://widget/${widgetId}`;
  const configure = { clickAction: 'OPEN_URI', clickActionData: { uri } };
  const latestAction = latest?.dashboardUrl && !data.disconnected ? { clickAction: 'OPEN_URI', clickActionData: { uri: latest.dashboardUrl } } : configure;
  return <FlexWidget style={{ width: 'match_parent', height: 'match_parent', backgroundColor: colors.forest, borderRadius: 28, padding: compact ? 8 : 16, justifyContent: 'space-between' }} accessibilityLabel={`Vercel ${settings.projectName}. ${data.disconnected ? 'Disconnected' : latest ? deploymentStateLabel(latest.state) : 'No deployments'}. ${data.message ?? ''}`}>
    <TextWidget text="Vercel" {...configure} maxLines={1} truncate="END" style={{ fontFamily: fonts.body, fontSize: 11, color: colors.onForestMuted }} />
    <FlexWidget {...latestAction} style={{ alignItems: 'center', width: 'match_parent' }}>
      <TextWidget text={latest?.projectName ?? settings.projectName} maxLines={compact ? 1 : 2} truncate="END" style={{ fontFamily: fonts.title, fontSize: compact ? 14 : 18, color: colors.paper, textAlign: 'center' }} />
      <TextWidget text="Production" maxLines={1} style={{ fontFamily: fonts.body, fontSize: 11, color: colors.onForestMuted }} />
      <TextWidget text={data.disconnected ? 'Connect Vercel' : latest ? deploymentStateLabel(latest.state) : data.message ? 'Unavailable' : data.updatedAt ? 'No deployments' : 'Loading'} maxLines={1} truncate="END" style={{ fontFamily: fonts.title, fontSize: compact ? 16 : 24, color: latest?.state === 'ERROR' ? '#FFBFB2' : colors.lime }} />
    </FlexWidget>
    {!compact && <TextWidget text={data.message ?? (data.updatedAt ? `Updated ${new Date(data.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'Waiting for data')} maxLines={2} truncate="END" style={{ color: colors.onForestMuted, fontFamily: fonts.body, fontSize: 10 }} />}
    <FlexWidget style={{ flexDirection: 'row', justifyContent: 'space-between', width: 'match_parent' }}>
      <TextWidget text="Configure" {...configure} style={{ color: colors.lime, fontFamily: fonts.title, fontSize: 11, paddingVertical: 6 }} />
      <TextWidget text="Refresh" clickAction="REFRESH" style={{ color: colors.lime, fontFamily: fonts.title, fontSize: 11, paddingVertical: 6 }} />
    </FlexWidget>
  </FlexWidget>;
}
