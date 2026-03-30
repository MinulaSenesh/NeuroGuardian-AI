package com.neuroguardian.backend.notification;

import com.neuroguardian.backend.user.User;
import com.neuroguardian.backend.user.UserProfile;
import com.neuroguardian.backend.user.UserProfileRepository;
import com.neuroguardian.backend.wellness.RiskPrediction;
import com.neuroguardian.backend.wellness.RiskService;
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
    private final NotificationService notificationService;
    private final RiskService riskService;


    // ── Daily Check-in: every 2 hours ──
    @Scheduled(cron = "0 0 0/2 * * *")
    public void sendDailyCheckInReminders() {
        log.info("⏰ Scheduler: Sending daily check-in reminders...");
        List<UserProfile> profiles = userProfileRepository.findAllByNotifDailyCheckInTrue();
        log.info("Found {} users with Daily Check-In enabled", profiles.size());

        for (UserProfile profile : profiles) {
            User user = profile.getUser();
            Long userId = user.getId();

            pushNotificationService.sendDailyReminder(userId);
            notificationService.createNotification(user,
                    "Daily Check-in", "Time to log your mood!", "NUDGE");
        }
    }

    // ── Wellness Nudges: every 1 minute (TEMPORARY FOR TESTING) ──
    @Scheduled(fixedRate = 60 * 1000)
    public void sendWellnessNudges() {
        log.info("⏰ Scheduler: Sending wellness nudges...");
        List<UserProfile> profiles = userProfileRepository.findAllByNotifWellnessNudgesTrue();
        log.info("Found {} users with Wellness Nudges enabled", profiles.size());

        for (UserProfile profile : profiles) {
            User user = profile.getUser();
            Long userId = user.getId();

            pushNotificationService.sendWellnessNudge(userId);
            notificationService.createNotification(user,
                    "Wellness Nudge", "Take a mindful moment.", "NUDGE");
        }
    }

    // ── Burnout Alerts: every 3 hours ──
    @Scheduled(cron = "0 0 0/3 * * *")
    public void sendBurnoutAlerts() {
        log.info("⏰ Scheduler: Checking burnout risk levels...");
        List<UserProfile> profiles = userProfileRepository.findAllByNotifBurnoutAlertsTrue();
        log.info("Found {} users with Burnout Alerts enabled", profiles.size());

        for (UserProfile profile : profiles) {
            User user = profile.getUser();
            Long userId = user.getId();

            try {
                RiskPrediction prediction = riskService.getLatestPrediction(userId);
                if (prediction != null &&
                        ("HIGH".equalsIgnoreCase(prediction.getBurnoutRisk()) ||
                         "MEDIUM".equalsIgnoreCase(prediction.getBurnoutRisk()))) {

                    log.info("Burnout risk {} detected for user {}", prediction.getBurnoutRisk(), userId);
                    pushNotificationService.sendBurnoutAlert(userId);
                    notificationService.createNotification(user,
                            "Burnout Risk Alert",
                            "Your stress patterns indicate " + prediction.getBurnoutRisk().toLowerCase() + " burnout risk.",
                            "ALERT");
                }
            } catch (Exception e) {
                log.warn("Failed to check burnout risk for user {}: {}", userId, e.getMessage());
            }
        }
    }

    // ── Weekly Summary: Sundays at 10 AM ──
    @Scheduled(cron = "0 0 10 * * SUN")
    public void sendWeeklySummaryReminders() {
        log.info("⏰ Scheduler: Sending weekly summary reminders...");
        List<UserProfile> profiles = userProfileRepository.findAllByNotifWeeklySummaryTrue();
        log.info("Found {} users with Weekly Summary enabled", profiles.size());

        for (UserProfile profile : profiles) {
            User user = profile.getUser();
            Long userId = user.getId();

            pushNotificationService.sendWeeklyReminder(userId);
            notificationService.createNotification(user,
                    "Weekly Summary", "Your wellness report is ready!", "SYSTEM");
        }
    }
}
