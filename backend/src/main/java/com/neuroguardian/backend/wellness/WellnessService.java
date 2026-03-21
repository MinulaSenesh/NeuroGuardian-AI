package com.neuroguardian.backend.wellness;

import com.neuroguardian.backend.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class WellnessService {

    private final MoodRepository moodRepository;
    private final StressRepository stressRepository;
    private final SleepRepository sleepRepository;
    private final FocusRepository focusRepository;

    public MoodEntry saveMood(User user, int score, int energy, String note) {
        MoodEntry mood = MoodEntry.builder()
                .user(user)
                .score(score)
                .energy(energy)
                .note(note)
                .build();
        return moodRepository.save(mood);
    }

    public StressLog saveStress(User user, int level, String triggers) {
        StressLog stress = StressLog.builder()
                .user(user)
                .level(level)
                .triggers(triggers)
                .build();
        return stressRepository.save(stress);
    }

    public SleepLog saveSleep(User user, float duration, int quality) {
        SleepLog sleep = SleepLog.builder()
                .user(user)
                .durationHours(duration)
                .quality(quality)
                .build();
        return sleepRepository.save(sleep);
    }

    public FocusLog saveFocus(User user, int intensity, int durationMinutes) {
        FocusLog focus = FocusLog.builder()
                .user(user)
                .intensity(intensity)
                .durationMinutes(durationMinutes)
                .build();
        return focusRepository.save(focus);
    }

    public List<MoodEntry> getMoodHistory(Long userId) {
        return moodRepository.findAllByUserIdOrderByTimestampDesc(userId);
    }

    public List<StressLog> getStressHistory(Long userId) {
        return stressRepository.findAllByUserIdOrderByTimestampDesc(userId);
    }
}
