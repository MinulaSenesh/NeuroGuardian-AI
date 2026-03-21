package com.neuroguardian.backend.wellness;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SleepRepository extends JpaRepository<SleepLog, Long> {
    List<SleepLog> findAllByUserIdOrderByTimestampDesc(Long userId);
}
