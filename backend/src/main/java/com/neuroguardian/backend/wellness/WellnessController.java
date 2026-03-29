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
    private final RiskService riskService;

    @PostMapping("/mood")
    public ResponseEntity<MoodEntry> logMood(
            @AuthenticationPrincipal User user,
            @RequestBody MoodRequest request) {
        MoodEntry entry = wellnessService.saveMood(user, request.getScore(), request.getEnergy(), request.getNote());
        riskService.generatePredictionAsync(user);
        return ResponseEntity.ok(entry);
    }

    @PostMapping("/stress")
    public ResponseEntity<StressLog> logStress(
            @AuthenticationPrincipal User user,
            @RequestBody StressRequest request) {
        StressLog logEntry = wellnessService.saveStress(user, request.getLevel(), request.getTriggers());
        riskService.generatePredictionAsync(user);
        return ResponseEntity.ok(logEntry);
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
