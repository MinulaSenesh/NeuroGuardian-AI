package com.neuroguardian.backend.ai.chat;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ChatRepository extends JpaRepository<ChatMessage, Long> {
    List<ChatMessage> findAllByUserIdOrderByTimestampAsc(Long userId);
    List<ChatMessage> findTop5ByUserIdOrderByTimestampDesc(Long userId);
    List<ChatMessage> findTop10ByUserIdOrderByTimestampDesc(Long userId);
}
