package com.neuroguardian.backend.habits;

import com.neuroguardian.backend.auth.JwtService;
import com.neuroguardian.backend.user.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/habits")
public class HabitController {

    private final HabitService habitService;
    private final JwtService jwtService;
    private final UserRepository userRepository;

    public HabitController(HabitService habitService, JwtService jwtService, UserRepository userRepository) {
        this.habitService   = habitService;
        this.jwtService     = jwtService;
        this.userRepository = userRepository;
    }

    private Long getUserId(HttpServletRequest req) {
        String token = req.getHeader("Authorization").substring(7);
        String email = jwtService.extractUsername(token);
        return userRepository.findByEmail(email).orElseThrow().getId();
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getHabits(HttpServletRequest req) {
        return ResponseEntity.ok(habitService.getHabitsWithStreaks(getUserId(req)));
    }

    @PostMapping
    public ResponseEntity<Habit> createHabit(@RequestBody HabitRequest request, HttpServletRequest req) {
        return ResponseEntity.ok(habitService.createHabit(getUserId(req), request));
    }

    @PostMapping("/{id}/log")
    public ResponseEntity<Map<String, Object>> logHabit(@PathVariable Long id, HttpServletRequest req) {
        return ResponseEntity.ok(habitService.logHabit(getUserId(req), id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteHabit(@PathVariable Long id, HttpServletRequest req) {
        habitService.deleteHabit(getUserId(req), id);
        return ResponseEntity.ok().build();
    }
}
