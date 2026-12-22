import { useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Animated, Linking, PanResponder, Text, View, useWindowDimensions } from 'react-native';
import { WidgetPreview } from 'react-native-android-widget';
import type { Instance } from '../instances/repository';
import { loadWidgetData, redrawWidgets } from '../widgets/runtime';
import { VercelWidget, type WidgetData } from '../widgets/VercelWidget';
import { previewActions } from '../widgets/preview-actions';
import { colors } from '../theme';
import { Button, ReducedMotion, s } from './ui';
const cardHeight = 230;
const cardOverlap = 140;
const cardStep = cardHeight - cardOverlap;

function Card({ item, width, manage, select }: { item: Instance; width: number; manage: () => void; select: () => void }) {
  const { fontScale } = useWindowDimensions();
  const [data, setData] = useState<WidgetData>({ items: [], updatedAt: null, message: null, disconnected: false });
  useEffect(() => { let active = true; void loadWidgetData(item.widgetId).then(value => { if (active) setData(value); }).catch(() => { if (active) setData(current => ({ ...current, message: 'Widget data could not be loaded.' })); }); return () => { active = false; }; }, [item]);
  const onClick = previewActions({ configure: manage, select, refresh: async () => { setData(await loadWidgetData(item.widgetId, true)); await redrawWidgets(); }, open: Linking.openURL, error: () => Alert.alert('Widget action unavailable', 'Open widget settings and retry.') });
  return <View style={{ height: 226, width: '100%' }}>
    {width > 0 ? <WidgetPreview width={width} height={226} onClick={onClick} renderWidget={({ width, height }) => <VercelWidget settings={item} data={data} width={width} height={height} fontScale={fontScale} widgetId={item.widgetId} surface="wallet" />} /> : <ActivityIndicator color={colors.lime} />}
  </View>;
}

function StackedCard({ item, index, width, manage, select, reducedMotion }: {
  item: Instance; index: number; width: number; manage: () => void; select: () => void; reducedMotion: boolean;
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
  return <Animated.View style={[{ height: cardHeight, marginTop: index ? -cardOverlap : 0, borderWidth: 2, borderColor: colors.paper, borderRadius: 30, backgroundColor: colors.forest, overflow: 'hidden' }, { transform: [{ translateY }] }]}>
    <Card item={item} width={width} manage={manage} select={select} />
  </Animated.View>;
}

export function Wallet({ items, manage }: { items: Instance[]; manage: (id: number) => void }) {
  const reducedMotion = useContext(ReducedMotion);
  const [selected, setSelected] = useState<number | null>(null);
  const [width, setWidth] = useState(0);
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
  return <View style={{ paddingTop: 8, gap: 12 }} onLayout={event => setWidth(Math.max(0, Math.floor(event.nativeEvent.layout.width - 12)))}>
    <View {...swipe.panHandlers}>
      {ordered.map((item, index) => <StackedCard key={item.widgetId} item={item} index={index} width={width} manage={() => manage(item.widgetId)} select={() => select(item.widgetId)} reducedMotion={reducedMotion} />)}
    </View>
    {items.length > 1 && <View style={s.header}><Button quiet label="Previous" onPress={() => browse(-1)} /><Text style={s.note}>{position + 1} of {items.length}</Text><Button quiet label="Next" onPress={() => browse(1)} /></View>}
    <Button label="Manage widget" onPress={() => { if (current) manage(current); }} />
  </View>;
}
