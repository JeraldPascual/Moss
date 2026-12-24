import * as SecureStore from 'expo-secure-store';
import { widgetBridge } from '../instances/native';
import { createSecureVault } from '../vercel/vault';

const githubKey = 'moss.github.connection';

const githubSecrets = {
  getItemAsync: () => SecureStore.getItemAsync(githubKey),
  setItemAsync: (_key: string, value: string) =>
    SecureStore.setItemAsync(githubKey, value, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY }),
  deleteItemAsync: () => SecureStore.deleteItemAsync(githubKey),
};

const { vault, subscribe } = createSecureVault(githubSecrets, widgetBridge);
export const githubVault = vault;
export const onGitHubCredentialsChanged = subscribe;
