package com.neuroguardian.backend.wellness;

import com.neuroguardian.backend.user.User;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "weekly_reflections")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WeeklyReflection {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(columnDefinition = "TEXT")
    private String wins;
    @Column(columnDefinition = "TEXT")
    private String challenges;
    @Column(columnDefinition = "TEXT")
    private String goalsNextWeek;
    
    private int overallSatisfaction; // 1-10
    
    private LocalDateTime timestamp;

    @PrePersist
    protected void onCreate() {
        timestamp = LocalDateTime.now();
    }
}
