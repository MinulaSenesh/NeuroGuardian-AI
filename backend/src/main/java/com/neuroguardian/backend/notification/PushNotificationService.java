package com.neuroguardian.backend.notification;

import com.google.firebase.messaging.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class PushNotificationService {

    private final DeviceTokenRepository deviceTokenRepository;
    private static final Random random = new Random();

    // ── Message Pools ──

    private static final String[][] DAILY_MESSAGES = {
        {"Time to Check In 🔔", "How are you feeling right now? Tap to log your mood."},
        {"Wellness Moment", "A quick mood log helps NeuroGuardian understand you better. Let's check in!"},
        {"Daily Reflection", "Pause for a moment — rate your mood and energy. Your future self will thank you."},
        {"Hey, how's today going?", "Drop a quick mood log so we can track your journey together."},
    };

    private static final String[][] NUDGE_MESSAGES = {
        {"Take a Deep Breath 🍃", "Stop what you're doing, drop your shoulders, and take three deep breaths."},
        {"Stretch Break", "Roll your shoulders back and take a deep breath. Small resets matter."},
        {"Hydration Check 💧", "Have you had water recently? Your brain needs it to stay sharp."},
        {"Posture Nudge", "Sit up straight, relax your jaw, drop your shoulders. Feel better?"},
        {"Mindful Moment", "Close your eyes for 10 seconds. Notice how you feel. That's all it takes."},
    };

    private static final String[][] BURNOUT_MESSAGES = {
        {"Burnout Risk Alert ⚠️", "NeuroGuardian AI detected elevated stress patterns. Please take a break."},
        {"Stress Alert", "Your stress levels have been climbing. A short walk could help reset."},
        {"High Risk Detected", "Your recent patterns suggest you need rest. Consider stepping away for a bit."},
    };

    // ── Core Push Method ──

    /**
     * Sends a push notification to all registered devices for a user.
     * Handles both Android (high-priority channel) and Web (with icon) platforms.
     * Automatically cleans up stale/invalid tokens.
     */
    public void sendPushNotification(Long userId, String title, String body) {
        List<DeviceToken> tokens = deviceTokenRepository.findAllByUserId(userId);

        if (tokens.isEmpty()) {
            log.debug("No device tokens found for user {}. Skipping push notification.", userId);
            return;
        }

        List<com.google.firebase.messaging.Message> messages = tokens.stream()
                .map(t -> buildMessage(t.getToken(), title, body))
                .collect(Collectors.toList());

        try {
            BatchResponse response = FirebaseMessaging.getInstance().sendEach(messages);
            log.info("Push to user {}: {} sent, {} failed",
                    userId, response.getSuccessCount(), response.getFailureCount());

            // Clean up stale tokens
            if (response.getFailureCount() > 0) {
                cleanupStaleTokens(tokens, response.getResponses());
            }
        } catch (FirebaseMessagingException e) {
            log.warn("Firebase batch send failed for user {}: {}", userId, e.getMessage());
        }
    }

    // ── Convenience Methods with Random Messages ──

    public void sendDailyReminder(Long userId) {
        String[] msg = pick(DAILY_MESSAGES);
        sendPushNotification(userId, msg[0], msg[1]);
    }

    public void sendWellnessNudge(Long userId) {
        String[] msg = pick(NUDGE_MESSAGES);
        sendPushNotification(userId, msg[0], msg[1]);
    }

    public void sendBurnoutAlert(Long userId) {
        String[] msg = pick(BURNOUT_MESSAGES);
        sendPushNotification(userId, msg[0], msg[1]);
    }

    public void sendWeeklyReminder(Long userId) {
        sendPushNotification(userId,
                "Weekly Summary Ready 📊",
                "Your wellness report for the past week is ready. Open the app to view it.");
    }

    // ── Private Helpers ──

    private com.google.firebase.messaging.Message buildMessage(String token, String title, String body) {
        return com.google.firebase.messaging.Message.builder()
                .setToken(token)
                .setNotification(com.google.firebase.messaging.Notification.builder()
                        .setTitle(title)
                        .setBody(body)
                        .build())
                // Android: high-priority with custom channel + sound
                .setAndroidConfig(AndroidConfig.builder()
                        .setPriority(AndroidConfig.Priority.HIGH)
                        .setNotification(AndroidNotification.builder()
                                .setChannelId("neuro_alerts")
                                .setSound("default")
                                .setDefaultSound(true)
                                .setPriority(AndroidNotification.Priority.MAX)
                                .build())
                        .build())
                // Web: icon for browser notifications
                .setWebpushConfig(WebpushConfig.builder()
                        .setNotification(WebpushNotification.builder()
                                .setIcon("/icon.svg")
                                .build())
                        .build())
                .build();
    }

    /**
     * Removes device tokens that Firebase reports as unregistered or invalid.
     * This prevents wasted API calls on future sends.
     */
    private void cleanupStaleTokens(List<DeviceToken> tokens, List<SendResponse> responses) {
        List<DeviceToken> staleTokens = new ArrayList<>();

        for (int i = 0; i < responses.size(); i++) {
            SendResponse resp = responses.get(i);
            if (resp.getException() != null) {
                MessagingErrorCode code = resp.getException().getMessagingErrorCode();
                if (code == MessagingErrorCode.UNREGISTERED || code == MessagingErrorCode.INVALID_ARGUMENT) {
                    staleTokens.add(tokens.get(i));
                }
            }
        }

        if (!staleTokens.isEmpty()) {
            log.info("Removing {} stale device token(s)", staleTokens.size());
            deviceTokenRepository.deleteAll(staleTokens);
        }
    }

    private static String[] pick(String[][] pool) {
        return pool[random.nextInt(pool.length)];
    }
}
