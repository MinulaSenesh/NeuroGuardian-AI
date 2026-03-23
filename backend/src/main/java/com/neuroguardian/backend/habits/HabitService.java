package com.neuroguardian.backend.habits;

import com.neuroguardian.backend.user.User;
import com.neuroguardian.backend.user.UserRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.*;

@Service
public class HabitService {

    private final HabitRepository habitRepo;
    private final HabitLogRepository logRepo;
    private final UserRepository userRepo;

    public HabitService(HabitRepository habitRepo, HabitLogRepository logRepo, UserRepository userRepo) {
        this.habitRepo = habitRepo;
        this.logRepo   = logRepo;
        this.userRepo  = userRepo;
    }

    public Habit createHabit(Long userId, HabitRequest req) {
        User user = userRepo.findById(userId).orElseThrow();
        Habit h = new Habit();
        h.setUser(user);
        h.setName(req.getName());
        h.setIcon(req.getIcon());
        h.setColor(req.getColor());
        h.setFrequency(req.getFrequency() != null ? req.getFrequency() : "DAILY");
        h.setTargetDays(req.getTargetDays() > 0 ? req.getTargetDays() : 21);
        return habitRepo.save(h);
    }

    public List<Map<String, Object>> getHabitsWithStreaks(Long userId) {
        List<Habit> habits = habitRepo.findActiveHabitsByUserId(userId);
        List<Map<String, Object>> result = new ArrayList<>();
        LocalDate today = LocalDate.now();

        for (Habit h : habits) {
            List<HabitLog> logs = logRepo.findByHabitIdOrderByLogDateDesc(h.getId());
            int currentStreak  = calculateCurrentStreak(logs, today);
            int longestStreak  = calculateLongestStreak(logs);
            boolean doneToday  = logRepo.existsByHabitIdAndLogDate(h.getId(), today);
            int totalCompleted = logs.size();
            double completionRate = calculateCompletionRate(logs, h.getCreatedAt().toLocalDate(), today);

            List<Map<String, Object>> last7 = new ArrayList<>();
            for (int i = 6; i >= 0; i--) {
                LocalDate date = today.minusDays(i);
                boolean done = logs.stream().anyMatch(l -> l.getLogDate().equals(date));
                Map<String, Object> day = new HashMap<>();
                day.put("date", date.toString());
                day.put("done", done);
                last7.add(day);
            }

            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("id",             h.getId());
            entry.put("name",           h.getName());
            entry.put("icon",           h.getIcon());
            entry.put("color",          h.getColor());
            entry.put("frequency",      h.getFrequency());
            entry.put("targetDays",     h.getTargetDays());
            entry.put("currentStreak",  currentStreak);
            entry.put("longestStreak",  longestStreak);
            entry.put("doneToday",      doneToday);
            entry.put("totalCompleted", totalCompleted);
            entry.put("completionRate", completionRate);
            entry.put("last7Days",      last7);
            entry.put("createdAt",      h.getCreatedAt().toString());
            result.add(entry);
        }
        return result;
    }

    public Map<String, Object> logHabit(Long userId, Long habitId) {
        Habit habit = habitRepo.findById(habitId).orElseThrow();
        if (!habit.getUser().getId().equals(userId)) throw new RuntimeException("Unauthorized");

        LocalDate today = LocalDate.now();
        Map<String, Object> response = new LinkedHashMap<>();

        if (logRepo.existsByHabitIdAndLogDate(habitId, today)) {
            HabitLog log = logRepo.findByHabitIdAndLogDate(habitId, today).orElseThrow();
            logRepo.delete(log);
            response.put("doneToday", false);
            response.put("message", "Habit unmarked");
        } else {
            HabitLog log = new HabitLog();
            log.setHabit(habit);
            log.setLogDate(today);
            logRepo.save(log);
            response.put("doneToday", true);
            response.put("message", "Habit completed!");
        }

        List<HabitLog> logs = logRepo.findByHabitIdOrderByLogDateDesc(habitId);
        response.put("currentStreak", calculateCurrentStreak(logs, today));
        response.put("longestStreak", calculateLongestStreak(logs));
        return response;
    }

    public void deleteHabit(Long userId, Long habitId) {
        Habit habit = habitRepo.findById(habitId).orElseThrow();
        if (!habit.getUser().getId().equals(userId)) throw new RuntimeException("Unauthorized");
        habit.setActive(false);
        habitRepo.save(habit);
    }

    private int calculateCurrentStreak(List<HabitLog> logs, LocalDate today) {
        if (logs.isEmpty()) return 0;
        List<LocalDate> dates = logs.stream()
            .map(HabitLog::getLogDate)
            .sorted(Comparator.reverseOrder())
            .toList();
        if (!dates.get(0).equals(today) && !dates.get(0).equals(today.minusDays(1))) return 0;
        int streak = 0;
        LocalDate expected = dates.get(0);
        for (LocalDate date : dates) {
            if (date.equals(expected)) { streak++; expected = expected.minusDays(1); }
            else break;
        }
        return streak;
    }

    private int calculateLongestStreak(List<HabitLog> logs) {
        if (logs.isEmpty()) return 0;
        List<LocalDate> dates = logs.stream()
            .map(HabitLog::getLogDate)
            .sorted()
            .toList();
        int longest = 1, current = 1;
        for (int i = 1; i < dates.size(); i++) {
            if (dates.get(i).equals(dates.get(i-1).plusDays(1))) {
                current++;
                longest = Math.max(longest, current);
            } else current = 1;
        }
        return longest;
    }

    private double calculateCompletionRate(List<HabitLog> logs, LocalDate start, LocalDate today) {
        long totalDays = start.until(today).getDays() + 1;
        if (totalDays <= 0) return 0;
        return Math.round((logs.size() / (double) totalDays) * 100.0);
    }
}
