package com.neuroguardian.backend.habits;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

public interface HabitRepository extends JpaRepository<Habit, Long> {

    @Query("SELECT h FROM Habit h WHERE h.user.id = :userId AND h.active = true ORDER BY h.createdAt ASC")
    List<Habit> findActiveHabitsByUserId(@Param("userId") Long userId);

    @Modifying
    @Transactional
    void deleteAllByUserId(Long userId);
}
