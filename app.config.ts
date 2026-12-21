import type { ExpoConfig } from 'expo/config';
import type { WithAndroidWidgetsParams } from 'react-native-android-widget';

const widgets = {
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
  ],
} satisfies WithAndroidWidgetsParams;

export default {
  name: 'Moss',
  slug: 'moss',
  version: '0.1.0',
  scheme: 'moss',
  platforms: ['android'],
  userInterfaceStyle: 'automatic',
  android: {
    package: 'me.jeraldpascual.moss',
    allowBackup: false,
  },
  plugins: ['expo-dev-client', ['react-native-android-widget', widgets]],
} satisfies ExpoConfig;
