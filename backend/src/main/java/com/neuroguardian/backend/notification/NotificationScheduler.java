package com.neuroguardian.backend.notification;

import com.neuroguardian.backend.user.UserProfile;
import com.neuroguardian.backend.user.UserProfileRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class NotificationScheduler {

    private final UserProfileRepository userProfileRepository;
    private final DeviceTokenRepository deviceTokenRepository;
    private final FcmService fcmService;

    // Fixed to 1 minute for immediate testing purposes
    @Scheduled(fixedRate = 60000)
    public void sendDailyCheckIns() {
        log.info("Running scheduled job for Daily Check-In push notifications...");
        List<UserProfile> profiles = userProfileRepository.findAllByNotifDailyCheckInTrue();
        log.info("Found {} profiles with Daily Check-In enabled", profiles.size());
        
        for (UserProfile profile : profiles) {
            List<DeviceToken> tokens = deviceTokenRepository.findAllByUserId(profile.getUser().getId());
            log.info("Profile {} has {} tokens", profile.getUser().getId(), tokens.size());
            for (DeviceToken token : tokens) {
                fcmService.sendPushNotification(
                        token.getToken(),
                        "Time to check in \uD83D\uDD14",
                        "How are you feeling right now? Tap to log your mood."
                );
            }
        }
    }

    // Fixed to 2 minutes for testing
    @Scheduled(fixedRate = 120000)
    public void sendWellnessNudges() {
        log.info("Running scheduled job for Wellness Nudges...");
        List<UserProfile> profiles = userProfileRepository.findAllByNotifWellnessNudgesTrue();
        log.info("Found {} profiles with Wellness Nudges enabled", profiles.size());
        
        for (UserProfile profile : profiles) {
            List<DeviceToken> tokens = deviceTokenRepository.findAllByUserId(profile.getUser().getId());
            log.info("Profile {} has {} tokens", profile.getUser().getId(), tokens.size());
            for (DeviceToken token : tokens) {
                fcmService.sendPushNotification(
                        token.getToken(),
                        "Take a deep breath \uD83C\uDF43",
                        "Stop what you're doing, drop your shoulders, and take three deep breaths."
                );
            }
        }
    }
}
