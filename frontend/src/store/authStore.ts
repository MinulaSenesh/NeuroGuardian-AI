"use client";

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: number;
  email: string;
  name?: string;
  roles?: string[];
}

interface AuthState {
  token: string | null;
  user: User | null;
  isLoading: boolean;
  error: string | null;
  setAuth: (token: string, user: User) => void;
  setToken: (token: string) => void;
  logout: () => void;
  login: (email: string, pass: string) => Promise<boolean>;
  register: (email: string, pass: string) => Promise<boolean>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isLoading: false,
      error: null,
      setAuth: (token, user) => set({ token, user, error: null }),
      setToken: (token) => set({ token, error: null }),
      logout: () => set({ token: null, user: null, error: null }),
      login: async (email, pass) => {
        set({ isLoading: true, error: null });
        try {
          const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";
          const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password: pass })
          });
          if (res.ok) {
            const data = await res.json();
            set({ token: data.token, user: data.user, isLoading: false });
            return true;
          }
          let errMessage = 'Authentication failed';
          try {
            const errData = await res.json();
            errMessage = errData.message || errData.error || errMessage;
            if (errMessage.includes('COULD NOT EXECUTE STATEMENT')) {
               errMessage = "System encountered a registration protocol error. Please try again.";
            }
          } catch (e) {
            const text = await res.text();
            errMessage = text || errMessage;
          }
          set({ error: errMessage, isLoading: false });
          return false;
        } catch (e) {
          set({ error: 'Network error', isLoading: false });
          return false;
        }
      },
      register: async (email, pass) => {
        set({ isLoading: true, error: null });
        try {
          const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";
          const res = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password: pass })
          });
          if (res.ok) {
            const data = await res.json();
            set({ token: data.token, user: data.user, isLoading: false });
            return true;
          }
          const err = await res.text();
          set({ error: err || 'Registration failed', isLoading: false });
          return false;
        } catch (e) {
          set({ error: 'Network error', isLoading: false });
          return false;
        }
      }
    }),
    {
      name: 'auth-storage',
    }
  )
);
