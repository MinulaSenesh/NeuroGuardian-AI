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
