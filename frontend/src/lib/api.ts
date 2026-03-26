import { useAuthStore } from "@/store/authStore";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";

// Global sync event - fires after any data change
export const triggerSync = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("neuro-sync"));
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

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers,
      signal: options.signal || controller.signal,
    });

    clearTimeout(timeoutId);

    // Auto trigger sync after any POST/PUT action
    if (options.method === "POST" || options.method === "PUT") {
      setTimeout(() => triggerSync(), 500);
    }

    if (response.status === 401 || response.status === 403) {
      useAuthStore.getState().logout();
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
      throw new Error("Authentication expired.");
    }

    return response;
  } catch (e) {
    clearTimeout(timeoutId);
    throw e;
  }
}
