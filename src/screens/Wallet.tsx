import { useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Animated, AppState, PanResponder, Pressable, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import type { Instance } from '../instances/repository';
import { loadWidgetData, redrawWidgets } from '../widgets/runtime';
import { FOREGROUND_ACTIVE_INTERVAL_MS, FOREGROUND_IDLE_INTERVAL_MS, FOREGROUND_RESUME_TTL_MS, hasActiveItem } from '../widgets/refresh-policy';
import { loadGitHubWidgetData } from '../github/runtime';
import { normalizeWorkflowRunStatus } from '../github/api';
import { deploymentStateLabel } from '../widgets/VercelWidget';
import type { NormalizedItem } from '../providers/types';
import { colors, fonts } from '../theme';
import { Button, ReducedMotion, s } from './ui';
const cardHeight = 220;
const cardOverlap = 136;
const cardStep = cardHeight - cardOverlap;

const cardPalettes = [
  { bg: colors.forest, fg: colors.paper, muted: colors.onForestMuted, accent: colors.lime },
  { bg: colors.lime, fg: colors.forest, muted: colors.ink, accent: colors.forest },
  { bg: colors.lilac, fg: colors.forest, muted: colors.muted, accent: colors.forest },
  { bg: colors.sky, fg: colors.forest, muted: colors.muted, accent: colors.forest },
] as const;

function localDateTime(timestamp: number) {
  const date = new Date(timestamp);
  const hour = date.getHours();
  return `${date.getMonth() + 1}/${date.getDate()} ${hour % 12 || 12}:${String(date.getMinutes()).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}

type CardData = {
  state: string | null;
  projectName: string | null;
  description: string | null;
  createdAt: number | null;
  updatedAt: number | null;
  message: string | null;
  disconnected: boolean;
};

function normalizeGitHubCard(data: { items: NormalizedItem[]; updatedAt: number | null; message: string | null; disconnected: boolean }): CardData {
  const latest = data.items[0];
  return {
    state: latest?.state ?? null,
    projectName: latest?.scopeName ?? null,
    description: latest?.description ?? null,
    createdAt: latest?.createdAt ?? null,
    updatedAt: data.updatedAt,
    message: data.message,
    disconnected: data.disconnected,
  };
}

function Card({ item, palette, manage, select, refreshTick, refreshMaxAgeMs, onActiveChange }: {
  item: Instance;
  palette: (typeof cardPalettes)[number];
  manage: () => void;
  select: () => void;
  refreshTick: number;
  refreshMaxAgeMs: number;
  onActiveChange: (widgetId: number, active: boolean) => void;
}) {
  const isGitHub = item.service === 'github';
  const [data, setData] = useState<CardData>({ state: null, projectName: null, description: null, createdAt: null, updatedAt: null, message: null, disconnected: false });
  const [refreshing, setRefreshing] = useState(false);
  useEffect(() => {
    let active = true;
    const loader = isGitHub
      ? loadGitHubWidgetData({ connectionId: item.connectionId, repoFullName: item.projectName, workflowId: item.teamName || null, branch: item.teamId }, false, refreshMaxAgeMs)
          .then(v => ({ card: normalizeGitHubCard(v), isActive: hasActiveItem(v.items, Date.now()) }))
      : loadWidgetData(item.widgetId, false, refreshMaxAgeMs).then(v => {
          const latest = v.items[0];
          return {
            card: { state: latest?.state ?? null, projectName: latest?.projectName ?? null, description: latest?.description ?? null, createdAt: latest?.createdAt ?? null, updatedAt: v.updatedAt, message: v.message, disconnected: v.disconnected } satisfies CardData,
            isActive: hasActiveItem(v.items, Date.now()),
          };
        });
    void loader.then(value => {
      if (active) {
        setData(value.card);
        onActiveChange(item.widgetId, value.isActive);
      }
    }).catch(() => { if (active) setData(current => ({ ...current, message: 'Widget data could not be loaded.' })); });
    return () => { active = false; };
  }, [isGitHub, item, onActiveChange, refreshMaxAgeMs, refreshTick]);
  const projectLabel = !isGitHub && !item.projectId ? 'All projects' : data.projectName ?? item.projectName;
  const stateLabel = data.state
    ? isGitHub
      ? (data.state === 'queued' || data.state === 'in_progress'
          ? normalizeWorkflowRunStatus(data.state, null).label
          : normalizeWorkflowRunStatus('completed', data.state).label)
      : deploymentStateLabel(data.state)
    : data.disconnected
      ? 'Connect'
      : data.message
        ? 'Unavailable'
        : data.updatedAt === null
          ? 'Loading'
          : isGitHub ? 'No runs yet' : 'No deployments';
  const detailLabel = data.description
    || data.message
    || (data.disconnected ? `Connect ${isGitHub ? 'GitHub' : 'Vercel'} to load data.` : data.updatedAt === null ? 'Fetching latest status...' : isGitHub ? 'No workflow runs yet.' : 'No production deployments yet.');
  const timestamp = data.createdAt ? localDateTime(data.createdAt) : data.updatedAt !== null ? localDateTime(data.updatedAt) : '';

  async function refresh() {
    setRefreshing(true);
    try {
      const next = isGitHub
        ? await loadGitHubWidgetData({ connectionId: item.connectionId, repoFullName: item.projectName, workflowId: item.teamName || null, branch: item.teamId }, true)
            .then(v => ({ card: normalizeGitHubCard(v), isActive: hasActiveItem(v.items, Date.now()) }))
        : await loadWidgetData(item.widgetId, true).then(v => {
            const latest = v.items[0];
            return {
              card: { state: latest?.state ?? null, projectName: latest?.projectName ?? null, description: latest?.description ?? null, createdAt: latest?.createdAt ?? null, updatedAt: v.updatedAt, message: v.message, disconnected: v.disconnected } satisfies CardData,
              isActive: hasActiveItem(v.items, Date.now()),
            };
          });
      setData(next.card);
      onActiveChange(item.widgetId, next.isActive);
      await redrawWidgets();
    } catch {
      Alert.alert('Widget action unavailable', 'Open widget settings and retry.');
    } finally {
      setRefreshing(false);
    }
  }

  return <Pressable onPress={select} style={{ flex: 1, paddingHorizontal: 22, paddingVertical: 18, justifyContent: 'space-between' }}>
    <View style={{ gap: 2 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text numberOfLines={1} style={{ fontFamily: fonts.title, fontSize: 12, color: palette.muted }}>{isGitHub ? 'GitHub Actions' : 'Vercel'}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Configure this widget" onPress={manage} style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}>
            <Svg width={18} height={18} viewBox="0 0 18 18">
              <Path fill={palette.accent} d="M7.1 1.5h3.8l.45 2.1a5.8 5.8 0 0 1 1.45.84l2.03-.6 1.9 3.3-1.6 1.45c.12.56.12 1.15 0 1.72l1.6 1.45-1.9 3.3-2.03-.6a5.8 5.8 0 0 1-1.45.84l-.45 2.1H7.1l-.45-2.1a5.8 5.8 0 0 1-1.45-.84l-2.03.6-1.9-3.3 1.6-1.45a5.8 5.8 0 0 1 0-1.72l-1.6-1.45 1.9-3.3 2.03.6a5.8 5.8 0 0 1 1.45-.84L7.1 1.5Z" />
              <Circle cx={9} cy={9} r={2.25} fill={palette.bg} />
            </Svg>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Refresh deployments" onPress={() => { void refresh(); }} style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}>
            {refreshing
              ? <ActivityIndicator size="small" color={palette.accent} />
              : <Svg width={18} height={18} viewBox="0 0 24 24">
                <Path fill={palette.accent} d="M17.65 6.35A8 8 0 0 0 4.1 4.1L2 6.2V1H0v8h8V7H3.5l2-2A6 6 0 0 1 16 8h2a8 8 0 0 0-.35-1.65ZM16 15.8A6 6 0 0 1 6 12H4a8 8 0 0 0 13.9 4.1L20 14v5h2v-8h-8v2h4.5l-2.5 2.8Z" />
              </Svg>}
          </Pressable>
        </View>
      </View>
      <Text numberOfLines={1} ellipsizeMode="tail" style={{ fontFamily: fonts.display, fontSize: 22, color: palette.fg }}>{projectLabel}</Text>
    </View>
    <View style={{ gap: 6 }}>
      <Text numberOfLines={1} style={{ fontFamily: fonts.display, fontSize: 24, color: palette.fg, textAlign: 'right' }}>{stateLabel}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <Text numberOfLines={1} ellipsizeMode="tail" style={{ flex: 1, fontFamily: fonts.title, fontSize: 13, color: palette.fg }}>{detailLabel}</Text>
        {timestamp ? <Text numberOfLines={1} style={{ fontFamily: fonts.body, fontSize: 12, color: palette.muted }}>{timestamp}</Text> : null}
      </View>
    </View>
  </Pressable>;
}

function StackedCard({ item, index, palette, manage, select, reducedMotion, refreshTick, refreshMaxAgeMs, onActiveChange }: {
  item: Instance; index: number; palette: (typeof cardPalettes)[number]; manage: () => void; select: () => void; reducedMotion: boolean;
  refreshTick: number; refreshMaxAgeMs: number; onActiveChange: (widgetId: number, active: boolean) => void;
}) {
  const [translateY] = useState(() => new Animated.Value(0));
  const previousIndex = useRef(index);
  useLayoutEffect(() => {
    const distance = previousIndex.current - index;
    previousIndex.current = index;
    if (!distance) return;
    if (reducedMotion) { translateY.setValue(0); return; }
    translateY.setValue(distance * cardStep);
    Animated.spring(translateY, { toValue: 0, speed: 18, bounciness: 0, useNativeDriver: true }).start();
  }, [index, reducedMotion, translateY]);
  return <Animated.View style={[{ height: cardHeight, marginTop: index ? -cardOverlap : 0, borderWidth: 2, borderColor: colors.paper, borderRadius: 30, backgroundColor: palette.bg, overflow: 'hidden' }, { transform: [{ translateY }] }]}>
    <Card item={item} palette={palette} manage={manage} select={select} refreshTick={refreshTick} refreshMaxAgeMs={refreshMaxAgeMs} onActiveChange={onActiveChange} />
  </Animated.View>;
}

export function Wallet({ items, manage }: { items: Instance[]; manage: (id: number) => void }) {
  const reducedMotion = useContext(ReducedMotion);
  const [selected, setSelected] = useState<number | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const [refreshMaxAgeMs, setRefreshMaxAgeMs] = useState(FOREGROUND_RESUME_TTL_MS);
  const [activeMap, setActiveMap] = useState<Record<number, boolean>>({});
  const onActiveChange = useCallback((widgetId: number, active: boolean) => {
    setActiveMap(current => (current[widgetId] === active ? current : { ...current, [widgetId]: active }));
  }, []);
  const anyActive = items.some(item => activeMap[item.widgetId]);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        setRefreshMaxAgeMs(FOREGROUND_RESUME_TTL_MS);
        setRefreshTick(tick => tick + 1);
      }
    });
    return () => subscription.remove();
  }, []);
  useEffect(() => {
    const interval = anyActive ? FOREGROUND_ACTIVE_INTERVAL_MS : FOREGROUND_IDLE_INTERVAL_MS;
    const timer = setInterval(() => {
      if (AppState.currentState !== 'active') return;
      setRefreshMaxAgeMs(interval);
      setRefreshTick(tick => tick + 1);
    }, interval);
    return () => clearInterval(timer);
  }, [anyActive]);
  const current = items.find(item => item.widgetId === selected)?.widgetId ?? items[items.length - 1]?.widgetId;
  const ordered = [...items.filter(item => item.widgetId !== current), ...items.filter(item => item.widgetId === current)];
  const position = items.findIndex(item => item.widgetId === current);
  const select = useCallback((widgetId: number) => {
    if (current === widgetId) return;
    setSelected(widgetId);
  }, [current]);
  function browse(direction: number) {
    const next = items[(position + direction + items.length) % items.length];
    if (next) select(next.widgetId);
  }
  const swipe = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_event, gesture) => items.length > 1 && Math.abs(gesture.dy) > 12 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
    onPanResponderRelease: (_event, gesture) => {
      if (Math.abs(gesture.dy) < 24) return;
      const next = items[(position + (gesture.dy < 0 ? 1 : -1) + items.length) % items.length];
      if (next) select(next.widgetId);
    },
  }), [items, position, select]);
  return <View style={{ paddingTop: 8, gap: 12 }}>
    <View {...swipe.panHandlers}>
      {ordered.map((item, index) => {
        const originalIndex = items.findIndex(entry => entry.widgetId === item.widgetId);
        const palette = cardPalettes[Math.max(0, originalIndex) % cardPalettes.length]!;
        return <StackedCard key={item.widgetId} item={item} index={index} palette={palette} manage={() => manage(item.widgetId)} select={() => select(item.widgetId)} reducedMotion={reducedMotion} refreshTick={refreshTick} refreshMaxAgeMs={refreshMaxAgeMs} onActiveChange={onActiveChange} />;
      })}
    </View>
    {items.length > 1 && <View style={s.header}><Button quiet label="Previous" onPress={() => browse(-1)} /><Text style={s.note}>{position + 1} of {items.length}</Text><Button quiet label="Next" onPress={() => browse(1)} /></View>}
    <Button label="Manage widget" onPress={() => { if (current) manage(current); }} />
  </View>;
}
