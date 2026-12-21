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
  async clear() { await SecureStore.deleteItemAsync(key); },
};
