package com.neuroguardian.backend.notification;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findAllByUserIdOrderByTimestampDesc(Long userId);
    List<Notification> findAllByUserIdAndIsReadFalseOrderByTimestampDesc(Long userId);
}
