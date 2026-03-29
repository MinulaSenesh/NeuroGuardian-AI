import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";
import { fetchWithAuth } from "./api";
import { Capacitor } from "@capacitor/core";
import { PushNotifications } from "@capacitor/push-notifications";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBvz9vPeesR_31JjX0E9vb4UiAtuhK6Yr8",
  authDomain: "neuroguardian-ai.firebaseapp.com",
  projectId: "neuroguardian-ai",
  storageBucket: "neuroguardian-ai.firebasestorage.app",
  messagingSenderId: "180809530987",
  appId: "1:180809530987:web:f0ab0a34b5b2d8c1ee7b2e"
};

const VAPID_KEY = "NGakqe67uPUpVvyGgDQovmC8A8vSLmH3GKFa7zz1dlI";

export const checkPushPermission = async (): Promise<boolean> => {
  if (Capacitor.isNativePlatform()) {
    try {
      const status = await PushNotifications.checkPermissions();
      return status.receive === "granted";
    } catch { return false; }
  }
  if (typeof window !== "undefined" && "Notification" in window) {
    return Notification.permission === "granted";
  }
  return false;
};

export const initializeFirebase = async () => {
  // 1. Handle Native Platform (Android/iOS)
  if (Capacitor.isNativePlatform()) {
    try {
      // Request permissions
      let permStatus = await PushNotifications.checkPermissions();
      if (permStatus.receive === "prompt") {
        permStatus = await PushNotifications.requestPermissions();
      }

      if (permStatus.receive !== "granted") {
        console.warn("Push notification permission denied on native device.");
        return;
      }

      // Add listeners
      await PushNotifications.addListener("registration", async (token) => {
        console.log("Native Push Token acquired:", token.value);
        await registerToken(token.value, "ANDROID");
      });

      await PushNotifications.addListener("registrationError", (error) => {
        console.error("Native Push registration error:", error);
      });

      await PushNotifications.addListener("pushNotificationReceived", (notification) => {
        console.log("Native Push received:", notification);
        // Emit custom event so the Dashboard layout can show an in-app toast
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("fcm-foreground-message", {
            detail: {
              title: notification.title || "NeuroGuardian",
              body: notification.body || "",
            }
          }));
        }
      });

      // Create a high-priority notification channel for Android 8+
      // This forces the phone to vibrate and show a heads-up display
      await PushNotifications.createChannel({
        id: 'neuro_alerts',
        name: 'NeuroGuardian Alerts',
        description: 'Important wellness alerts',
        importance: 5, // 5 = High importance (Vibration + Sound + Popup)
        visibility: 1, // 1 = Show on lock screen
        vibration: true,
        lights: true,
        lightColor: '#2A6E6E'
      });

      // Register with Apple / Google to get token
      await PushNotifications.register();
      return;
    } catch (e) {
      console.error("Error initializing native push notifications:", e);
      return;
    }
  }

  // 2. Handle Web Platform
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

  try {
    const app = initializeApp(firebaseConfig);
    const messaging = getMessaging(app);

    // Request permission (safely)
    let permission = "denied";
    if ("Notification" in window) {
      permission = await Notification.requestPermission();
    } else {
      console.log("Notification API not supported on this platform.");
      return;
    }

    if (permission !== "granted") {
      console.log("Notification permission denied");
      return;
    }

    // Get FCM registration token
    const token = await getToken(messaging, { vapidKey: VAPID_KEY });
    if (token) {
      console.log("Web FCM Token acquired:", token);
      await registerToken(token, "WEB");
    }

    onMessage(messaging, (payload) => {
      console.log("Web Message received in foreground:", payload);
      // Emit custom event so the Dashboard layout can show an in-app toast
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("fcm-foreground-message", {
          detail: {
            title: payload.notification?.title || "NeuroGuardian",
            body: payload.notification?.body || "",
          }
        }));
      }
    });

  } catch (error) {
    console.error("Error initializing Web Firebase Messaging:", error);
  }
};

async function registerToken(token: string, platform: string) {
  try {
    await fetchWithAuth("/notifications/device-token", {
      method: "POST",
      body: JSON.stringify({
        token: token,
        platform: platform
      })
    });
  } catch (e) {
    console.warn("Failed to register device token with backend.", e);
  }
}
