"use client";

import { useEffect } from "react";
import { App as CapacitorApp } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { useRouter, usePathname } from "next/navigation";

export function CapacitorHardwareBackButton() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      const listener = CapacitorApp.addListener('backButton', ({ canGoBack }) => {
        const path = window.location.pathname;
        if (path === '/' || path === '/dashboard') {
          // If at the root or main dashboard, pressing back should close the native app.
          CapacitorApp.exitApp();
        } else {
          // Otherwise, allow Next.js App Router to go "Back" a page
          router.back();
        }
      });
      return () => {
        listener.then(l => l.remove());
      };
    }
  }, [router, pathname]);

  return null; // Invisible global listener
}
