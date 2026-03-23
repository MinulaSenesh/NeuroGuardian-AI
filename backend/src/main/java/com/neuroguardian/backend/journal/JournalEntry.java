package com.neuroguardian.backend.journal;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.neuroguardian.backend.user.User;
import com.neuroguardian.backend.security.AttributeEncryptor;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "journal_entries")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JournalEntry {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "password", "authorities", "journalEntries"})
    private User user;

    @Column(columnDefinition = "TEXT", nullable = false)
    @Convert(converter = AttributeEncryptor.class)
    private String content;

    private String moodTag;
    private Double sentimentScore;
    private String sentimentLabel;
    private LocalDateTime timestamp;

    @PrePersist
    protected void onCreate() {
        timestamp = LocalDateTime.now();
    }
}
