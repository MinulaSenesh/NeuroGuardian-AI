/**
 * Enterprise Offline Cache — gracefully caches API responses
 * in localStorage so the app can still display data when the user
 * loses internet connectivity (subway, airplane, dead zone).
 *
 * Also provides an offline MUTATION QUEUE for POST/PUT requests
 * that failed due to network errors. These are replayed automatically
 * when connectivity returns.
 */

const CACHE_PREFIX = "ng_cache_";
const MUTATION_QUEUE_KEY = "ng_offline_mutations";

/* ─── Read Cache (existing) ─── */

export function cacheSet(key: string, data: any): void {
  try {
    const entry = {
      data,
      timestamp: Date.now(),
    };
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(entry));
  } catch (e) {
    // localStorage full or unavailable — silently ignore
  }
}

export function cacheGet<T = any>(key: string, maxAgeMs: number = 1000 * 60 * 60 * 24): T | null {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const entry = JSON.parse(raw);
    // Expired?
    if (Date.now() - entry.timestamp > maxAgeMs) {
      localStorage.removeItem(CACHE_PREFIX + key);
      return null;
    }
    return entry.data as T;
  } catch (e) {
    return null;
  }
}

export function cacheClear(key?: string): void {
  if (key) {
    localStorage.removeItem(CACHE_PREFIX + key);
  } else {
    // Clear all NeuroGuardian cache entries
    const keys = Object.keys(localStorage).filter(k => k.startsWith(CACHE_PREFIX));
    keys.forEach(k => localStorage.removeItem(k));
  }
}

/* ─── Offline Mutation Queue ─── */

export interface QueuedMutation {
  id: string;
  endpoint: string;
  method: string;
  body: string | null;
  timestamp: number;
  retries: number;
}

/**
 * Queue a failed POST/PUT mutation for later replay.
 * Called automatically by fetchWithAuth when a network error occurs.
 */
export function queueMutation(endpoint: string, method: string, body: string | null): void {
  try {
    const queue = getPendingMutations();
    const mutation: QueuedMutation = {
      id: `mut_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      endpoint,
      method,
      body,
      timestamp: Date.now(),
      retries: 0,
    };
    queue.push(mutation);
    localStorage.setItem(MUTATION_QUEUE_KEY, JSON.stringify(queue));
  } catch (e) {
    // Storage unavailable
  }
}

/**
 * Get all pending offline mutations.
 */
export function getPendingMutations(): QueuedMutation[] {
  try {
    const raw = localStorage.getItem(MUTATION_QUEUE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as QueuedMutation[];
  } catch (e) {
    return [];
  }
}

/**
 * Remove a successfully replayed mutation from the queue.
 */
export function clearPendingMutation(id: string): void {
  try {
    const queue = getPendingMutations().filter(m => m.id !== id);
    localStorage.setItem(MUTATION_QUEUE_KEY, JSON.stringify(queue));
  } catch (e) {
    // Storage unavailable
  }
}

/**
 * Mark a mutation as retried (increment retry count).
 */
export function markMutationRetried(id: string): void {
  try {
    const queue = getPendingMutations().map(m =>
      m.id === id ? { ...m, retries: m.retries + 1 } : m
    );
    localStorage.setItem(MUTATION_QUEUE_KEY, JSON.stringify(queue));
  } catch (e) {
    // Storage unavailable
  }
}

/**
 * Clear all pending mutations (e.g., after logout).
 */
export function clearAllMutations(): void {
  try {
    localStorage.removeItem(MUTATION_QUEUE_KEY);
  } catch (e) {
    // Storage unavailable
  }
}

/**
 * Get sync status summary.
 */
export function getSyncStatus(): { pendingCount: number; oldestTimestamp: number | null } {
  const mutations = getPendingMutations();
  return {
    pendingCount: mutations.length,
    oldestTimestamp: mutations.length > 0 ? mutations[0].timestamp : null,
  };
}
