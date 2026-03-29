package com.neuroguardian.backend.ai.chat;

import com.neuroguardian.backend.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.stream.Collectors;
import com.neuroguardian.backend.wellness.RiskService;

@RestController
@RequestMapping("/api/v1/ai/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;
    private final RiskService riskService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> sendMessage(
            @AuthenticationPrincipal User user,
            @RequestBody ChatRequest request
    ) {
        chatService.saveMessage(user, request.getContent(), false);
        String aiReply = chatService.getAiResponse(user, request.getContent(), request.getMode());
        ChatMessage aiMessage = chatService.saveMessage(user, aiReply, true);
        riskService.generatePredictionAsync(user);
        return ResponseEntity.ok(toDto(aiMessage));
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getHistory(
            @AuthenticationPrincipal User user
    ) {
        List<ChatMessage> messages = chatService.getChatHistory(user.getId());
        List<Map<String, Object>> dtos = messages.stream()
            .map(this::toDto)
            .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @DeleteMapping
    public ResponseEntity<Map<String, String>> clearHistory(
            @AuthenticationPrincipal User user
    ) {
        chatService.clearChatHistory(user.getId());
        return ResponseEntity.ok(Map.of("status", "cleared"));
    }

    // Return clean DTO without circular user references
    private Map<String, Object> toDto(ChatMessage msg) {
        Map<String, Object> dto = new HashMap<>();
        dto.put("id", msg.getId());
        dto.put("content", msg.getContent());
        dto.put("ai", msg.isAi());
        dto.put("timestamp", msg.getTimestamp());
        return dto;
    }
}
