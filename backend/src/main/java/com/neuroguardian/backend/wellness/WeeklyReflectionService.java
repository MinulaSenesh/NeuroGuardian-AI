package com.neuroguardian.backend.wellness;

import com.neuroguardian.backend.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class WeeklyReflectionService {

    private final WeeklyReflectionRepository weeklyReflectionRepository;

    public WeeklyReflection saveReflection(User user, WeeklyReflection reflection) {
        reflection.setUser(user);
        return weeklyReflectionRepository.save(reflection);
    }

    public List<WeeklyReflection> getHistory(Long userId) {
        return weeklyReflectionRepository.findAllByUserIdOrderByTimestampDesc(userId);
    }
}
