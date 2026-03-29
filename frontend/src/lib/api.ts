import { useAuthStore } from "@/store/authStore";
import { queueMutation, cacheGet, cacheSet } from "@/lib/offlineCache";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";

// Global sync event - fires after any data change
export const triggerSync = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("neuro-sync"));
  }
};

// Notify the offline sync system that a mutation was queued
const notifyMutationQueued = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("ng-mutation-queued"));
  }
};

export async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  const token = useAuthStore.getState().token;

  if (!token) {
    throw new Error("Not authenticated");
  }

  const headers = {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`,
    ...options.headers,
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 180000);

  const method = (options.method || "GET").toUpperCase();
  const isMutation = method === "POST" || method === "PUT" || method === "DELETE";

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers,
      signal: options.signal || controller.signal,
    });

    clearTimeout(timeoutId);

    // Auto trigger sync after any POST/PUT action
    if (isMutation) {
      setTimeout(() => triggerSync(), 500);
    }

    if (response.status === 401 || response.status === 403) {
      useAuthStore.getState().logout();
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
      throw new Error("Authentication expired.");
    }

    // Auto-cache successful GET responses for offline use
    if (!isMutation && response.ok) {
      try {
        const cloned = response.clone();
        const data = await cloned.json();
        const cacheKey = endpoint.replace(/\//g, "_").replace(/^_/, "");
        cacheSet(cacheKey, data);
      } catch (_) { /* non-JSON response, skip */ }
    }

    return response;
  } catch (e: any) {
    clearTimeout(timeoutId);

    // ─── Offline Resilience ───
    // If this is a network error on a mutation (POST/PUT), queue it for later
    const isNetworkError =
      e?.name === "TypeError" || // fetch network error
      e?.name === "AbortError" || // timeout
      (e?.message && e.message.includes("Failed to fetch"));

    if (isNetworkError && isMutation) {
      const body = typeof options.body === "string" ? options.body : null;
      queueMutation(endpoint, method, body);
      notifyMutationQueued();

      // Return a synthetic success response so the UI doesn't break
      return new Response(JSON.stringify({ _offlineQueued: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    // For GET requests that fail, try returning cached data
    if (!isMutation && isNetworkError) {
      const cacheKey = endpoint.replace(/\//g, "_").replace(/^_/, "");
      const cached = cacheGet(cacheKey, 1000 * 60 * 60 * 24); // 24 hours for offline
      if (cached) {
        return new Response(JSON.stringify(cached), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
    }

    throw e;
  }
}
