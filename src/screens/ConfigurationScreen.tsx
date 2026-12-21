import type { WidgetConfigurationScreenProps } from 'react-native-android-widget';
import { AppFrame } from '../../App';
import { MossApp } from './MossApp';
export function ConfigurationScreen(props: WidgetConfigurationScreenProps) {
  return <AppFrame><MossApp configuration={props} /></AppFrame>;
}
