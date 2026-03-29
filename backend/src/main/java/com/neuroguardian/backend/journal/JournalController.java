package com.neuroguardian.backend.journal;

import com.neuroguardian.backend.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import com.neuroguardian.backend.wellness.RiskService;

@RestController
@RequestMapping("/api/v1/journals")
@RequiredArgsConstructor
public class JournalController {

    private final JournalService journalService;
    private final RiskService riskService;

    @PostMapping
    public ResponseEntity<JournalEntry> createEntry(
            @AuthenticationPrincipal User user,
            @RequestBody JournalRequest request
    ) {
        JournalEntry entry = journalService.saveEntry(user, request.getContent(), request.getMoodTag());
        riskService.generatePredictionAsync(user);
        return ResponseEntity.ok(entry);
    }

    @GetMapping
    public ResponseEntity<List<JournalEntry>> getEntries(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(journalService.getUserJournals(user.getId()));
    }
}
