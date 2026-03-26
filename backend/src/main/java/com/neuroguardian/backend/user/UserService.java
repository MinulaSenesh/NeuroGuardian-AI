package com.neuroguardian.backend.user;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserProfileRepository userProfileRepository;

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
}
