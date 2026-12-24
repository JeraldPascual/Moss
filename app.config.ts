import type { ExpoConfig } from 'expo/config';
import type { WithAndroidWidgetsParams } from 'react-native-android-widget';

const vercelWidgetProviders = [
  { size: 'small', name: 'VercelSmall' },
  { size: 'medium', name: 'VercelMedium' },
  { size: 'large', name: 'VercelLarge' },
] as const;
const githubWidgetProviders = [
  { size: 'small', name: 'GitHubSmall' },
  { size: 'medium', name: 'GitHubMedium' },
  { size: 'large', name: 'GitHubLarge' },
] as const;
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
    ...vercelWidgetProviders.map(({ size, name }): WithAndroidWidgetsParams['widgets'][number] => ({
      name, label: `Vercel ${size}`,
      description: 'Production deployments from a selected Vercel scope.',
      minWidth: size === 'large' ? '220dp' : size === 'small' ? '160dp' : '250dp',
      minHeight: size === 'large' ? '220dp' : size === 'small' ? '160dp' : '110dp',
      targetCellWidth: size === 'small' ? 2 : 4, targetCellHeight: size === 'large' ? 4 : 2,
      resizeMode: 'horizontal|vertical', widgetFeatures: 'reconfigurable',
      updatePeriodMillis: 30 * 60 * 1000,
    })),
    ...githubWidgetProviders.map(({ size, name }): WithAndroidWidgetsParams['widgets'][number] => ({
      name, label: `GitHub ${size}`,
      description: 'Workflow runs from a selected GitHub repository.',
      minWidth: size === 'large' ? '220dp' : size === 'small' ? '160dp' : '250dp',
      minHeight: size === 'large' ? '220dp' : size === 'small' ? '160dp' : '110dp',
      targetCellWidth: size === 'small' ? 2 : 4, targetCellHeight: size === 'large' ? 4 : 2,
      resizeMode: 'horizontal|vertical', widgetFeatures: 'reconfigurable',
      updatePeriodMillis: 30 * 60 * 1000,
    })),
  ],
} satisfies WithAndroidWidgetsParams;

export default {
  name: 'Moss',
  slug: 'moss',
  version: '1.1.0',
  icon: './assets/branding/moss-icon.png',
  scheme: 'moss',
  platforms: ['android'],
  userInterfaceStyle: 'automatic',
  android: {
    package: 'me.jeraldpascual.moss',
    versionCode: 9,
    allowBackup: false,
    adaptiveIcon: {
      foregroundImage: './assets/branding/moss-foreground.png',
      backgroundColor: '#173E2C',
    },
  },
  plugins: ['./plugins/with-moss-widgets.cjs', 'expo-dev-client', 'expo-font', ['expo-secure-store', { configureAndroidBackup: true }], ['react-native-android-widget', widgets]],
} satisfies ExpoConfig;
