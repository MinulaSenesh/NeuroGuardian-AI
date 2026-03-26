"use client";
import React, { createContext, useContext } from "react";
import type { ToastNotification } from "@/components/notifications/NotificationToast";

interface NotificationContextValue {
  toasts: ToastNotification[];
  dismissToast: (id: number) => void;
  sendTestNotification: () => void;
  addToast: (title: string, body: string, type: ToastNotification["type"]) => void;
}

export const NotificationContext = createContext<NotificationContextValue>({
  toasts: [],
  dismissToast: () => {},
  sendTestNotification: () => {},
  addToast: () => {},
});

export const useNotificationContext = () => useContext(NotificationContext);
