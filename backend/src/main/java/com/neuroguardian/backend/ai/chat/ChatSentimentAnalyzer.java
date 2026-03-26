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
import java.util.List;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
public class ChatSentimentAnalyzer {

    private final WellnessService wellnessService;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final AiProvider aiProvider;

    public ChatSentimentAnalyzer(
            WellnessService wellnessService,
            RestTemplateBuilder builder,
            ObjectMapper objectMapper,
            @Value("${ai.provider:ollama}") String providerType,
            @Value("${ollama.url:http://localhost:11434}") String ollamaUrl,
            @Value("${ollama.model:mistral}") String ollamaModel,
            @Value("${google.gemini.api-key:}") String geminiApiKey,
            @Value("${groq.api-key:}") String groqApiKey,
            @Value("${groq.model:llama-3.1-8b-instant}") String groqModel
    ) {
        this.wellnessService = wellnessService;
        this.objectMapper = objectMapper;
        this.restTemplate = builder
            .setConnectTimeout(Duration.ofSeconds(30))
            .setReadTimeout(Duration.ofSeconds(120))
            .build();
        
        if ("gemini".equalsIgnoreCase(providerType)) {
            this.aiProvider = new GeminiProvider(this.restTemplate, geminiApiKey);
        } else if ("groq".equalsIgnoreCase(providerType)) {
            this.aiProvider = new GroqProvider(this.restTemplate, groqApiKey, groqModel);
        } else {
            this.aiProvider = new OllamaProvider(this.restTemplate, ollamaUrl, ollamaModel);
        }
    }

    @Async
    public void analyzeAndSave(User user, String userMessage) {
        if (userMessage == null || userMessage.trim().isEmpty() || userMessage.length() < 2) {
            return; // Skip empty messages
        }

        try {
            String prompt = "You are a wellness data extractor. Extract these psychological metrics from the user's message: \n" +
                "1. mood_score (1 to 5, where 1 is very depressed/sad, 3 is neutral/okay, 5 is very happy/energized). \n" +
                "2. energy_level (1 to 5, where 1 is exhausted/drained, 3 is normal, 5 is very energetic/pumped). \n" +
                "3. stress_level (1 to 10, where 1 is completely relaxed, 10 is severely stressed/anxious). \n" +
                "4. triggers (a short 1-3 word phrase describing what is causing stress, or an empty string if none). \n" +
                "If the message is neutral, return mood_score: 3, energy_level: 3, and stress_level: 2. \n" +
                "RETURN ONLY RAW JSON. Do not include markdown blocks, explanation, or anything else. \n" +
                "Example format: {\"mood_score\": 3, \"energy_level\": 4, \"stress_level\": 5, \"triggers\": \"work deadlines\"}";

            String reply = aiProvider.generateResponse(prompt, List.of(), userMessage);

            if (reply != null) {
                // Extract just the JSON block in case the LLM adds conversational text
                int startIdx = reply.indexOf('{');
                int endIdx = reply.lastIndexOf('}');
                
                if (startIdx >= 0 && endIdx >= startIdx) {
                    reply = reply.substring(startIdx, endIdx + 1);
                    
                    JsonNode json = objectMapper.readTree(reply);
                    int moodScore = json.has("mood_score") ? json.get("mood_score").asInt() : 3;
                    int energyLevel = json.has("energy_level") ? json.get("energy_level").asInt() : 3;
                    int stressLevel = json.has("stress_level") ? json.get("stress_level").asInt() : 2;
                    String triggers = json.has("triggers") ? json.get("triggers").asText() : "";

                    // Validate ranges
                    moodScore = Math.max(1, Math.min(5, moodScore));
                    energyLevel = Math.max(1, Math.min(5, energyLevel));
                    stressLevel = Math.max(1, Math.min(10, stressLevel));

                    // Save to database with dynamic energy
                    wellnessService.saveMood(user, moodScore, energyLevel, "Extracted from AI chat");
                    wellnessService.saveStress(user, stressLevel, triggers);

                    log.info("SentimentAnalyzer: mood={} energy={} stress={} triggers={}", moodScore, energyLevel, stressLevel, triggers);
                } else {
                    log.error("ChatSentimentAnalyzer failed to find JSON: {}", reply);
                }
            }
        } catch (Exception e) {
            log.error("ChatSentimentAnalyzer ERROR: {}", e.getMessage(), e);
        }
    }
}
