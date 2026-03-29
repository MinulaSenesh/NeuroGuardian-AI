import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";
import { fetchWithAuth } from "./api";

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
      console.log("FCM Token acquired:", token);
      
      // Register token with backend
      await fetchWithAuth("/notifications/device-token", {
        method: "POST",
        body: JSON.stringify({
          token: token,
          platform: "WEB"
        })
      });
    }

    // Handle foreground messages
    onMessage(messaging, (payload) => {
      console.log("Message received in foreground:", payload);
      // useNotifications hook will handle showing the toast if the app is active
    });

  } catch (error) {
    console.error("Error initializing Firebase Messaging:", error);
  }
};
