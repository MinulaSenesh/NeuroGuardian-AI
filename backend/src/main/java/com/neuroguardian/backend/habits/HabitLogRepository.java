package com.neuroguardian.backend.habits;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface HabitLogRepository extends JpaRepository<HabitLog, Long> {

    List<HabitLog> findByHabitIdOrderByLogDateDesc(Long habitId);

    Optional<HabitLog> findByHabitIdAndLogDate(Long habitId, LocalDate date);

    @Query("SELECT hl FROM HabitLog hl WHERE hl.habit.id = :habitId AND hl.logDate >= :from ORDER BY hl.logDate ASC")
    List<HabitLog> findByHabitIdAndLogDateAfter(@Param("habitId") Long habitId, @Param("from") LocalDate from);

    @Query("SELECT hl FROM HabitLog hl WHERE hl.habit.user.id = :userId AND hl.logDate = :date")
    List<HabitLog> findByUserIdAndDate(@Param("userId") Long userId, @Param("date") LocalDate date);

    boolean existsByHabitIdAndLogDate(Long habitId, LocalDate date);

    @Modifying
    @Transactional
    @Query("DELETE FROM HabitLog hl WHERE hl.habit.id IN (SELECT h.id FROM Habit h WHERE h.user.id = :userId)")
    void deleteAllByUserId(@Param("userId") Long userId);
}
