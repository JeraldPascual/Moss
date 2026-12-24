import { FlexWidget, OverlapWidget, SvgWidget, TextWidget } from 'react-native-android-widget';
import { colors, fonts } from '../theme';
import { normalizeWorkflowRunStatus } from '../github/api';
import type { NormalizedItem, StatusCategory } from '../providers/types';
import { widgetLayout } from './VercelWidget';
import type { WidgetSettings } from '../instances/repository';

export type GitHubWidgetData = {
  items: NormalizedItem[];
  updatedAt: number | null;
  message: string | null;
  disconnected: boolean;
};

type RunStatus = {
  label: string;
  category: StatusCategory;
  color: typeof colors.lime | typeof colors.onForestMuted | '#FFCE6B' | '#FF9A85';
};

function runStatus(state: string): RunStatus {
  const normalized = state === 'queued' || state === 'in_progress'
    ? normalizeWorkflowRunStatus(state, null)
    : normalizeWorkflowRunStatus('completed', state);
  const color = normalized.category === 'ready'
    ? colors.lime
    : normalized.category === 'building'
      ? '#FFCE6B'
      : normalized.category === 'failed'
        ? '#FF9A85'
        : colors.onForestMuted;
  return { ...normalized, color };
}

function localDateTime(timestamp: number) {
  const date = new Date(timestamp);
  const hour = date.getHours();
  return `${date.getMonth() + 1}/${date.getDate()} ${hour % 12 || 12}:${String(date.getMinutes()).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}

export function GitHubWidget({
  settings,
  data,
  width,
  height,
  fontScale,
  widgetId = 0,
  surface = 'launcher',
}: {
  settings: WidgetSettings;
  data: GitHubWidgetData;
  width: number;
  height: number;
  fontScale: number;
  widgetId?: number;
  surface?: 'launcher' | 'preview' | 'wallet';
}) {
  const layout = widgetLayout({ width, height, fontScale });
  const latest = data.items[0];
  const latestStatus = latest ? runStatus(latest.state) : null;
  const configure = { clickAction: surface === 'launcher' ? 'OPEN_CONFIGURATION' : 'CONFIGURE', clickActionData: { widgetId } };
  const rootAction = surface === 'wallet' ? { clickAction: 'SELECT_WIDGET' } : configure;
  const action = (url: string | null | undefined) => url && !data.disconnected
    ? { clickAction: surface === 'launcher' ? 'OPEN_URI' : 'OPEN_DEPLOYMENT', clickActionData: { uri: url } }
    : configure;

  const stateLabel = latestStatus
    ? latestStatus.label
    : data.disconnected
      ? 'Connect GitHub'
      : data.message
        ? 'Unavailable'
        : data.updatedAt === null
          ? 'Loading'
          : 'No runs yet';

  const latestColor = latestStatus?.color ?? (data.message && !data.disconnected ? '#FFCE6B' : colors.lime);
  const timestamp = data.updatedAt === null ? null : localDateTime(data.updatedAt);
  const stale = data.items.length > 0 && data.message ? data.message : null;
  const statusText = data.items.length > 0
    ? timestamp ? `Updated ${timestamp}${stale ? `. ${stale}` : ''}` : data.message ?? 'Waiting for data'
    : data.disconnected
      ? 'Connect GitHub'
      : data.message ?? (timestamp ? `Updated ${timestamp}` : 'Waiting for data');

  const controlsHeight = layout.wide ? 48 : 34;
  const controls = <FlexWidget style={{ flexDirection: 'row', width: 96, height: controlsHeight }}>
    <FlexWidget {...configure} style={{ width: 48, height: controlsHeight, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel="Configure this widget">
      <SvgWidget svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 18"><path fill="#D0EF7A" d="M7.1 1.5h3.8l.45 2.1a5.8 5.8 0 0 1 1.45.84l2.03-.6 1.9 3.3-1.6 1.45c.12.56.12 1.15 0 1.72l1.6 1.45-1.9 3.3-2.03-.6a5.8 5.8 0 0 1-1.45.84l-.45 2.1H7.1l-.45-2.1a5.8 5.8 0 0 1-1.45-.84l-2.03.6-1.9-3.3 1.6-1.45a5.8 5.8 0 0 1 0-1.72l-1.6-1.45 1.9-3.3 2.03.6a5.8 5.8 0 0 1 1.45-.84L7.1 1.5Z"/><circle cx="9" cy="9" r="2.25" fill="#173E2C"/></svg>' style={{ width: 20, height: 20 }} />
    </FlexWidget>
    <FlexWidget clickAction="REFRESH" style={{ width: 48, height: controlsHeight, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel="Refresh workflow runs">
      <SvgWidget svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#D0EF7A" d="M17.65 6.35A8 8 0 0 0 4.1 4.1L2 6.2V1H0v8h8V7H3.5l2-2A6 6 0 0 1 16 8h2a8 8 0 0 0-.35-1.65ZM16 15.8A6 6 0 0 1 6 12H4a8 8 0 0 0 13.9 4.1L20 14v5h2v-8h-8v2h4.5l-2.5 2.8Z"/></svg>' style={{ width: 20, height: 20 }} />
    </FlexWidget>
  </FlexWidget>;

  const legendItems = [
    { label: layout.wide ? 'Passing' : 'Pass', color: colors.lime },
    { label: layout.wide ? 'Running' : 'Run', color: '#FFCE6B' },
    { label: layout.wide ? 'Failed' : 'Fail', color: '#FF9A85' },
  ] satisfies { label: string; color: `#${string}` }[];

  const legendWidget = <FlexWidget style={{ width: 'match_parent', flexDirection: 'row', height: 20, alignItems: 'center' }}>
    {legendItems.map(({ label, color }) => <FlexWidget key={label} style={{ flexDirection: 'row', alignItems: 'center', marginRight: layout.wide ? 8 : 4 }}>
      <FlexWidget style={{ width: layout.wide ? 8 : 6, height: layout.wide ? 8 : 6, borderRadius: 4, marginRight: layout.wide ? 4 : 3, backgroundColor: color }} />
      <TextWidget text={label} maxLines={1} style={{ fontFamily: fonts.body, fontSize: layout.wide ? 10 : 8, color: colors.onForestMuted }} />
    </FlexWidget>)}
  </FlexWidget>;

  return <OverlapWidget {...rootAction} style={{ width: 'match_parent', height: 'match_parent', backgroundColor: colors.forest, borderRadius: 28, overflow: 'hidden' }} accessibilityLabel={`GitHub Actions ${settings.projectName}. ${stateLabel}. ${statusText}`}>
    <FlexWidget style={{ width: 'match_parent', height: 'match_parent', padding: layout.minimal ? 8 : layout.wide ? 14 : 10, justifyContent: 'flex-start' }}>
      {!layout.minimal && layout.wide && <FlexWidget style={{ width: 'match_parent', flexDirection: 'row', alignItems: 'center', height: 48 }}>
        <FlexWidget style={{ flex: 1 }}>
          <TextWidget text="GitHub Actions" maxLines={1} style={{ fontFamily: fonts.title, fontSize: 12, color: colors.paper }} />
        </FlexWidget>
        {controls}
      </FlexWidget>}
      <FlexWidget {...action(latest?.dashboardUrl)} style={{ flexDirection: layout.wide ? 'row' : 'column', alignItems: layout.wide ? 'flex-start' : 'center', justifyContent: 'space-between', width: 'match_parent' }}>
        <FlexWidget style={{ flex: layout.wide ? 1 : undefined, alignItems: layout.wide ? 'flex-start' : 'center' }}>
          {!layout.hideProject && <TextWidget text={latest?.scopeName || settings.projectName} maxLines={layout.wide ? 2 : 1} truncate="END" style={{ fontFamily: fonts.title, fontSize: layout.minimal ? 12 : 16, color: colors.paper, textAlign: layout.wide ? 'left' : 'center' }} />}
          {!layout.wide && <TextWidget text="Actions" maxLines={1} style={{ fontFamily: fonts.body, fontSize: layout.minimal ? 9 : 10, color: colors.onForestMuted }} />}
        </FlexWidget>
        {layout.wide
          ? <FlexWidget style={{ width: layout.rightColumnWidth, alignItems: 'flex-end' }}>
            <TextWidget text={stateLabel} maxLines={2} truncate="END" style={{ fontFamily: fonts.title, fontSize: 22, color: latestColor, textAlign: 'right' }} />
          </FlexWidget>
          : <TextWidget text={stateLabel} maxLines={2} truncate="END" style={{ fontFamily: fonts.title, fontSize: layout.minimal ? 14 : 22, color: latestColor, textAlign: 'center' }} />}
      </FlexWidget>
      {data.items.length > 0 && !layout.minimal && <FlexWidget style={{ width: 'match_parent', height: layout.timelineHeight, flexDirection: 'row', alignItems: 'center' }}>
        {data.items.slice(0, layout.timelineLimit).map((item, index) => {
          const itemStatus = runStatus(item.state);
          return <FlexWidget key={item.id} {...action(item.dashboardUrl)} accessibilityLabel={`Status timeline: ${itemStatus.label}`} style={{ flex: 1, height: layout.timelineHeight, marginLeft: index === 0 ? 0 : 5, borderRadius: 999, backgroundColor: itemStatus.category === 'unknown' ? '#FFFFFF26' : itemStatus.color }} />;
        })}
      </FlexWidget>}
      {data.items.length > 0 && !layout.minimal && legendWidget}
      {layout.large && data.items.slice(0, layout.detailRows).map(item => {
        const itemStatus = runStatus(item.state);
        return <FlexWidget key={`detail-${item.id}`} {...action(item.dashboardUrl)} style={{ width: 'match_parent', height: layout.rowHeight, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 2, borderColor: '#C7D6C755' }}>
          <FlexWidget style={{ flex: 1, width: 0, marginRight: 8, justifyContent: 'center' }}>
            <TextWidget text={item.description || 'Workflow run'} maxLines={2} truncate="END" style={{ color: colors.paper, fontFamily: fonts.title, fontSize: 11 }} />
            <TextWidget text={item.subtitle} maxLines={1} truncate="END" style={{ color: colors.onForestMuted, fontFamily: fonts.body, fontSize: 9 }} />
          </FlexWidget>
          <FlexWidget style={{ width: layout.rightColumnWidth, alignItems: 'flex-end', justifyContent: 'center' }}>
            <TextWidget text={itemStatus.label} maxLines={1} truncate="END" style={{ color: itemStatus.color, fontFamily: fonts.title, fontSize: 11, textAlign: 'right' }} />
            <TextWidget text={localDateTime(item.createdAt)} maxLines={1} truncate="END" style={{ color: colors.onForestMuted, fontFamily: fonts.body, fontSize: 9, textAlign: 'right' }} />
          </FlexWidget>
        </FlexWidget>;
      })}
      {!layout.minimal && <TextWidget text={statusText} maxLines={1} truncate="END" style={{ color: data.message ? colors.peach : colors.onForestMuted, fontFamily: fonts.body, fontSize: 10 }} />}
      {layout.minimal && !layout.hideProject && <TextWidget text={statusText} maxLines={1} truncate="END" style={{ color: colors.onForestMuted, fontFamily: fonts.body, fontSize: 9 }} />}
      {!layout.minimal && !layout.wide && <FlexWidget style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: 'match_parent', height: controlsHeight }}>
        <TextWidget text="GitHub" maxLines={1} style={{ color: colors.onForestMuted, fontFamily: fonts.title, fontSize: 10 }} />
        {controls}
      </FlexWidget>}
    </FlexWidget>
  </OverlapWidget>;
}
