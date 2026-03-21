package com.neuroguardian.backend.wellness;

import com.neuroguardian.backend.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/wellness")
@RequiredArgsConstructor
public class WellnessController {

    private final WellnessService wellnessService;

    @PostMapping("/mood")
    public ResponseEntity<MoodEntry> logMood(
            @AuthenticationPrincipal User user,
            @RequestBody MoodRequest request) {
        return ResponseEntity.ok(wellnessService.saveMood(user, request.getScore(), request.getEnergy(), request.getNote()));
    }

    @PostMapping("/stress")
    public ResponseEntity<StressLog> logStress(
            @AuthenticationPrincipal User user,
            @RequestBody StressRequest request) {
        return ResponseEntity.ok(wellnessService.saveStress(user, request.getLevel(), request.getTriggers()));
    }

    @GetMapping("/history/mood")
    public ResponseEntity<List<MoodEntry>> getMoodHistory(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(wellnessService.getMoodHistory(user.getId()));
    }

    @GetMapping("/history/stress")
    public ResponseEntity<List<StressLog>> getStressHistory(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(wellnessService.getStressHistory(user.getId()));
    }
}
