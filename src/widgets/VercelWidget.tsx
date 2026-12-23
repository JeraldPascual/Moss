import { FlexWidget, OverlapWidget, SvgWidget, TextWidget } from 'react-native-android-widget';
import { colors, fonts } from '../theme';
import type { WidgetSize, WidgetSettings } from '../instances/repository';
import type { WidgetData } from './data';
export type { WidgetData } from './data';

const labels: Record<string, string> = {
  READY: 'Ready',
  ERROR: 'Error',
  BUILDING: 'Building',
  QUEUED: 'Queued',
  INITIALIZING: 'Starting',
  CANCELED: 'Cancelled',
  BLOCKED: 'Blocked',
};
export const deploymentStateLabel = (state: string) => labels[state] ?? 'Unknown state';

type StatusCategory = 'ready' | 'building' | 'failed' | 'unknown';
type DeploymentStatus = {
  label: string;
  category: StatusCategory;
  color: typeof colors.lime | typeof colors.onForestMuted | '#FFCE6B' | '#FF9A85';
};
type TimelineBlock =
  | { kind: 'deployment'; item: WidgetData['items'][number]; status: DeploymentStatus }
  | { kind: 'empty'; reason: 'loading' | 'offline' | 'disconnected' | 'empty' };

function deploymentStatus(state: string): DeploymentStatus {
  const normalized = state.toUpperCase();
  if (normalized === 'READY') return { label: 'Ready', category: 'ready', color: colors.lime };
  if (['BUILDING', 'QUEUED', 'INITIALIZING'].includes(normalized)) {
    return { label: 'Building', category: 'building', color: '#FFCE6B' };
  }
  if (['ERROR', 'FAILED', 'CANCELED', 'CANCELLED', 'BLOCKED'].includes(normalized)) {
    return { label: 'Failed', category: 'failed', color: '#FF9A85' };
  }
  return { label: 'Unknown state', category: 'unknown', color: colors.onForestMuted };
}

