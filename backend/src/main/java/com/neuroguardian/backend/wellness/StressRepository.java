package com.neuroguardian.backend.wellness;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StressRepository extends JpaRepository<StressLog, Long> {
    List<StressLog> findAllByUserIdOrderByTimestampDesc(Long userId);
}
