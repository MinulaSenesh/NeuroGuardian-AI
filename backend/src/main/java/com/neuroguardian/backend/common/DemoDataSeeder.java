package com.neuroguardian.backend.common;

import com.neuroguardian.backend.user.User;
import com.neuroguardian.backend.user.UserRepository;
import com.neuroguardian.backend.user.Role;
import com.neuroguardian.backend.wellness.MoodRepository;
import com.neuroguardian.backend.wellness.MoodEntry;
import com.neuroguardian.backend.wellness.StressRepository;
import com.neuroguardian.backend.wellness.StressLog;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class DemoDataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final MoodRepository moodRepository;
    private final StressRepository stressRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() == 0) {
            User demoUser = User.builder()
                    .email("demo@neuroguardian.ai")
                    .password(passwordEncoder.encode("password123"))
                    .role(Role.USER)
                    .build();
            userRepository.save(demoUser);

            // Seed some mood history
            for (int i = 0; i < 7; i++) {
                MoodEntry mood = MoodEntry.builder()
                        .user(demoUser)
                        .score(3 + (int)(Math.random() * 3))
                        .energy(3 + (int)(Math.random() * 3))
                        .timestamp(LocalDateTime.now().minusDays(i))
                        .build();
                moodRepository.save(mood);
                
                StressLog stress = StressLog.builder()
                        .user(demoUser)
                        .level(4 + (int)(Math.random() * 5))
                        .timestamp(LocalDateTime.now().minusDays(i))
                        .build();
                stressRepository.save(stress);
            }
        }
    }
}
