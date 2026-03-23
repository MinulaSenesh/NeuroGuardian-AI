package com.neuroguardian.backend.ai.chat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.neuroguardian.backend.user.User;
import com.neuroguardian.backend.wellness.WellnessService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.Duration;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ChatSentimentAnalyzer {

    private final WellnessService wellnessService;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final String ollamaUrl;
    private final String ollamaModel;

    public ChatSentimentAnalyzer(
            WellnessService wellnessService,
            RestTemplateBuilder builder,
            ObjectMapper objectMapper,
            @Value("${ollama.url:http://localhost:11434}") String ollamaUrl,
            @Value("${ollama.model:mistral}") String ollamaModel
    ) {
        this.wellnessService = wellnessService;
        this.objectMapper = objectMapper;
        this.restTemplate = builder
            .setConnectTimeout(Duration.ofSeconds(30))
            .setReadTimeout(Duration.ofSeconds(120))
            .build();
        this.ollamaUrl = ollamaUrl;
        this.ollamaModel = ollamaModel;
    }

    @Async
    public void analyzeAndSave(User user, String userMessage) {
        if (userMessage == null || userMessage.trim().isEmpty() || userMessage.length() < 2) {
            return; // Skip empty messages
        }

        try {
            Map<String, Object> request = new HashMap<>();
            request.put("model", ollamaModel);
            request.put("stream", false);

            Map<String, Object> options = new HashMap<>();
            options.put("temperature", 0.1); // Keep it deterministic
            request.put("options", options);

            String prompt = "You are a wellness data extractor. Extract two psychological metrics from the user's message: \n" +
                "1. mood_score (1 to 5, where 1 is very depressed/sad, 3 is neutral/okay, 5 is very happy/energized). \n" +
                "2. stress_level (1 to 10, where 1 is completely relaxed, 10 is severely stressed/anxious). \n" +
                "3. triggers (a short 1-3 word phrase describing what is causing stress, or an empty string if none). \n" +
                "If the message is neutral, return mood_score: 3 and stress_level: 2. \n" +
                "RETURN ONLY RAW JSON. Do not include markdown blocks, explanation, or anything else. \n" +
                "Example format: {\"mood_score\": 3, \"stress_level\": 5, \"triggers\": \"work deadlines\"}";

            request.put("messages", List.of(
                Map.of("role", "system", "content", prompt),
                Map.of("role", "user", "content", userMessage)
            ));

            @SuppressWarnings("unchecked")
            Map<String, Object> response = restTemplate.postForObject(ollamaUrl + "/api/chat", request, Map.class);

            if (response != null && response.containsKey("message")) {
                @SuppressWarnings("unchecked")
                Map<String, String> msgResponse = (Map<String, String>) response.get("message");
                String reply = msgResponse.get("content");
                
                if (reply != null) {
                    // Extract just the JSON block in case Mistral adds conversational text
                    int startIdx = reply.indexOf('{');
                    int endIdx = reply.lastIndexOf('}');
                    
                    if (startIdx >= 0 && endIdx >= startIdx) {
                        reply = reply.substring(startIdx, endIdx + 1);
                        
                        JsonNode json = objectMapper.readTree(reply);
                        int moodScore = json.has("mood_score") ? json.get("mood_score").asInt() : 3;
                        int stressLevel = json.has("stress_level") ? json.get("stress_level").asInt() : 2;
                        String triggers = json.has("triggers") ? json.get("triggers").asText() : "";

                        // Validate ranges
                        moodScore = Math.max(1, Math.min(5, moodScore));
                        stressLevel = Math.max(1, Math.min(10, stressLevel));

                        // Save to database
                        // Save to database continuously so charts always update
                        wellnessService.saveMood(user, moodScore, 3, "Extracted from AI chat");
                        wellnessService.saveStress(user, stressLevel, triggers);
                    } else {
                        System.err.println("=== ChatSentimentAnalyzer failed to find JSON: " + reply + " ===");
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("=== ChatSentimentAnalyzer ERROR: " + e.getMessage() + " ===");
        }
    }
}
