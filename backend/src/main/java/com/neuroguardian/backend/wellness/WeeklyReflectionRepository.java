package com.neuroguardian.backend.wellness;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface WeeklyReflectionRepository extends JpaRepository<WeeklyReflection, Long> {
    List<WeeklyReflection> findAllByUserIdOrderByTimestampDesc(Long userId);
}
