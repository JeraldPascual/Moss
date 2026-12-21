import { widgetBridge } from '../instances/native';
import * as SecureStore from 'expo-secure-store';
import { credentialSchema, type Vault } from './connection';

const key = 'moss.vercel.connection';
export const secureVault: Vault = {
  async read() {
    const value = await SecureStore.getItemAsync(key);
    if (value === null) return null;
    const input: unknown = JSON.parse(value);
    return credentialSchema.parse(input);
  },
  async write(value) { await SecureStore.setItemAsync(key, JSON.stringify(value)); },
  async clear() {
    const raw = await SecureStore.getItemAsync(key);
    if (raw) {
      let input: unknown;
      try { input = JSON.parse(raw); } catch { input = null; }
      const parsed = credentialSchema.safeParse(input);
      if (parsed.success) await widgetBridge.revoke(parsed.data.id);
      else for (const cacheKey of await widgetBridge.keys('cache:')) await widgetBridge.remove(cacheKey);
    }
    await SecureStore.deleteItemAsync(key);
  },
};
