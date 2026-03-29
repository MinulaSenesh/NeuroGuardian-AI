package com.neuroguardian.backend.notification;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findAllByUserIdOrderByTimestampDesc(Long userId);
    List<Notification> findAllByUserIdAndIsReadFalseOrderByTimestampDesc(Long userId);

    @Modifying
    @Transactional
    void deleteAllByUserId(Long userId);
}
