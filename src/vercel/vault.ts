import { credentialSchema, type Vault } from './connection';
export type SecretStore = { getItemAsync(key: string): Promise<string | null>; setItemAsync(key: string, value: string): Promise<void>; deleteItemAsync(key: string): Promise<void> };
export type Revocations = { get(key: string): Promise<string | null>; keys(prefix: string): Promise<string[]>; remove(key: string): Promise<void>; revoke(connectionId: string): Promise<void> };
const key = 'moss.vercel.connection';
export function createSecureVault(secrets: SecretStore, revocations: Revocations) {
  let writes: Promise<void> = Promise.resolve();
  const listeners = new Set<(id: string | null) => void>();
  function serialize(work: () => Promise<void>) {
    const operation = writes.then(work);
    writes = operation.catch(() => {});
    return operation;
  }
  const vault: Vault = {
    async read() {
      await writes;
      const raw = await secrets.getItemAsync(key);
      if (raw === null) return null;
      const parsed = credentialSchema.parse(JSON.parse(raw));
      return await revocations.get(`revoked:${parsed.id}`) === null ? parsed : null;
    },
    write(value) {
      return serialize(async () => {
        if (await revocations.get(`revoked:${value.id}`) !== null) throw new Error('Connection removed');
        await secrets.setItemAsync(key, JSON.stringify(value));
        listeners.forEach(listener => listener(value.id));
      });
    },
    clear() {
      return serialize(async () => {
        const raw = await secrets.getItemAsync(key);
        if (raw) {
          let input: unknown;
          try { input = JSON.parse(raw); } catch { input = null; }
          const parsed = credentialSchema.safeParse(input);
          if (parsed.success) await revocations.revoke(parsed.data.id);
          else for (const cacheKey of await revocations.keys('cache:')) await revocations.remove(cacheKey);
        }
        await secrets.deleteItemAsync(key);
        listeners.forEach(listener => listener(null));
      });
    },
  };
  return { vault, subscribe(listener: (id: string | null) => void) { listeners.add(listener); return () => { listeners.delete(listener); }; } };
}