function localDateTime(timestamp: number) {
  const date = new Date(timestamp);
  const hour = date.getHours();
  return `${date.getMonth() + 1}/${date.getDate()} ${hour % 12 || 12}:${String(date.getMinutes()).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}

function timelineBlocks(data: WidgetData): TimelineBlock[] {
  if (data.items.length > 0) {
    return data.items.map(item => ({ kind: 'deployment', item, status: deploymentStatus(item.state) }));
  }
  if (data.disconnected) return [{ kind: 'empty', reason: 'disconnected' }];
  if (data.message) return [{ kind: 'empty', reason: 'offline' }];
  if (data.updatedAt === null) return [{ kind: 'empty', reason: 'loading' }];
  return [{ kind: 'empty', reason: 'empty' }];
}

export function widgetLayout({ width, height, fontScale }: { width: number; height: number; fontScale: number }) {
  const scale = Math.max(1, fontScale);
  const effectiveHeight = height / scale;
  const effectiveWidth = width / scale;
  const size: WidgetSize = effectiveWidth < 250 || effectiveHeight < 164
    ? 'small'
    : effectiveHeight >= 220 ? 'large' : 'medium';
  const wide = size !== 'small';
  const large = size === 'large';
  const rowHeight = Math.ceil(48 * scale);
  const timelineHeight = Math.ceil((large ? 112 : 40) * scale);
  const rightColumnWidth = Math.ceil(104 * scale);
  const detailRows = large ? Math.min(5, Math.max(0, Math.floor((effectiveHeight - 252) / 48))) : 0;
  return {
    size,
    wide,
    large,
    rowHeight,
    timelineHeight,
    rightColumnWidth,
    minimal: !wide && (effectiveHeight < 170 || effectiveWidth < 160),
    hideProject: effectiveHeight < 50,
    timelineLimit: wide ? 14 : 7,
    detailRows,
  };
}

export function VercelWidget({ settings, data, width, height, fontScale, widgetId = 0, surface = 'launcher' }: {
  settings: WidgetSettings; data: WidgetData; width: number; height: number; fontScale: number; widgetId?: number; surface?: 'launcher' | 'preview' | 'wallet';
}) {
  const layout = widgetLayout({ width, height, fontScale });
  const blocks = timelineBlocks(data);
  const deployments = blocks.filter((block): block is Extract<TimelineBlock, { kind: 'deployment' }> => block.kind === 'deployment');
  const emptyBlock = blocks.find((block): block is Extract<TimelineBlock, { kind: 'empty' }> => block.kind === 'empty');
  const latest = deployments[0];
  const configure = { clickAction: surface === 'launcher' ? 'OPEN_CONFIGURATION' : 'CONFIGURE', clickActionData: { widgetId } };
  const rootAction = surface === 'wallet' ? { clickAction: 'SELECT_WIDGET' } : configure;
  const action = (url: string | null | undefined) => url && !data.disconnected
    ? { clickAction: surface === 'launcher' ? 'OPEN_URI' : 'OPEN_DEPLOYMENT', clickActionData: { uri: url } }
    : configure;

  const state = latest
    ? latest.status.label
    : emptyBlock?.reason === 'disconnected'
      ? 'Connect Vercel'
      : emptyBlock?.reason === 'offline'
        ? 'Unavailable'
        : emptyBlock?.reason === 'empty'
          ? 'No production deployments yet'
          : 'Loading';
  const timestamp = data.updatedAt === null ? null : localDateTime(data.updatedAt);
  const stale = deployments.length > 0 && data.message ? data.message : null;
  const status = deployments.length > 0
    ? timestamp ? `Updated ${timestamp}${stale ? `. ${stale}` : ''}` : data.message ?? 'Waiting for data'
    : emptyBlock?.reason === 'offline'
      ? data.message ?? 'No saved deployments. Reconnect to check Vercel.'
      : timestamp
        ? `Updated ${timestamp}`
        : data.disconnected
          ? 'Connect Vercel'
          : 'Waiting for data';
  const latestColor = latest?.status.color
    ?? (emptyBlock?.reason === 'offline' ? '#FFCE6B' : colors.lime);

  const controls = <FlexWidget style={{ flexDirection: 'row', width: 96, height: 48 }}>
    <FlexWidget {...configure} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel="Configure this widget">
      <SvgWidget svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 18"><path fill="#D0EF7A" d="M7.1 1.5h3.8l.45 2.1a5.8 5.8 0 0 1 1.45.84l2.03-.6 1.9 3.3-1.6 1.45c.12.56.12 1.15 0 1.72l1.6 1.45-1.9 3.3-2.03-.6a5.8 5.8 0 0 1-1.45.84l-.45 2.1H7.1l-.45-2.1a5.8 5.8 0 0 1-1.45-.84l-2.03.6-1.9-3.3 1.6-1.45a5.8 5.8 0 0 1 0-1.72l-1.6-1.45 1.9-3.3 2.03.6a5.8 5.8 0 0 1 1.45-.84L7.1 1.5Z"/><circle cx="9" cy="9" r="2.25" fill="#173E2C"/></svg>' style={{ width: 20, height: 20 }} />
    </FlexWidget>
    <FlexWidget clickAction="REFRESH" style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel="Refresh deployments">
      <SvgWidget svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#D0EF7A" d="M17.65 6.35A8 8 0 0 0 4.1 4.1L2 6.2V1H0v8h8V7H3.5l2-2A6 6 0 0 1 16 8h2a8 8 0 0 0-.35-1.65ZM16 15.8A6 6 0 0 1 6 12H4a8 8 0 0 0 13.9 4.1L20 14v5h2v-8h-8v2h4.5l-2.5 2.8Z"/></svg>' style={{ width: 20, height: 20 }} />
    </FlexWidget>
  </FlexWidget>;

  const legendItems = [
    { label: 'Ready', color: colors.lime },
    { label: 'Building', color: '#FFCE6B' },
    { label: 'Failed', color: '#FF9A85' },
  ] satisfies { label: string; color: `#${string}` }[];
  const legend = legendItems.map(({ label, color }) => <FlexWidget key={label} style={{ flexDirection: 'row', alignItems: 'center', marginRight: layout.wide ? 8 : 4 }}>
    <FlexWidget style={{ width: layout.wide ? 8 : 6, height: layout.wide ? 8 : 6, borderRadius: 4, marginRight: layout.wide ? 4 : 3, backgroundColor: color }} />
    <TextWidget text={label} maxLines={1} style={{ fontFamily: fonts.body, fontSize: layout.wide ? 10 : 8, color: colors.onForestMuted }} />
  </FlexWidget>);
  const legendWidget = <FlexWidget style={{ width: 'match_parent', flexDirection: 'row', height: 20, alignItems: 'center' }}>{legend}</FlexWidget>;

  return <OverlapWidget {...rootAction} style={{ width: 'match_parent', height: 'match_parent', backgroundColor: colors.forest, borderRadius: 28, overflow: 'hidden' }} accessibilityLabel={`Vercel ${settings.projectName}. Production. ${state}. ${status}`}>
    <FlexWidget style={{ width: 'match_parent', height: 'match_parent', padding: layout.minimal ? 8 : layout.wide ? 14 : 10, justifyContent: 'flex-start' }}>
      {!layout.minimal && layout.wide && <FlexWidget style={{ width: 'match_parent', flexDirection: 'row', alignItems: 'center', height: 48 }}>
        <FlexWidget style={{ flex: 1 }}>
          <TextWidget text="Vercel Production" maxLines={1} style={{ fontFamily: fonts.title, fontSize: 12, color: colors.paper }} />
        </FlexWidget>
        {controls}
      </FlexWidget>}
      <FlexWidget {...action(latest?.item.dashboardUrl)} style={{ flexDirection: layout.wide ? 'row' : 'column', alignItems: layout.wide ? 'flex-start' : 'center', justifyContent: 'space-between', width: 'match_parent' }}>
        <FlexWidget style={{ flex: layout.wide ? 1 : undefined, alignItems: layout.wide ? 'flex-start' : 'center' }}>
          {!layout.hideProject && <TextWidget text={layout.wide && !settings.projectId ? 'All projects' : latest?.item.projectName ?? settings.projectName} maxLines={layout.wide ? 2 : 1} truncate="END" style={{ fontFamily: fonts.title, fontSize: layout.minimal ? 12 : 16, color: colors.paper, textAlign: layout.wide ? 'left' : 'center' }} />}
          {!layout.wide && <TextWidget text="Production" maxLines={1} style={{ fontFamily: fonts.body, fontSize: layout.minimal ? 9 : 10, color: colors.onForestMuted }} />}
        </FlexWidget>
        {layout.wide
          ? <FlexWidget style={{ width: layout.rightColumnWidth, alignItems: 'flex-end' }}>
            <TextWidget text={state} maxLines={2} truncate="END" style={{ fontFamily: fonts.title, fontSize: emptyBlock?.reason === 'empty' ? 14 : 22, color: latestColor, textAlign: 'right' }} />
          </FlexWidget>
          : <TextWidget text={state} maxLines={2} truncate="END" style={{ fontFamily: fonts.title, fontSize: emptyBlock?.reason === 'empty' ? 14 : layout.minimal ? 14 : 22, color: latestColor, textAlign: 'center' }} />}
      </FlexWidget>
      {emptyBlock?.reason === 'empty' && layout.wide && <TextWidget text="Push to your production branch to see the first one here." maxLines={2} truncate="END" style={{ fontFamily: fonts.body, fontSize: 10, color: colors.onForestMuted }} />}
      {deployments.length > 0 && !layout.minimal && <FlexWidget style={{ width: 'match_parent', height: layout.timelineHeight, flexDirection: 'row', alignItems: 'center' }}>
        {deployments.slice(0, layout.timelineLimit).map(({ item, status: itemStatus }, index) => <FlexWidget key={item.id} {...action(item.dashboardUrl)} accessibilityLabel={`Status timeline: ${itemStatus.label}`} style={{ flex: 1, height: layout.timelineHeight, marginLeft: index === 0 ? 0 : 5, borderRadius: 999, backgroundColor: itemStatus.category === 'unknown' ? '#FFFFFF26' : itemStatus.color }} />)}
      </FlexWidget>}
      {deployments.length > 0 && !layout.minimal && legendWidget}
      {layout.large && deployments.slice(0, layout.detailRows).map(({ item, status: itemStatus }) => <FlexWidget key={`detail-${item.id}`} {...action(item.dashboardUrl)} style={{ width: 'match_parent', height: layout.rowHeight, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 2, borderColor: '#C7D6C755' }}>
        <FlexWidget style={{ flex: 1, width: 0, marginRight: 8, justifyContent: 'center' }}>
          <TextWidget text={item.description || 'Deployment'} maxLines={1} truncate="END" style={{ color: colors.paper, fontFamily: fonts.title, fontSize: 11 }} />
          <TextWidget text={item.projectName} maxLines={1} truncate="END" style={{ color: colors.onForestMuted, fontFamily: fonts.body, fontSize: 9 }} />
        </FlexWidget>
        <FlexWidget style={{ width: layout.rightColumnWidth, alignItems: 'flex-end', justifyContent: 'center' }}>
          <TextWidget text={itemStatus.label} maxLines={1} truncate="END" style={{ color: itemStatus.color, fontFamily: fonts.title, fontSize: 11, textAlign: 'right' }} />
          <TextWidget text={localDateTime(item.createdAt)} maxLines={1} truncate="END" style={{ color: colors.onForestMuted, fontFamily: fonts.body, fontSize: 9, textAlign: 'right' }} />
        </FlexWidget>
      </FlexWidget>)}
      {!layout.minimal && <TextWidget text={status} maxLines={1} truncate="END" style={{ color: data.message ? colors.peach : colors.onForestMuted, fontFamily: fonts.body, fontSize: 10 }} />}
      {layout.minimal && !layout.hideProject && <TextWidget text={status} maxLines={1} truncate="END" style={{ color: colors.onForestMuted, fontFamily: fonts.body, fontSize: 9 }} />}
      {!layout.minimal && !layout.wide && <FlexWidget style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: 'match_parent', height: 48 }}>
        <TextWidget text="Vercel" maxLines={1} style={{ color: colors.onForestMuted, fontFamily: fonts.title, fontSize: 10 }} />
        {controls}
      </FlexWidget>}
    </FlexWidget>
  </OverlapWidget>;
}
