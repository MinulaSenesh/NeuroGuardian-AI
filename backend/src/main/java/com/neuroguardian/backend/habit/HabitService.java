package com.neuroguardian.backend.habit;

import com.neuroguardian.backend.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class HabitService {

    private final HabitRepository habitRepository;

    public HabitLog logHabit(User user, String habitName, boolean completed) {
        HabitLog log = HabitLog.builder()
                .user(user)
                .habitName(habitName)
                .completed(completed)
                .build();
        return habitRepository.save(log);
    }

    public List<HabitLog> getDailyHabits(Long userId) {
        LocalDateTime startOfDay = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0);
        return habitRepository.findAllByUserIdAndTimestampAfter(userId, startOfDay);
    }
}
