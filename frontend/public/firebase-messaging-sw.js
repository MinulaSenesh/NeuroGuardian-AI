// Scripts for firebase messaging
importScripts('https://www.gstatic.com/firebasejs/9.2.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.2.0/firebase-messaging-compat.js');

// Initialize the Firebase app in the service worker by passing in
// your app's Firebase config object.
// https://firebase.google.com/docs/web/setup#config-object
firebase.initializeApp({
  apiKey: "AIzaSyBvz9vPeesR_31JjX0E9vb4UiAtuhK6Yr8",
  authDomain: "neuroguardian-ai.firebaseapp.com",
  projectId: "neuroguardian-ai",
  storageBucket: "neuroguardian-ai.firebasestorage.app",
  messagingSenderId: "180809530987",
  appId: "1:180809530987:web:f0ab0a34b5b2d8c1ee7b2e"
});

// Retrieve an instance of Firebase Messaging so that it can handle background
// messages.
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  // Customize notification here
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/icon.svg'
  };

  self.registration.showNotification(notificationTitle,
    notificationOptions);
});
