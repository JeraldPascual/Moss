import { z } from 'zod';
import { createVercelApi, dashboardUrl, VercelError, type Deployment, type VercelApi } from '../vercel/api';
import type { Credential } from '../vercel/connection';
import type { LocalStore, WidgetSettings } from '../instances/repository';

const savedDeployment = z.object({ id: z.string(), projectId: z.string(), projectName: z.string(), state: z.string(), createdAt: z.number().nonnegative(), environment: z.literal('production'), description: z.string(), dashboardUrl: z.string().nullable().transform(dashboardUrl) });
const cacheSchema = z.object({ items: z.array(savedDeployment), updatedAt: z.number().nullable(), nextAttemptAt: z.number(), failures: z.number().int().nonnegative(), message: z.string().nullable(), disconnected: z.boolean() });
export type Cache = z.infer<typeof cacheSchema>;
export type WidgetData = Pick<Cache, 'items' | 'updatedAt' | 'message' | 'disconnected'>;
export type CacheStore = LocalStore & { writeIfActive(key: string, value: string, connectionId: string): Promise<boolean> };
export const cacheKey = (settings: WidgetSettings) => `cache:${settings.connectionId}:${JSON.stringify([settings.teamId, settings.environment, settings.projectId])}`;
function readCache(raw: string | null): Cache | null {
  if (raw === null) return null;
  try { const parsed = cacheSchema.safeParse(JSON.parse(raw)); return parsed.success ? parsed.data : null; } catch { return null; }
}
const empty = (): Cache => ({ items: [], updatedAt: null, nextAttemptAt: 0, failures: 0, message: null, disconnected: false });
const disconnected = (): Cache => ({ ...empty(), message: 'Connect this widget again', disconnected: true });
export function createWidgetData({ store, credentials, api = createVercelApi(), now = Date.now }: { store: CacheStore; credentials: () => Promise<Credential | null>; api?: VercelApi; now?: () => number }) {
  const inFlight = new Map<string, Promise<Cache>>();
  async function authorized(settings: WidgetSettings) {
    const value = await credentials();
    return value?.id === settings.connectionId && await store.get(`revoked:${settings.connectionId}`) === null ? value : null;
  }
  async function load(settings: WidgetSettings, manual: boolean): Promise<Cache> {
    const credential = await authorized(settings);
    if (!credential) return disconnected();
    const key = cacheKey(settings);
    const raw = await store.get(key);
    const previous = readCache(raw) ?? empty();
    const cooldownRaw = await store.get(`cooldown:${settings.connectionId}`);
    const cooldown = Number(cooldownRaw ?? 0);
    const age = previous.updatedAt === null ? Infinity : now() - previous.updatedAt;
    if (previous.nextAttemptAt > now() || cooldown > now() || (!manual && age < 30 * 60 * 1000)) {
      return { ...previous, message: previous.message ?? (cooldown > now() ? 'Rate limited. Retry later.' : age >= 30 * 60 * 1000 ? 'Stale data. Refresh delayed.' : null) };
    }
    let result: Cache;
    try {
      const page = await api.deployments({ token: credential.token, teamId: settings.teamId, projectId: settings.projectId, cursor: null, signal: new AbortController().signal });
      result = { items: page.items, updatedAt: now(), nextAttemptAt: now() + 60_000, failures: 0, message: null, disconnected: false };
    } catch (error) {
      const failure = error instanceof VercelError ? error : new VercelError('network');
      const failures = Math.min(previous.failures + 1, 10);
      const delay = failure.retryAfterMs ?? Math.min(30 * 60_000, 60_000 * 2 ** (failures - 1));
      const restricted = failure.kind === 'authentication' || failure.kind === 'permission';
      result = { ...previous, items: restricted ? [] : previous.items, updatedAt: restricted ? null : previous.updatedAt, nextAttemptAt: now() + delay, failures, disconnected: failure.kind === 'authentication', message: previous.updatedAt && !restricted ? `Stale data. ${failure.message}` : failure.message };
      if (failure.kind === 'rate-limit') await store.writeIfActive(`cooldown:${settings.connectionId}`, String(now() + delay), settings.connectionId);
    }
    if (!await authorized(settings)) return disconnected();
    if (!await store.writeIfActive(key, JSON.stringify(result), settings.connectionId)) return disconnected();
    return result;
  }
  return {
    async get(settings: WidgetSettings, manual = false): Promise<WidgetData> {
      const key = cacheKey(settings);
      let pending = inFlight.get(key);
      if (!pending) { pending = load(settings, manual); inFlight.set(key, pending); }
      try { const result = await pending; return await authorized(settings) ? result : disconnected(); } finally { if (inFlight.get(key) === pending) inFlight.delete(key); }
    },
  };
}
export type { Deployment };
