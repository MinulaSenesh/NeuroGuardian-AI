package com.neuroguardian.backend.habit;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.time.LocalDateTime;

public interface HabitRepository extends JpaRepository<HabitLog, Long> {
    List<HabitLog> findAllByUserIdAndTimestampAfter(Long userId, LocalDateTime timestamp);
}
