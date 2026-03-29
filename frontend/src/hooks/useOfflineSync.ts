"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import {
  getPendingMutations,
  clearPendingMutation,
  markMutationRetried,
  getSyncStatus,
  type QueuedMutation,
} from "@/lib/offlineCache";
import { useAuthStore } from "@/store/authStore";

const MAX_RETRIES = 5;

/**
 * Enterprise offline sync hook.
 * Monitors network connectivity, replays queued mutations on reconnect,
 * and exposes sync status to the UI.
 */
export function useOfflineSync() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [pendingCount, setPendingCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncResult, setLastSyncResult] = useState<{
    success: number;
    failed: number;
  } | null>(null);
  const syncingRef = useRef(false);

  // Update pending count periodically
  const refreshPendingCount = useCallback(() => {
    const status = getSyncStatus();
    setPendingCount(status.pendingCount);
  }, []);

  // Replay all pending mutations
  const syncNow = useCallback(async () => {
    if (syncingRef.current) return;
    syncingRef.current = true;
    setIsSyncing(true);

    const token = useAuthStore.getState().token;
    if (!token) {
      setIsSyncing(false);
      syncingRef.current = false;
      return;
    }

    const BASE_URL =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";
    const mutations = getPendingMutations();

    if (mutations.length === 0) {
      setIsSyncing(false);
      syncingRef.current = false;
      return;
    }

    let success = 0;
    let failed = 0;

    for (const mutation of mutations) {
      if (mutation.retries >= MAX_RETRIES) {
        // Too many retries — discard
        clearPendingMutation(mutation.id);
        failed++;
        continue;
      }

      try {
        const response = await fetch(`${BASE_URL}${mutation.endpoint}`, {
          method: mutation.method,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: mutation.body,
        });

        if (response.ok || response.status === 409) {
          // Success or conflict (already exists) — safe to remove
          clearPendingMutation(mutation.id);
          success++;
        } else if (response.status === 401 || response.status === 403) {
          // Auth expired — stop syncing
          clearPendingMutation(mutation.id);
          failed++;
          break;
        } else {
          // Server error — retry later
          markMutationRetried(mutation.id);
          failed++;
        }
      } catch (e) {
        // Still offline — stop trying
        markMutationRetried(mutation.id);
        failed++;
        break;
      }
    }

    setLastSyncResult({ success, failed });
    refreshPendingCount();
    setIsSyncing(false);
    syncingRef.current = false;

    // Auto-clear result after 5 seconds
    setTimeout(() => setLastSyncResult(null), 5000);
  }, [refreshPendingCount]);

  // Listen for online/offline events
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      // Auto-sync when coming back online
      setTimeout(() => syncNow(), 1000);
    };
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Listen for mutations being queued
    const handleMutationQueued = () => refreshPendingCount();
    window.addEventListener("ng-mutation-queued", handleMutationQueued);

    // Initial check
    refreshPendingCount();

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("ng-mutation-queued", handleMutationQueued);
    };
  }, [syncNow, refreshPendingCount]);

  return {
    isOnline,
    pendingCount,
    isSyncing,
    lastSyncResult,
    syncNow,
  };
}
