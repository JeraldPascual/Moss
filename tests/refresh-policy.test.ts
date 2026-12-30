import { describe, expect, test } from 'bun:test';
import {
  ACTIVE_BACKGROUND_DELAY_MS,
  ACTIVE_CACHE_TTL_MS,
  ACTIVE_CAP_MS,
  FOREGROUND_RESUME_TTL_MS,
  IDLE_CACHE_TTL_MS,
  cacheTtlMs,
  delayedMessage,
  hasActiveItem,
  isActiveState,
  nextActiveDelayMs,
  shouldSkipFetch,
} from '../src/widgets/refresh-policy';

describe('refresh policy', () => {
  test('classifies Vercel and GitHub active states separately from terminal states', () => {
    for (const state of ['BUILDING', 'QUEUED', 'INITIALIZING', 'queued', 'in_progress', 'waiting', 'requested', 'pending']) {
      expect(isActiveState(state)).toBe(true);
    }
    for (const state of ['READY', 'ERROR', 'CANCELED', 'BLOCKED', 'success', 'failure', 'cancelled', 'skipped']) {
      expect(isActiveState(state)).toBe(false);
    }
  });

  test('detects active items within the 30-minute cap and drops back to idle afterward', () => {
    const start = 1_000_000;
    const active = [{ state: 'BUILDING', createdAt: start }];
    expect(hasActiveItem(active, start + 5 * 60_000)).toBe(true);
    expect(cacheTtlMs(active, start + 5 * 60_000)).toBe(ACTIVE_CACHE_TTL_MS);
    expect(nextActiveDelayMs(active, start + 5 * 60_000)).toBe(ACTIVE_BACKGROUND_DELAY_MS);

    expect(hasActiveItem(active, start + ACTIVE_CAP_MS)).toBe(false);
    expect(cacheTtlMs(active, start + ACTIVE_CAP_MS)).toBe(IDLE_CACHE_TTL_MS);
    expect(nextActiveDelayMs(active, start + ACTIVE_CAP_MS)).toBe(0);
  });

  test('shouldSkipFetch honors backoff, cooldown, dual-speed TTL, maxAgeMs, and manual override', () => {
    const now = 10_000_000;
    const idleItems = [{ state: 'READY', createdAt: now - 60_000 }];
    const activeItems = [{ state: 'in_progress', createdAt: now - 60_000 }];

    // Idle: skips at 11m, fetches at 12m
    expect(shouldSkipFetch({ updatedAt: now - (IDLE_CACHE_TTL_MS - 1), nextAttemptAt: 0, cooldownUntil: 0, items: idleItems, manual: false, now })).toBe(true);
    expect(shouldSkipFetch({ updatedAt: now - IDLE_CACHE_TTL_MS, nextAttemptAt: 0, cooldownUntil: 0, items: idleItems, manual: false, now })).toBe(false);

    // Active: skips at 89s, fetches at 90s
    expect(shouldSkipFetch({ updatedAt: now - (ACTIVE_CACHE_TTL_MS - 1), nextAttemptAt: 0, cooldownUntil: 0, items: activeItems, manual: false, now })).toBe(true);
    expect(shouldSkipFetch({ updatedAt: now - ACTIVE_CACHE_TTL_MS, nextAttemptAt: 0, cooldownUntil: 0, items: activeItems, manual: false, now })).toBe(false);

    // Foreground resume maxAgeMs overrides idle TTL
    expect(shouldSkipFetch({ updatedAt: now - FOREGROUND_RESUME_TTL_MS, nextAttemptAt: 0, cooldownUntil: 0, items: idleItems, manual: false, now, maxAgeMs: FOREGROUND_RESUME_TTL_MS })).toBe(false);
    expect(shouldSkipFetch({ updatedAt: now - (FOREGROUND_RESUME_TTL_MS - 1), nextAttemptAt: 0, cooldownUntil: 0, items: idleItems, manual: false, now, maxAgeMs: FOREGROUND_RESUME_TTL_MS })).toBe(true);

    // Backoff and cooldown always block even manual refreshes
    expect(shouldSkipFetch({ updatedAt: now - IDLE_CACHE_TTL_MS, nextAttemptAt: now + 1, cooldownUntil: 0, items: idleItems, manual: true, now })).toBe(true);
    expect(shouldSkipFetch({ updatedAt: now - IDLE_CACHE_TTL_MS, nextAttemptAt: 0, cooldownUntil: now + 1, items: idleItems, manual: true, now })).toBe(true);
  });

  test('delayedMessage reports rate limits and stale delays after idle TTL', () => {
    const now = 10_000_000;
    expect(delayedMessage({ existingMessage: 'Custom', cooldownUntil: now + 5000, updatedAt: now - IDLE_CACHE_TTL_MS, now })).toBe('Custom');
    expect(delayedMessage({ existingMessage: null, cooldownUntil: now + 5000, updatedAt: now - 1000, now })).toBe('Rate limited. Retry later.');
    expect(delayedMessage({ existingMessage: null, cooldownUntil: 0, updatedAt: now - IDLE_CACHE_TTL_MS, now })).toBe('Stale data. Refresh delayed.');
    expect(delayedMessage({ existingMessage: null, cooldownUntil: 0, updatedAt: now - 1000, now })).toBeNull();
  });
});
