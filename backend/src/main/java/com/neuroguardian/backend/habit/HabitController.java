package com.neuroguardian.backend.habit;

import com.neuroguardian.backend.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/habits")
@RequiredArgsConstructor
public class HabitController {

    private final HabitService habitService;

    @PostMapping
    public ResponseEntity<HabitLog> logHabit(
            @AuthenticationPrincipal User user,
            @RequestBody HabitRequest request
    ) {
        return ResponseEntity.ok(habitService.logHabit(user, request.getHabitName(), request.isCompleted()));
    }

    @GetMapping
    public ResponseEntity<List<HabitLog>> getDailyHabits(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(habitService.getDailyHabits(user.getId()));
    }
}
