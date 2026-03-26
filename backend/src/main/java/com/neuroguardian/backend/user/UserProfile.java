package com.neuroguardian.backend.user;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "user_profiles")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserProfile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer","handler","password","authorities","profile"})
    private User user;

    private String name;
    private String ageRange;
    private String occupation;
    private int sleepTargetHours;

    @Column(columnDefinition = "TEXT")
    private String stressTriggers;

    private String preferredSupportStyle;
    private String emergencyContact;
    private boolean privacyConsented;
    private boolean pushNotificationsEnabled;
    @Column(columnDefinition = "boolean default false")
    private boolean notifDailyCheckIn;
    @Column(columnDefinition = "boolean default false")
    private boolean notifWellnessNudges;
    @Column(columnDefinition = "boolean default false")
    private boolean notifBurnoutAlerts;
    @Column(columnDefinition = "boolean default false")
    private boolean notifWeeklySummary;
}
