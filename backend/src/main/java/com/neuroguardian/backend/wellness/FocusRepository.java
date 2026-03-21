package com.neuroguardian.backend.wellness;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FocusRepository extends JpaRepository<FocusLog, Long> {
    List<FocusLog> findAllByUserIdOrderByTimestampDesc(Long userId);
}
