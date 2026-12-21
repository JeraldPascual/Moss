import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { requestPinWidget, WidgetPreview } from 'react-native-android-widget';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { colors } from './src/theme';
import { SampleWidget } from './src/widgets/SampleWidget';

const plannedServices = [
  ['Vercel', 'Production deployments · Small and medium'],
  ['GitHub', 'Repositories, pull requests, and reviews'],
  ['GitHub Copilot', 'Official usage information, where available'],
  ['Reddit', 'Selected subreddit posts, subject to API access'],
];

export default function App() {
  const { fontScale, width } = useWindowDimensions();
  const previewSize = Math.min(164, Math.max(110, width - 88));
  const [pinning, setPinning] = useState(false);
  const [message, setMessage] = useState('');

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
        <ScrollView contentContainerStyle={styles.content}>
          <Text accessibilityRole="header" style={styles.brand}>Moss</Text>
          <Text style={styles.intro}>A little closer to what matters.</Text>
          <Text accessibilityRole="header" style={styles.heading}>Home-screen widgets</Text>
          <Text style={styles.body}>Independent views of the tools and projects in daily use.</Text>

          <View style={styles.sample}>
            <View style={styles.sampleHeading}>
              <Text accessibilityRole="header" style={styles.title}>Start with a sample</Text>
              <Text style={styles.badge}>Example data</Text>
            </View>
            <Text style={styles.body}>A small widget to try placement and resizing. No connection needed.</Text>
            <View style={styles.preview}>
              <WidgetPreview
                renderWidget={({ width, height }) => <SampleWidget width={width} height={height} fontScale={fontScale} />}
                width={previewSize}
                height={previewSize}
              />
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: pinning, busy: pinning }}
              disabled={pinning}
              onPress={addSample}
              style={({ pressed }) => [styles.button, (pressed || pinning) && styles.buttonPressed]}
            >
              <Text style={styles.buttonText}>{pinning ? 'Opening launcher…' : 'Add sample widget'}</Text>
            </Pressable>
            {message ? <Text accessibilityLiveRegion="polite" style={styles.feedback}>{message}</Text> : null}
          </View>

          <Text accessibilityRole="header" style={styles.heading}>Services</Text>
          {plannedServices.map(([name, description]) => (
            <View key={name} style={styles.service}>
              <View style={styles.serviceTitle}>
                <Text style={styles.title}>{name}</Text>
                <Text style={styles.comingSoon}>Coming soon</Text>
              </View>
              <Text style={styles.body}>{description}</Text>
            </View>
          ))}
          <Text style={styles.footer}>Moss keeps configuration and service data on this device.</Text>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 24, paddingBottom: 40, maxWidth: 640, width: '100%', alignSelf: 'center' },
  brand: { color: colors.forest, fontSize: 40, fontWeight: '700', letterSpacing: -1.2 },
  intro: { color: colors.muted, fontSize: 16, lineHeight: 24, marginTop: 4 },
  heading: { color: colors.ink, fontSize: 24, fontWeight: '600', marginTop: 32, marginBottom: 8 },
  body: { color: colors.muted, fontSize: 16, lineHeight: 24 },
  sample: { backgroundColor: colors.surface, borderRadius: 24, padding: 20, marginTop: 24 },
  sampleHeading: { gap: 8, marginBottom: 12 },
  title: { color: colors.ink, fontSize: 18, fontWeight: '600', flexShrink: 1 },
  badge: { color: colors.forest, fontSize: 13, fontWeight: '600' },
  preview: { alignItems: 'center', marginVertical: 24 },
  button: { backgroundColor: colors.forest, borderRadius: 28, minHeight: 56, justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 12 },
  buttonPressed: { opacity: 0.75 },
  buttonText: { color: colors.lime, textAlign: 'center', fontSize: 16, fontWeight: '600' },
  feedback: { color: colors.ink, fontSize: 14, lineHeight: 22, marginTop: 16 },
  service: { paddingVertical: 20, borderBottomColor: colors.outline, borderBottomWidth: StyleSheet.hairlineWidth, gap: 6 },
  serviceTitle: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  comingSoon: { color: colors.muted, fontSize: 13 },
  footer: { color: colors.muted, fontSize: 14, lineHeight: 22, marginTop: 32 },
});
