import type { ExpoConfig } from 'expo/config';
import type { WithAndroidWidgetsParams } from 'react-native-android-widget';

const widgets = {
  fonts: [
    './node_modules/@expo-google-fonts/nunito/600SemiBold/Nunito_600SemiBold.ttf',
    './node_modules/@expo-google-fonts/nunito/800ExtraBold/Nunito_800ExtraBold.ttf',
  ],
  widgets: [
    {
      name: 'MossSample',
      label: 'Moss sample',
      description: 'Example deployment data. No service connection required.',
      minWidth: '110dp',
      minHeight: '110dp',
      targetCellWidth: 2,
      targetCellHeight: 2,
      resizeMode: 'horizontal|vertical',
      updatePeriodMillis: 0,
    },
    ...(['VercelSmall', 'VercelMedium'] satisfies string[]).map((name): WithAndroidWidgetsParams['widgets'][number] => ({
      name, label: name === 'VercelSmall' ? 'Vercel small' : 'Vercel medium',
      description: 'Production deployments from a selected Vercel scope.',
      minWidth: '110dp', minHeight: '110dp',
      targetCellWidth: name === 'VercelSmall' ? 2 : 4, targetCellHeight: 2,
      resizeMode: 'horizontal|vertical', widgetFeatures: 'reconfigurable',
      updatePeriodMillis: 30 * 60 * 1000,
    })),
  ],
} satisfies WithAndroidWidgetsParams;

export default {
  name: 'Moss',
  slug: 'moss',
  version: '0.1.0',
  icon: './assets/branding/moss-icon.png',
  scheme: 'moss',
  platforms: ['android'],
  userInterfaceStyle: 'automatic',
  android: {
    package: 'me.jeraldpascual.moss',
    versionCode: 2,
    allowBackup: false,
    adaptiveIcon: {
      foregroundImage: './assets/branding/moss-foreground.png',
      backgroundColor: '#173E2C',
    },
  },
  plugins: ['./plugins/with-moss-widgets.cjs', 'expo-dev-client', 'expo-font', ['expo-secure-store', { configureAndroidBackup: true }], ['react-native-android-widget', widgets]],
} satisfies ExpoConfig;
