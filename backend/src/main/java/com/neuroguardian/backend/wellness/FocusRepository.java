package com.neuroguardian.backend.wellness;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

public interface FocusRepository extends JpaRepository<FocusLog, Long> {
    List<FocusLog> findAllByUserIdOrderByTimestampDesc(Long userId);

    @Modifying
    @Transactional
    void deleteAllByUserId(Long userId);
}
