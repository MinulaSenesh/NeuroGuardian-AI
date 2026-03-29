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
public class WellnessScheduler {

    private final UserProfileRepository userProfileRepository;
    private final PushNotificationService pushNotificationService;

    // Daily Check-in: every 2 hours
    // In a real app, this would be smarter (e.g., checking user's local timezone)
    @Scheduled(cron = "0 0 0/2 * * *")
    public void sendDailyCheckInReminders() {
        log.info("Cron: Sending daily check-in reminders");
        List<UserProfile> profiles = userProfileRepository.findAll();
        for (UserProfile profile : profiles) {
            if (profile.isNotifDailyCheckIn()) {
                pushNotificationService.sendDailyReminder(profile.getUser().getId());
            }
        }
    }

    // Wellness Nudges: every 90 minutes
    @Scheduled(fixedRate = 90 * 60 * 1000)
    public void sendWellnessNudges() {
        log.info("Cron: Sending wellness nudges");
        List<UserProfile> profiles = userProfileRepository.findAll();
        for (UserProfile profile : profiles) {
            if (profile.isNotifWellnessNudges()) {
                pushNotificationService.sendPushNotification(
                    profile.getUser().getId(),
                    "Wellness Moment",
                    "Take a deep breath. You're doing great."
                );
            }
        }
    }

    // Weekly Summary: Sundays at 10 AM
    @Scheduled(cron = "0 0 10 * * SUN")
    public void sendWeeklySummaryReminders() {
        log.info("Cron: Sending weekly summary reminders");
        List<UserProfile> profiles = userProfileRepository.findAll();
        for (UserProfile profile : profiles) {
            if (profile.isNotifWeeklySummary()) {
                pushNotificationService.sendPushNotification(
                    profile.getUser().getId(),
                    "Weekly Summary Ready",
                    "Your wellness report for the past week is ready. Open the app to view it."
                );
            }
        }
    }
}
