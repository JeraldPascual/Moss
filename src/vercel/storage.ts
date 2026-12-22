import * as SecureStore from 'expo-secure-store';
import { widgetBridge } from '../instances/native';
import { createSecureVault } from './vault';
const connectionStorage = createSecureVault(SecureStore, widgetBridge);
export const secureVault = connectionStorage.vault;
export const onCredentialsChanged = connectionStorage.subscribe;
