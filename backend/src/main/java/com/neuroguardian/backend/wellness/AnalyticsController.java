package com.neuroguardian.backend.wellness;

import com.neuroguardian.backend.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final RiskService riskService;

    @GetMapping("/prediction")
    public ResponseEntity<Map<String, Object>> getLatestPrediction(@AuthenticationPrincipal User user) {
        RiskPrediction prediction = riskService.getLatestPrediction(user.getId());
        if (prediction == null) {
            prediction = riskService.generatePrediction(user);
        }
        if (prediction == null) {
            Map<String, Object> empty = new HashMap<>();
            empty.put("wellnessScore", 70);
            empty.put("burnoutRisk", "LOW");
            empty.put("focusDropRisk", "MEDIUM");
            empty.put("AIExplanation", "Log more data for AI analysis.");
            return ResponseEntity.ok(empty);
        }
        return ResponseEntity.ok(toDto(prediction));
    }

    // Force fresh AI analysis
    @PostMapping("/refresh")
    public ResponseEntity<Map<String, Object>> refreshPrediction(@AuthenticationPrincipal User user) {
        RiskPrediction prediction = riskService.refreshPrediction(user);
        if (prediction == null) {
            Map<String, Object> empty = new HashMap<>();
            empty.put("wellnessScore", 70);
            empty.put("burnoutRisk", "LOW");
            empty.put("focusDropRisk", "MEDIUM");
            empty.put("AIExplanation", "Log more data for AI analysis.");
            return ResponseEntity.ok(empty);
        }
        return ResponseEntity.ok(toDto(prediction));
    }

    private Map<String, Object> toDto(RiskPrediction p) {
        Map<String, Object> dto = new HashMap<>();
        dto.put("id", p.getId());
        dto.put("wellnessScore", p.getWellnessScore());
        dto.put("burnoutRisk", p.getBurnoutRisk());
        dto.put("focusDropRisk", p.getFocusDropRisk());
        dto.put("AIExplanation", p.getAIExplanation());
        dto.put("timestamp", p.getTimestamp());
        return dto;
    }
}
