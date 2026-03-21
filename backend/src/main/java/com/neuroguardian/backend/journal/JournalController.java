package com.neuroguardian.backend.journal;

import com.neuroguardian.backend.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/journals")
@RequiredArgsConstructor
public class JournalController {

    private final JournalService journalService;

    @PostMapping
    public ResponseEntity<JournalEntry> createEntry(
            @AuthenticationPrincipal User user,
            @RequestBody JournalRequest request
    ) {
        return ResponseEntity.ok(journalService.saveEntry(user, request.getContent(), request.getMoodTag()));
    }

    @GetMapping
    public ResponseEntity<List<JournalEntry>> getEntries(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(journalService.getUserJournals(user.getId()));
    }
}
