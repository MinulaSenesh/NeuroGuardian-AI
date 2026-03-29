package com.neuroguardian.backend.notification;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

public interface DeviceTokenRepository extends JpaRepository<DeviceToken, Long> {
    List<DeviceToken> findAllByUserId(Long userId);
    Optional<DeviceToken> findByToken(String token);

    @Modifying
    @Transactional
    void deleteAllByUserId(Long userId);

    @Modifying
    @Transactional
    void deleteByToken(String token);
}
