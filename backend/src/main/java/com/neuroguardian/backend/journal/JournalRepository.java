package com.neuroguardian.backend.journal;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface JournalRepository extends JpaRepository<JournalEntry, Long> {
    List<JournalEntry> findAllByUserIdOrderByTimestampDesc(Long userId);
}
