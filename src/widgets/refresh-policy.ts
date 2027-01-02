export const IDLE_BACKGROUND_INTERVAL_MS = 15 * 60 * 1000;
export const IDLE_CACHE_TTL_MS = 12 * 60 * 1000;
export const ACTIVE_BACKGROUND_DELAY_MS = 2 * 60 * 1000;
export const ACTIVE_CACHE_TTL_MS = 90 * 1000;
export const ACTIVE_CAP_MS = 30 * 60 * 1000;
export const MANUAL_COOLDOWN_MS = 60 * 1000;
export const FOREGROUND_RESUME_TTL_MS = 60 * 1000;
export const FOREGROUND_ACTIVE_INTERVAL_MS = 60 * 1000;
export const FOREGROUND_IDLE_INTERVAL_MS = 5 * 60 * 1000;

const ACTIVE_STATES = new Set([
  'BUILDING',
  'QUEUED',
  'INITIALIZING',
  'IN_PROGRESS',
  'WAITING',
  'REQUESTED',
  'PENDING',
]);

export type RefreshItem = {
  state: string;
  createdAt: number;
};

export function isActiveState(state: string): boolean {
  return ACTIVE_STATES.has(state.toUpperCase());
}

export function hasActiveItem(items: readonly RefreshItem[], now: number): boolean {
  return items.some(item => isActiveState(item.state) && now - item.createdAt < ACTIVE_CAP_MS);
}

export function cacheTtlMs(items: readonly RefreshItem[], now: number): number {
  return hasActiveItem(items, now) ? ACTIVE_CACHE_TTL_MS : IDLE_CACHE_TTL_MS;
}

export function shouldSkipFetch({
  updatedAt,
  nextAttemptAt,
  cooldownUntil,
  items,
  manual,
  now,
  maxAgeMs,
}: {
  updatedAt: number | null;
  nextAttemptAt: number;
  cooldownUntil: number;
  items: readonly RefreshItem[];
  manual: boolean;
  now: number;
  maxAgeMs?: number;
}): boolean {
  if (nextAttemptAt > now || cooldownUntil > now) return true;
  if (manual) return false;
  const age = updatedAt === null ? Infinity : now - updatedAt;
  const ttl = maxAgeMs ?? cacheTtlMs(items, now);
  return age < ttl;
}

export function delayedMessage({
  existingMessage,
  cooldownUntil,
  updatedAt,
  items,
  now,
}: {
  existingMessage: string | null;
  cooldownUntil: number;
  updatedAt: number | null;
  items?: readonly RefreshItem[];
  now: number;
}): string | null {
  if (existingMessage) return existingMessage;
  if (cooldownUntil > now) return 'Rate limited. Retry later.';
  const age = updatedAt === null ? Infinity : now - updatedAt;
  const ttl = items ? cacheTtlMs(items, now) : IDLE_CACHE_TTL_MS;
  if (age >= ttl) return 'Stale data. Refresh delayed.';
  return null;
}

export function nextActiveDelayMs(items: readonly RefreshItem[], now: number): number {
  return hasActiveItem(items, now) ? ACTIVE_BACKGROUND_DELAY_MS : 0;
}
