import { describe, expect, test } from 'bun:test';
import {
  ACTIVE_CACHE_TTL_MS,
  ACTIVE_CAP_MS,
  IDLE_CACHE_TTL_MS,
  delayedMessage,
} from '../src/widgets/refresh-policy';

describe('delayedMessage active-item TTL', () => {
  test('uses ACTIVE_CACHE_TTL_MS when items include an active item within the cap', () => {
    const now = 10_000_000;
    const active = [{ state: 'BUILDING', createdAt: now - 60_000 }];
    const githubActive = [{ state: 'in_progress', createdAt: now - 60_000 }];

    expect(delayedMessage({ existingMessage: null, cooldownUntil: 0, updatedAt: now - ACTIVE_CACHE_TTL_MS, items: active, now })).toBe('Stale data. Refresh delayed.');
    expect(delayedMessage({ existingMessage: null, cooldownUntil: 0, updatedAt: now - ACTIVE_CACHE_TTL_MS, items: githubActive, now })).toBe('Stale data. Refresh delayed.');
    expect(delayedMessage({ existingMessage: null, cooldownUntil: 0, updatedAt: now - (ACTIVE_CACHE_TTL_MS - 1), items: active, now })).toBeNull();
  });

  test('falls back to IDLE_CACHE_TTL_MS when items are idle, expired past ACTIVE_CAP_MS, or omitted', () => {
    const now = 10_000_000;
    const idle = [{ state: 'READY', createdAt: now - 60_000 }];
    const expired = [{ state: 'BUILDING', createdAt: now - ACTIVE_CAP_MS }];

    expect(delayedMessage({ existingMessage: null, cooldownUntil: 0, updatedAt: now - ACTIVE_CACHE_TTL_MS, items: idle, now })).toBeNull();
    expect(delayedMessage({ existingMessage: null, cooldownUntil: 0, updatedAt: now - IDLE_CACHE_TTL_MS, items: idle, now })).toBe('Stale data. Refresh delayed.');
    expect(delayedMessage({ existingMessage: null, cooldownUntil: 0, updatedAt: now - ACTIVE_CACHE_TTL_MS, items: expired, now })).toBeNull();
    expect(delayedMessage({ existingMessage: null, cooldownUntil: 0, updatedAt: now - IDLE_CACHE_TTL_MS, now })).toBe('Stale data. Refresh delayed.');
    expect(delayedMessage({ existingMessage: null, cooldownUntil: 0, updatedAt: now - ACTIVE_CACHE_TTL_MS, now })).toBeNull();
  });

  test('preserves existingMessage and rate-limit priority over stale message', () => {
    const now = 10_000_000;
    const active = [{ state: 'QUEUED', createdAt: now - 60_000 }];

    expect(delayedMessage({ existingMessage: 'Custom', cooldownUntil: now + 5000, updatedAt: now - ACTIVE_CACHE_TTL_MS, items: active, now })).toBe('Custom');
    expect(delayedMessage({ existingMessage: null, cooldownUntil: now + 5000, updatedAt: now - ACTIVE_CACHE_TTL_MS, items: active, now })).toBe('Rate limited. Retry later.');
  });
});
