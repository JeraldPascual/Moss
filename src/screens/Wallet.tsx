import { useEffect, useState } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { WidgetPreview } from 'react-native-android-widget';
import type { Instance } from '../instances/repository';
import { loadWidgetData } from '../widgets/runtime';
import { VercelWidget, type WidgetData } from '../widgets/VercelWidget';
import { colors } from '../theme';
import { Button, s } from './ui';
function Card({ item }: { item: Instance }) {
  const { width: screenWidth, fontScale } = useWindowDimensions();
  const [data, setData] = useState<WidgetData>({ items: [], updatedAt: null, message: null, disconnected: false });
  useEffect(() => { let active = true; void loadWidgetData(item.widgetId).then(value => { if (active) setData(value); }).catch(() => { if (active) setData({ items: [], updatedAt: null, message: 'Local data unavailable', disconnected: false }); }); return () => { active = false; }; }, [item]);
  return <WidgetPreview width={Math.min(260, Math.max(110, screenWidth - 56))} height={220} renderWidget={({ width, height }) => <VercelWidget settings={item} data={data} width={width} height={height} fontScale={fontScale} widgetId={item.widgetId} />} />;
}
export function Wallet({ items, manage }: { items: Instance[]; manage: (id: number) => void }) {
  const [selected, setSelected] = useState<number | null>(null);
  const ordered = [...items.filter(item => item.widgetId !== selected), ...items.filter(item => item.widgetId === selected)];
  return <View style={{ paddingTop: 8 }}>
    {ordered.map((item, index) => <Pressable key={item.widgetId} accessibilityRole="button" accessibilityLabel={`Select ${item.projectName} widget`} onPress={() => setSelected(item.widgetId)} style={{ height: 230, marginTop: index ? -140 : 0, borderWidth: 2, borderColor: colors.paper, borderRadius: 30, backgroundColor: colors.forest, overflow: 'hidden', alignItems: 'center' }}>
      <Text style={[s.note, { color: colors.onForestMuted, alignSelf: 'flex-start', paddingHorizontal: 16 }]}>{item.projectName}</Text><Card item={item} />
    </Pressable>)}
    <Button label="Manage widget" onPress={() => { const item = ordered[ordered.length - 1]; if (item) manage(item.widgetId); }} />
  </View>;
}
