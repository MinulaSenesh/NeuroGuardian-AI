package com.neuroguardian.backend.journal;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

public interface JournalRepository extends JpaRepository<JournalEntry, Long> {
    List<JournalEntry> findAllByUserIdOrderByTimestampDesc(Long userId);

    @Modifying
    @Transactional
    void deleteAllByUserId(Long userId);
}
