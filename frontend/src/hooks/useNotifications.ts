"use client";
import { useEffect, useRef, useCallback, useState } from "react";
import { fetchWithAuth } from "@/lib/api";
import type { ToastNotification } from "@/components/notifications/NotificationToast";

const DAILY_MESSAGES = [
  { title: "Time for a Check-in", body: "How are you feeling right now? Take 30 seconds to log your mood." },
  { title: "Wellness Moment", body: "A quick mood log helps NeuroGuardian understand you better. Let's check in!" },
  { title: "Daily Reflection", body: "Pause for a moment — rate your mood and energy. Your future self will thank you." },
  { title: "Hey, how's today going?", body: "Drop a quick mood log so we can track your journey together." },
];

const NUDGE_MESSAGES = [
  { title: "Breathe", body: "Inhale 4 counts, hold 4, exhale 4. You've got this." },
  { title: "Stretch Break", body: "Roll your shoulders back and take a deep breath. Small resets matter." },
  { title: "Hydration Check", body: "Have you had water recently? Your brain needs it to stay sharp." },
  { title: "Posture Nudge", body: "Sit up straight, relax your jaw, drop your shoulders. Feel better?" },
  { title: "Mindful Moment", body: "Close your eyes for 10 seconds. Notice how you feel. That's all it takes." },
];

const BURNOUT_MESSAGES = [
  { title: "Burnout Risk Elevated", body: "Your recent patterns suggest high stress. Consider taking a break." },
  { title: "Stress Alert", body: "Your stress levels have been climbing. A short walk could help reset." },
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function useNotifications() {
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const dailyRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const nudgeRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const burnoutRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const weeklyRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const prefsLoaded = useRef(false);

  const addToast = useCallback((title: string, body: string, type: ToastNotification["type"]) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-4), { id, title, body, type, timestamp: new Date() }]);
    // Auto-dismiss after 6 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 6000);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const sendTestNotification = useCallback(() => {
    addToast(
      "NeuroGuardian AI",
      "Notifications are working! You'll see wellness reminders like this while using the dashboard. 🧠",
      "test"
    );
  }, [addToast]);

  const clearAll = useCallback(() => {
    if (dailyRef.current) { clearInterval(dailyRef.current); dailyRef.current = null; }
    if (nudgeRef.current) { clearInterval(nudgeRef.current); nudgeRef.current = null; }
    if (burnoutRef.current) { clearInterval(burnoutRef.current); burnoutRef.current = null; }
    if (weeklyRef.current) { clearInterval(weeklyRef.current); weeklyRef.current = null; }
  }, []);

  useEffect(() => {
    if (prefsLoaded.current) return;
    prefsLoaded.current = true;

    fetchWithAuth("/profile")
      .then(r => r.json())
      .then(data => {
        // Daily Check-in: every 2 hours
        if (data.notifDailyCheckIn) {
          dailyRef.current = setInterval(() => {
            const msg = pick(DAILY_MESSAGES);
            addToast(msg.title, msg.body, "daily");
          }, 2 * 60 * 60 * 1000);
        }

        // Wellness Nudges: every 90 minutes
        if (data.notifWellnessNudges) {
          nudgeRef.current = setInterval(() => {
            const msg = pick(NUDGE_MESSAGES);
            addToast(msg.title, msg.body, "nudge");
          }, 90 * 60 * 1000);
        }

        // Burnout Alerts: check every 3 hours via API
        if (data.notifBurnoutAlerts) {
          burnoutRef.current = setInterval(() => {
            fetchWithAuth("/analytics/prediction")
              .then(r => r.json())
              .then(pred => {
                if (pred?.burnoutRisk === "HIGH" || pred?.burnoutRisk === "MEDIUM") {
                  const msg = pick(BURNOUT_MESSAGES);
                  addToast(msg.title, msg.body, "burnout");
                }
              })
              .catch(() => {});
          }, 3 * 60 * 60 * 1000);
        }

        // Weekly Summary: check hourly, fire on Sundays at 10 AM
        if (data.notifWeeklySummary) {
          weeklyRef.current = setInterval(() => {
            const now = new Date();
            if (now.getDay() === 0 && now.getHours() === 10) {
              addToast(
                "Your Weekly Summary",
                "Your wellness report for this week is ready! Head to Settings to download it.",
                "weekly"
              );
            }
          }, 60 * 60 * 1000);
        }
      })
      .catch(() => {
        console.warn("[Notifications] Failed to load preferences.");
      });

    return () => clearAll();
  }, [addToast, clearAll]);

  return { toasts, dismissToast, sendTestNotification, addToast };
}
