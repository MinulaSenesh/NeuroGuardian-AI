package com.neuroguardian.backend.notification;

import com.google.firebase.messaging.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class PushNotificationService {

    private final DeviceTokenRepository deviceTokenRepository;

    public void sendPushNotification(Long userId, String title, String body) {
        List<DeviceToken> tokens = deviceTokenRepository.findAllByUserId(userId);
        
        if (tokens.isEmpty()) {
            log.info("No device tokens found for user {}. Skipping push notification.", userId);
            return;
        }

        List<com.google.firebase.messaging.Message> messages = tokens.stream()
                .map(t -> com.google.firebase.messaging.Message.builder()
                        .setToken(t.getToken())
                        .setNotification(com.google.firebase.messaging.Notification.builder()
                                .setTitle(title)
                                .setBody(body)
                                .build())
                        .setWebpushConfig(com.google.firebase.messaging.WebpushConfig.builder()
                                .setNotification(com.google.firebase.messaging.WebpushNotification.builder()
                                        .setIcon("/icon.svg")
                                        .build())
                                .build())
                        .build())
                .collect(Collectors.toList());

        try {
            com.google.firebase.messaging.BatchResponse response = com.google.firebase.messaging.FirebaseMessaging.getInstance().sendEach(messages);
            log.info("Successfully sent {} push notifications to user {}. Failures: {}", 
                response.getSuccessCount(), userId, response.getFailureCount());
        } catch (Exception e) {
            log.warn("Failed to send push notifications via Firebase: {}. Firebase might not be initialized.", e.getMessage());
        }
    }

    public void sendBurnoutAlert(Long userId) {
        sendPushNotification(userId, "Burnout Risk Alert", 
            "NeuroGuardian AI detected a high risk of burnout. Please take a break and breathe.");
    }

    public void sendDailyReminder(Long userId) {
        sendPushNotification(userId, "Wellness Check-in", 
            "It's time for your daily mood log. How are you feeling right now?");
    }
}
