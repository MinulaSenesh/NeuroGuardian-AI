package com.neuroguardian.backend.wellness;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.neuroguardian.backend.user.User;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "risk_predictions")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RiskPrediction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "password", "authorities", "profile"})
    private User user;

    private Integer wellnessScore;
    private String burnoutRisk;
    private String focusDropRisk;

    @Column(columnDefinition = "TEXT")
    private String AIExplanation;

    private LocalDateTime timestamp;

    @PrePersist
    protected void onCreate() {
        timestamp = LocalDateTime.now();
    }
}
