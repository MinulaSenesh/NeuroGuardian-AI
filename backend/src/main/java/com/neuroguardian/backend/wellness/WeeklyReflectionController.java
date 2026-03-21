package com.neuroguardian.backend.wellness;

import com.neuroguardian.backend.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/wellness/reflection")
@RequiredArgsConstructor
public class WeeklyReflectionController {

    private final WeeklyReflectionService weeklyReflectionService;

    @PostMapping
    public ResponseEntity<WeeklyReflection> saveReflection(
            @AuthenticationPrincipal User user,
            @RequestBody WeeklyReflection reflection
    ) {
        return ResponseEntity.ok(weeklyReflectionService.saveReflection(user, reflection));
    }

    @GetMapping
    public ResponseEntity<List<WeeklyReflection>> getHistory(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(weeklyReflectionService.getHistory(user.getId()));
    }
}
