package com.neuroguardian.backend.wellness;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

public interface StressRepository extends JpaRepository<StressLog, Long> {
    List<StressLog> findAllByUserIdOrderByTimestampDesc(Long userId);

    @Modifying
    @Transactional
    void deleteAllByUserId(Long userId);
}
