import { registerRootComponent } from 'expo';
import { registerWidgetTaskHandler, registerWidgetConfigurationScreen } from 'react-native-android-widget';

import App from './App';
import { ConfigurationScreen } from './src/screens/ConfigurationScreen';
import { widgetTaskHandler } from './src/widgets/task-handler';

registerRootComponent(App);
registerWidgetTaskHandler(widgetTaskHandler);

registerWidgetConfigurationScreen(ConfigurationScreen);
