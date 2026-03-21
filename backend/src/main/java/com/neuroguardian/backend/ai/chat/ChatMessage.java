package com.neuroguardian.backend.ai.chat;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.neuroguardian.backend.user.User;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "chat_messages")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatMessage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "password", 
                          "authorities", "chatMessages", "profile", "moodEntries",
                          "journalEntries", "habits", "notifications", "roles"})
    private User user;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String content;

    private boolean isAi;

    private LocalDateTime timestamp;

    @PrePersist
    protected void onCreate() {
        timestamp = LocalDateTime.now();
    }
}
