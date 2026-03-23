package com.neuroguardian.backend.ai.chat;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

public interface ChatRepository extends JpaRepository<ChatMessage, Long> {
    List<ChatMessage> findAllByUserIdOrderByTimestampAsc(Long userId);
    List<ChatMessage> findTop5ByUserIdOrderByTimestampDesc(Long userId);
    List<ChatMessage> findTop10ByUserIdOrderByTimestampDesc(Long userId);
    List<ChatMessage> findTop3ByUserIdOrderByTimestampDesc(Long userId);

    @Modifying
    @Transactional
    void deleteAllByUserId(Long userId);
}

