package com.neuroguardian.backend.user;

import com.neuroguardian.backend.ai.chat.ChatRepository;
import com.neuroguardian.backend.habits.HabitLogRepository;
import com.neuroguardian.backend.habits.HabitRepository;
import com.neuroguardian.backend.journal.JournalRepository;
import com.neuroguardian.backend.notification.DeviceTokenRepository;
import com.neuroguardian.backend.notification.NotificationRepository;
import com.neuroguardian.backend.wellness.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserProfileRepository userProfileRepository;
    private final ChatRepository chatRepository;
    private final HabitRepository habitRepository;
    private final HabitLogRepository habitLogRepository;
    private final JournalRepository journalRepository;
    private final DeviceTokenRepository deviceTokenRepository;
    private final NotificationRepository notificationRepository;
    private final MoodRepository moodRepository;
    private final SleepRepository sleepRepository;
    private final StressRepository stressRepository;
    private final RiskRepository riskRepository;
    private final FocusRepository focusRepository;
    private final WeeklyReflectionRepository weeklyReflectionRepository;

    public UserProfile getProfile(Long userId) {
        return userProfileRepository.findByUserId(userId).orElse(new UserProfile());
    }

    public UserProfile updateProfile(User user, UserProfile profile) {
        UserProfile existing = userProfileRepository.findByUserId(user.getId()).orElse(new UserProfile());
        existing.setUser(user);
        existing.setName(profile.getName());
        existing.setAgeRange(profile.getAgeRange());
        existing.setOccupation(profile.getOccupation());
        existing.setSleepTargetHours(profile.getSleepTargetHours());
        existing.setStressTriggers(profile.getStressTriggers());
        existing.setPreferredSupportStyle(profile.getPreferredSupportStyle());
        existing.setEmergencyContact(profile.getEmergencyContact());
        existing.setPrivacyConsented(profile.isPrivacyConsented());
        existing.setPushNotificationsEnabled(profile.isPushNotificationsEnabled());
        existing.setNotifDailyCheckIn(profile.isNotifDailyCheckIn());
        existing.setNotifWellnessNudges(profile.isNotifWellnessNudges());
        existing.setNotifBurnoutAlerts(profile.isNotifBurnoutAlerts());
        existing.setNotifWeeklySummary(profile.isNotifWeeklySummary());
        return userProfileRepository.save(existing);
    }

    @Transactional
    public void resetUserData(Long userId) {
        // Clear activity and logs
        chatRepository.deleteAllByUserId(userId);
        habitLogRepository.deleteAllByUserId(userId);
        habitRepository.deleteAllByUserId(userId);
        journalRepository.deleteAllByUserId(userId);
        
        // Clear wellness metrics
        moodRepository.deleteAllByUserId(userId);
        sleepRepository.deleteAllByUserId(userId);
        stressRepository.deleteAllByUserId(userId);
        riskRepository.deleteAllByUserId(userId);
        focusRepository.deleteAllByUserId(userId);
        weeklyReflectionRepository.deleteAllByUserId(userId);

        // Clear notifications setup
        notificationRepository.deleteAllByUserId(userId);
        deviceTokenRepository.deleteAllByUserId(userId);

        // Reset profile to default (but keep the user link if needed, or delete profile)
        userProfileRepository.deleteAllByUserId(userId);
    }
}
