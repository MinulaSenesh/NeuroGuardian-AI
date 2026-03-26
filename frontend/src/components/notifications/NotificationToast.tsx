"use client";
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Bell, Heart, Brain, Wind, AlertTriangle } from "lucide-react";

export interface ToastNotification {
  id: number;
  title: string;
  body: string;
  type: "daily" | "nudge" | "burnout" | "weekly" | "test";
  timestamp: Date;
}

const ICON_MAP = {
  daily: Bell,
  nudge: Wind,
  burnout: AlertTriangle,
  weekly: Brain,
  test: Heart,
};

const COLOR_MAP = {
  daily: { bg: "bg-teal-50 border-teal-200", icon: "text-teal-600", bar: "bg-teal-500" },
  nudge: { bg: "bg-emerald-50 border-emerald-200", icon: "text-emerald-600", bar: "bg-emerald-500" },
  burnout: { bg: "bg-amber-50 border-amber-200", icon: "text-amber-600", bar: "bg-amber-500" },
  weekly: { bg: "bg-indigo-50 border-indigo-200", icon: "text-indigo-600", bar: "bg-indigo-500" },
  test: { bg: "bg-teal-50 border-teal-200", icon: "text-teal-600", bar: "bg-teal-500" },
};

export function NotificationToastContainer({
  toasts,
  onDismiss,
}: {
  toasts: ToastNotification[];
  onDismiss: (id: number) => void;
}) {
  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon = ICON_MAP[toast.type] || Bell;
          const colors = COLOR_MAP[toast.type] || COLOR_MAP.test;
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 320, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 320, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className={`pointer-events-auto rounded-2xl border shadow-xl ${colors.bg} overflow-hidden`}
            >
              <div className={`h-1 ${colors.bar}`}>
                <motion.div
                  className="h-full bg-white/40"
                  initial={{ width: "100%" }}
                  animate={{ width: "0%" }}
                  transition={{ duration: 6, ease: "linear" }}
                />
              </div>
              <div className="p-4 flex items-start gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${colors.bg}`}>
                  <Icon className={`w-5 h-5 ${colors.icon}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-gray-900 leading-tight">{toast.title}</p>
                  <p className="text-xs text-gray-600 mt-1 leading-relaxed">{toast.body}</p>
                </div>
                <button
                  onClick={() => onDismiss(toast.id)}
                  className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center hover:bg-black/5 transition-colors"
                >
                  <X className="w-3.5 h-3.5 text-gray-400" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
