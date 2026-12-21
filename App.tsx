import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { Nunito_900Black } from '@expo-google-fonts/nunito/900Black';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState, type ComponentProps } from 'react';
import { AccessibilityInfo, ActivityIndicator, Animated, Easing, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { requestPinWidget, WidgetPreview } from 'react-native-android-widget';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ChubbyIcon } from './src/components/ChubbyIcon';
import { colors, fonts } from './src/theme';
import { SampleWidget } from './src/widgets/SampleWidget';

const plannedServices = [
  { name: 'Vercel', description: 'Production deployments', icon: 'vercel' },
  { name: 'GitHub', description: 'Repositories, pull requests, and reviews', icon: 'github' },
  { name: 'GitHub Copilot', description: 'Official usage, where available', icon: 'copilot' },
  { name: 'Reddit', description: 'Subreddit posts, subject to API access', icon: 'reddit' },
] satisfies {
  name: string;
  description: string;
  icon: ComponentProps<typeof ChubbyIcon>['name'];
}[];

export default function App() {
  const [fontsLoaded, fontError] = useFonts({ Nunito_600SemiBold, Nunito_800ExtraBold, Nunito_900Black });
  const { fontScale, width } = useWindowDimensions();
  const previewSize = Math.min(172, Math.max(110, width - 88));
  const [pinning, setPinning] = useState(false);
  const [message, setMessage] = useState('');
  const [reduceMotion, setReduceMotion] = useState(true);
  const [pressScale] = useState(() => new Animated.Value(1));

  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active) setReduceMotion(enabled);
    });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => { active = false; subscription.remove(); };
  }, []);

  function animatePress(pressed: boolean) {
    Animated.timing(pressScale, {
      toValue: pressed && !reduceMotion ? 0.96 : 1,
      duration: reduceMotion ? 0 : 150,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }

  async function addSample() {
    setPinning(true);
    setMessage('');
    try {
      const accepted = await requestPinWidget({ widgetName: 'MossSample' });
      setMessage(
        accepted
          ? 'Complete placement in the launcher prompt. The widget appears after confirmation.'
          : 'This launcher does not support adding from Moss. Touch and hold the home screen, choose Widgets, then Moss sample.',
      );
    } catch {
      setMessage('The launcher request failed. Add Moss sample from the home-screen widget picker.');
    } finally {
      setPinning(false);
    }
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <StatusBar style="dark" />
        {!fontsLoaded && !fontError ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color={colors.forest} accessibilityLabel="Loading Moss" />
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.topBar}>
              <View style={styles.wordmark}>
                <ChubbyIcon name="leaf" size={36} />
                <Text accessibilityRole="header" style={styles.brand}>moss</Text>
              </View>
              <View style={styles.localBadge}>
                <ChubbyIcon name="shield" size={16} />
                <Text style={styles.localText}>Local only</Text>
              </View>
            </View>

            <Text accessibilityRole="header" style={styles.headline}>Home-screen{'\n'}widgets.</Text>
            <Text style={styles.intro}>A little closer to what matters.</Text>

            <View style={styles.sample}>
              <View style={styles.sampleHeading}>
                <Text accessibilityRole="header" style={styles.sampleTitle}>Start with a sample</Text>
                <View style={styles.exampleBadge}><Text style={styles.exampleText}>Example data</Text></View>
              </View>
              <Text style={styles.sampleDescription}>A small widget to try placement and resizing. No connection needed.</Text>
              <View style={styles.preview}>
                <WidgetPreview
                  renderWidget={({ width, height }) => <SampleWidget width={width} height={height} fontScale={fontScale} />}
                  width={previewSize}
                  height={previewSize}
                />
              </View>
              <View style={styles.sizeLabel}>
                <Text style={styles.sizeName}>Small</Text>
                <Text style={styles.sizeDetail}>About 2 × 2 cells</Text>
              </View>
              <Animated.View style={{ transform: [{ scale: pressScale }] }}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: pinning, busy: pinning }}
                  disabled={pinning}
                  onPress={addSample}
                  onPressIn={() => animatePress(true)}
                  onPressOut={() => animatePress(false)}
                  android_ripple={{ color: '#335640' }}
                  style={({ pressed }) => [styles.button, (pressed || pinning) && styles.buttonPressed]}
                >
                  {pinning ? <ActivityIndicator color={colors.lime} /> : <ChubbyIcon name="plus" size={22} color={colors.lime} />}
                  <Text style={styles.buttonText}>{pinning ? 'Opening launcher…' : 'Add sample widget'}</Text>
                </Pressable>
              </Animated.View>
              {message ? <Text accessibilityLiveRegion="polite" style={styles.feedback}>{message}</Text> : null}
            </View>

            <View style={styles.servicesHeading}>
              <Text accessibilityRole="header" style={styles.heading}>Services</Text>
            </View>
            {plannedServices.map((service) => (
              <View key={service.name} style={styles.service}>
                <View style={styles.serviceIcon}>
                  <ChubbyIcon name={service.icon} size={36} />
                </View>
                <View style={styles.serviceContent}>
                  <Text style={styles.serviceTitle}>{service.name}</Text>
                  <Text style={styles.serviceDescription}>{service.description}</Text>
                  <Text style={styles.comingSoon}>Coming soon</Text>
                </View>
              </View>
            ))}
            <View style={styles.footer}>
              <ChubbyIcon name="leaf" size={24} />
              <Text style={styles.footerText}>Moss keeps configuration and service data on this device.</Text>
            </View>
          </ScrollView>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 24, paddingTop: 16, paddingBottom: 40, maxWidth: 580, width: '100%', alignSelf: 'center' },
  topBar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  wordmark: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brand: { color: colors.forest, fontFamily: fonts.display, fontSize: 32, letterSpacing: -1 },
  localBadge: { backgroundColor: colors.surface, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 24, flexDirection: 'row', gap: 6, alignItems: 'center' },
  localText: { color: colors.forest, fontFamily: fonts.title, fontSize: 12 },
  headline: { color: colors.forest, fontFamily: fonts.display, fontSize: 40, lineHeight: 44, letterSpacing: -1, marginTop: 28 },
  intro: { color: colors.muted, fontFamily: fonts.body, fontSize: 16, lineHeight: 24, marginTop: 10 },
  sample: { backgroundColor: colors.surface, borderRadius: 32, padding: 20, marginTop: 26 },
  sampleHeading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 8 },
  sampleTitle: { color: colors.ink, fontFamily: fonts.title, fontSize: 20, flexShrink: 1 },
  exampleBadge: { backgroundColor: colors.paper, borderRadius: 12, paddingHorizontal: 9, paddingVertical: 5 },
  exampleText: { color: colors.muted, fontFamily: fonts.title, fontSize: 11 },
  sampleDescription: { color: colors.muted, fontFamily: fonts.body, fontSize: 14, lineHeight: 21 },
  preview: { alignItems: 'center', marginTop: 24, marginBottom: 16 },
  sizeLabel: { alignItems: 'center', gap: 2, marginBottom: 20 },
  sizeName: { color: colors.forest, fontFamily: fonts.title, fontSize: 14 },
  sizeDetail: { color: colors.muted, fontFamily: fonts.body, fontSize: 12 },
  button: { backgroundColor: colors.forest, borderRadius: 28, minHeight: 56, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingVertical: 14, overflow: 'hidden' },
  buttonPressed: { opacity: 0.75 },
  buttonText: { color: colors.lime, textAlign: 'center', fontFamily: fonts.title, fontSize: 16, flexShrink: 1 },
  feedback: { color: colors.ink, fontFamily: fonts.body, fontSize: 14, lineHeight: 22, marginTop: 16 },
  servicesHeading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, marginTop: 32, marginBottom: 8 },
  heading: { color: colors.ink, fontFamily: fonts.display, fontSize: 26 },
  service: { flexDirection: 'row', alignItems: 'flex-start', gap: 16, paddingVertical: 16 },
  serviceIcon: { width: 40, height: 44, alignItems: 'center', justifyContent: 'center' },
  serviceContent: { flex: 1, gap: 3 },
  serviceTitle: { color: colors.ink, fontFamily: fonts.title, fontSize: 18 },
  serviceDescription: { color: colors.muted, fontFamily: fonts.body, fontSize: 13, lineHeight: 19 },
  comingSoon: { color: colors.forest, fontFamily: fonts.title, fontSize: 11, marginTop: 2 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 24, marginTop: 8, borderTopColor: colors.outline, borderTopWidth: StyleSheet.hairlineWidth },
  footerText: { color: colors.muted, fontFamily: fonts.body, fontSize: 12, lineHeight: 18, flex: 1 },
});
