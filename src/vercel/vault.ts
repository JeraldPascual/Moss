import { credentialSchema, type Vault } from './connection';
export type SecretStore = { getItemAsync(key: string): Promise<string | null>; setItemAsync(key: string, value: string): Promise<void>; deleteItemAsync(key: string): Promise<void> };
export type Revocations = { get(key: string): Promise<string | null>; keys(prefix: string): Promise<string[]>; remove(key: string): Promise<void>; revoke(connectionId: string): Promise<void> };
const storageScopes = {
  vercel: { key: 'moss.vercel.connection', cache: 'cache:', cooldown: 'cooldown:' },
  github: { key: 'moss.github.connection', cache: 'gh-cache:', cooldown: 'gh-cooldown:' },
};
export function createSecureVault(secrets: SecretStore, revocations: Revocations, service: keyof typeof storageScopes = 'vercel') {
  const { key, cache, cooldown } = storageScopes[service];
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
          if (parsed.success) {
            await revocations.revoke(parsed.data.id);
            for (const cacheKey of await revocations.keys(`${cache}${parsed.data.id}:`)) await revocations.remove(cacheKey);
            await revocations.remove(`${cooldown}${parsed.data.id}`);
          } else {
            for (const prefix of [cache, cooldown]) for (const cacheKey of await revocations.keys(prefix)) await revocations.remove(cacheKey);
          }
        }
        if (service === 'github') await revocations.remove('gh-pending');
        await secrets.deleteItemAsync(key);
        listeners.forEach(listener => listener(null));
      });
    },
  };
  return { vault, subscribe(listener: (id: string | null) => void) { listeners.add(listener); return () => { listeners.delete(listener); }; } };
}
