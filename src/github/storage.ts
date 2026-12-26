import * as SecureStore from 'expo-secure-store';
import { widgetBridge } from '../instances/native';
import { createSecureVault } from '../vercel/vault';

const githubSecrets = {
  getItemAsync: SecureStore.getItemAsync,
  setItemAsync: (key: string, value: string) =>
    SecureStore.setItemAsync(key, value, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY }),
  deleteItemAsync: SecureStore.deleteItemAsync,
};

const { vault, subscribe } = createSecureVault(githubSecrets, widgetBridge, 'github');
export const githubVault = vault;
export const onGitHubCredentialsChanged = subscribe;
