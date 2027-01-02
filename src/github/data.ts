import { z } from 'zod';
import { createGitHubApi, GitHubError, githubUrl, type GitHubApi } from './api';
import type { Credential } from '../vercel/connection';
import type { LocalStore } from '../instances/repository';
import type { NormalizedItem } from '../providers/types';
import { delayedMessage, MANUAL_COOLDOWN_MS, shouldSkipFetch } from '../widgets/refresh-policy';

export type GitHubScope = {
  connectionId: string;
  repoFullName: string;
  workflowId: string | null;
  branch: string | null;
};

const savedItemSchema = z.object({
  id: z.string(),
  scopeId: z.string(),
  scopeName: z.string(),
  state: z.string(),
  createdAt: z.number().nonnegative(),
  description: z.string(),
  subtitle: z.string(),
  dashboardUrl: z.string().nullable().transform(githubUrl),
});

const cacheSchema = z.object({
  items: z.array(savedItemSchema),
  updatedAt: z.number().nullable(),
  nextAttemptAt: z.number(),
  failures: z.number().int().nonnegative(),
  message: z.string().nullable(),
  disconnected: z.boolean(),
});

export type GitHubCache = z.infer<typeof cacheSchema>;
export type GitHubWidgetData = Pick<GitHubCache, 'items' | 'updatedAt' | 'message' | 'disconnected'>;
export type GitHubCacheStore = LocalStore & {
  writeIfActive(key: string, value: string, connectionId: string): Promise<boolean>;
};

export const githubCacheKey = (scope: GitHubScope) =>
  `gh-cache:${scope.connectionId}:${JSON.stringify([scope.repoFullName, scope.workflowId, scope.branch])}`;

function readCache(raw: string | null): GitHubCache | null {
  if (raw === null) return null;
  try {
    const parsed = cacheSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

const empty = (): GitHubCache => ({
  items: [],
  updatedAt: null,
  nextAttemptAt: 0,
  failures: 0,
  message: null,
  disconnected: false,
});

const disconnected = (): GitHubCache => ({
  ...empty(),
  message: 'Connect GitHub again',
  disconnected: true,
});

export function createGitHubWidgetData({
  store,
  credentials,
  api = createGitHubApi(),
  now = Date.now,
}: {
  store: GitHubCacheStore;
  credentials: () => Promise<Credential | null>;
  api?: GitHubApi;
  now?: () => number;
}) {
  const inFlight = new Map<string, Promise<GitHubCache>>();

  async function authorized(scope: GitHubScope) {
    const value = await credentials();
    return value?.id === scope.connectionId && await store.get(`revoked:${scope.connectionId}`) === null
      ? value
      : null;
  }

  async function load(scope: GitHubScope, manual: boolean, maxAgeMs?: number): Promise<GitHubCache> {
    const credential = await authorized(scope);
    if (!credential) return disconnected();
    const key = githubCacheKey(scope);
    const raw = await store.get(key);
    const previous = readCache(raw) ?? empty();
    const cooldownRaw = await store.get(`gh-cooldown:${scope.connectionId}`);
    const cooldown = Number(cooldownRaw ?? 0);
    if (shouldSkipFetch({ updatedAt: previous.updatedAt, nextAttemptAt: previous.nextAttemptAt, cooldownUntil: cooldown, items: previous.items, manual, now: now(), maxAgeMs })) {
      return {
        ...previous,
        message: delayedMessage({ existingMessage: previous.message, cooldownUntil: cooldown, updatedAt: previous.updatedAt, items: previous.items, now: now() }),
      };
    }

    let result: GitHubCache;
    try {
      const page = await api.runs({
        token: credential.token,
        repoFullName: scope.repoFullName,
        workflowId: scope.workflowId,
        branch: scope.branch,
        signal: new AbortController().signal,
      });
      result = {
        items: page.items,
        updatedAt: now(),
        nextAttemptAt: now() + MANUAL_COOLDOWN_MS,
        failures: 0,
        message: null,
        disconnected: false,
      };
    } catch (error) {
      const failure = error instanceof GitHubError ? error : new GitHubError('network');
      const failures = Math.min(previous.failures + 1, 10);
      const delay = failure.retryAfterMs ?? Math.min(30 * 60_000, 60_000 * 2 ** (failures - 1));
      const restricted = failure.kind === 'authentication' || failure.kind === 'permission';
      result = {
        ...previous,
        items: restricted ? [] : previous.items,
        updatedAt: restricted ? null : previous.updatedAt,
        nextAttemptAt: now() + delay,
        failures,
        disconnected: failure.kind === 'authentication',
        message: previous.updatedAt && !restricted ? `Stale data. ${failure.message}` : failure.message,
      };
      if (failure.kind === 'rate-limit') {
        await store.writeIfActive(`gh-cooldown:${scope.connectionId}`, String(now() + delay), scope.connectionId);
      }
    }

    if (!await authorized(scope)) return disconnected();
    if (!await store.writeIfActive(key, JSON.stringify(result), scope.connectionId)) return disconnected();
    return result;
  }

  return {
    async get(scope: GitHubScope, manual = false, maxAgeMs?: number): Promise<GitHubWidgetData> {
      const key = githubCacheKey(scope);
      let pending = inFlight.get(key);
      if (!pending) {
        pending = load(scope, manual, maxAgeMs);
        inFlight.set(key, pending);
      }
      try {
        const result = await pending;
        return await authorized(scope) ? result : disconnected();
      } finally {
        if (inFlight.get(key) === pending) inFlight.delete(key);
      }
    },
  };
}

export type { NormalizedItem };
