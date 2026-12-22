import { createContext, useContext, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';
import { ChubbyIcon } from '../components/ChubbyIcon';

export const ReducedMotion = createContext(true);
export function Button({ label, onPress, disabled = false, quiet = false, selected = false, expanded, icon }: {
  label: string; onPress: () => void; disabled?: boolean; quiet?: boolean; selected?: boolean; expanded?: boolean;
  icon?: Parameters<typeof ChubbyIcon>[0]['name'];
}) {
  const reduced = useContext(ReducedMotion);
  const [scale] = useState(() => new Animated.Value(1));
  const animate = (pressed: boolean) => Animated.timing(scale, {
    toValue: pressed && !reduced ? 0.96 : 1, duration: reduced ? 0 : 150,
    easing: Easing.out(Easing.cubic), useNativeDriver: true,
  }).start();
  return <Animated.View style={{ transform: [{ scale }] }}>
    <Pressable accessibilityRole="button" accessibilityState={{ disabled, selected, expanded }} disabled={disabled}
      onPress={onPress} onPressIn={() => animate(true)} onPressOut={() => animate(false)}
      style={({ pressed }) => [s.button, quiet && s.quiet, (disabled || pressed) && s.dim]}>
      {icon
        ? <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}><ChubbyIcon name={icon} size={26} /><Text style={[s.buttonText, quiet && s.quietText]}>{label}</Text></View>
        : <Text style={[s.buttonText, quiet && s.quietText]}>{label}</Text>}
    </Pressable>
  </Animated.View>;
}

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 24, paddingBottom: 48, width: '100%', maxWidth: 580, alignSelf: 'center', gap: 16 },
  header: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10 },
  brand: { fontFamily: fonts.display, fontSize: 32, color: colors.forest },
  heading: { fontFamily: fonts.display, fontSize: 32, lineHeight: 38, color: colors.forest, marginTop: 8 },
  section: { gap: 8, marginTop: 8 },
  serviceHeading: { alignItems: 'center', gap: 8, paddingVertical: 12 },
  problem: { gap: 12, padding: 16, borderWidth: 1, borderColor: '#B47762', borderRadius: 20 },
  title: { fontFamily: fonts.title, fontSize: 20, color: colors.forest },
  historyName: { fontFamily: fonts.title, fontSize: 16, color: colors.forest, flexShrink: 1 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.muted },
  note: { fontFamily: fonts.body, fontSize: 13, lineHeight: 20, color: colors.muted },
  error: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: '#873B28' },
  input: { minHeight: 52, borderWidth: 1, borderColor: colors.muted, borderRadius: 14, padding: 14, color: colors.ink, fontFamily: fonts.body, fontSize: 16 },
  button: { minHeight: 48, borderRadius: 26, paddingHorizontal: 18, paddingVertical: 13, backgroundColor: colors.forest, justifyContent: 'center', alignItems: 'center' },
  buttonText: { fontFamily: fonts.title, fontSize: 15, color: colors.lime, textAlign: 'center' },
  quiet: { backgroundColor: colors.surface }, quietText: { color: colors.forest }, dim: { opacity: 0.65 },
  empty: { minHeight: 280, alignItems: 'center', justifyContent: 'center', gap: 24 },
  leaves: { height: 100, width: 180, opacity: 0.4 },
  shade: { flex: 1, padding: 24, backgroundColor: '#173E2C66', alignItems: 'center', justifyContent: 'center' },
  dialog: { padding: 24, borderRadius: 28, backgroundColor: colors.paper, maxHeight: '85%', maxWidth: 420, width: '100%' },
  dialogContent: { gap: 16 },
  services: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-around', gap: 16 },
  service: { width: '44%', minHeight: 112, padding: 8, alignItems: 'center', justifyContent: 'center', gap: 8 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.outline, paddingVertical: 12, gap: 8 },
});
