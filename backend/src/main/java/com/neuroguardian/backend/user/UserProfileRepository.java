package com.neuroguardian.backend.user;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;
import java.util.Optional;

public interface UserProfileRepository extends JpaRepository<UserProfile, Long> {
    Optional<UserProfile> findByUserId(Long userId);

    @Modifying
    @Transactional
    void deleteAllByUserId(Long userId);

    java.util.List<UserProfile> findAllByNotifDailyCheckInTrue();
    java.util.List<UserProfile> findAllByNotifWellnessNudgesTrue();
    java.util.List<UserProfile> findAllByNotifBurnoutAlertsTrue();
    java.util.List<UserProfile> findAllByNotifWeeklySummaryTrue();
}
