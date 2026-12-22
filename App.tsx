import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { Nunito_900Black } from '@expo-google-fonts/nunito/900Black';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { MossApp } from './src/screens/MossApp';
import { ReducedMotion, s } from './src/screens/ui';
import { colors } from './src/theme';

export function AppFrame({ children }: { children: ReactNode }) {
  const [loaded, error] = useFonts({ Nunito_600SemiBold, Nunito_800ExtraBold, Nunito_900Black });
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(value => { if (active) setReduced(value); });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => { active = false; subscription.remove(); };
  }, []);
  return <SafeAreaProvider><SafeAreaView style={s.screen}>
    <StatusBar style="dark" />
    {!loaded && !error ? <View style={[s.screen, { alignItems: 'center', justifyContent: 'center' }]}><ActivityIndicator accessibilityLabel="Loading Moss" color={colors.forest} /></View>
      : <ReducedMotion.Provider value={reduced}>{children}</ReducedMotion.Provider>}
  </SafeAreaView></SafeAreaProvider>;
}

export default function App() { return <AppFrame><MossApp /></AppFrame>; }
