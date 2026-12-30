import { TurboModuleRegistry, type TurboModule } from 'react-native';
import { createInstances } from './repository';
export interface WidgetBridge extends TurboModule {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
  keys(prefix: string): Promise<string[]>;
  revoke(connectionId: string): Promise<void>;
  writeIfActive(key: string, value: string, connectionId: string): Promise<boolean>;
  pin(provider: string, settings: string): Promise<boolean>;
  scheduleRefresh?(hasWidgets: boolean, activeDelayMs: number): Promise<void>;
}
export const widgetBridge = TurboModuleRegistry.getEnforcing<WidgetBridge>('MossWidgets');

export const instances = createInstances(widgetBridge);
