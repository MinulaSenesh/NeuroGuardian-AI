package com.neuroguardian.backend.common;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import java.util.Map;
import java.util.List;

@Component
public class AIClient {

    private final RestTemplate restTemplate;
    private final String aiServiceUrl;

    public AIClient(RestTemplateBuilder builder, @Value("${ai.service.url:http://localhost:8000}") String aiServiceUrl) {
        this.restTemplate = builder
            .setConnectTimeout(java.time.Duration.ofSeconds(5))
            .setReadTimeout(java.time.Duration.ofSeconds(15))
            .build();
        this.aiServiceUrl = aiServiceUrl;
    }

    public Map<String, Object> analyzeSentiment(String text) {
        try {
            String url = aiServiceUrl + "/ai/sentiment/analyze";
            Map<String, String> request = Map.of("text", text);
            @SuppressWarnings("unchecked")
            Map<String, Object> result = restTemplate.postForObject(url, request, Map.class);
            return result != null ? result : Map.of("sentiment", "neutral", "score", 0.5);
        } catch (Exception e) {
            System.err.println("AI Sentiment Service Error: " + e.getMessage());
            return Map.of("sentiment", "neutral", "score", 0.5, "error", true);
        }
    }

    public Map<String, Object> calculateWellnessScore(List<Integer> moods, List<Integer> sleep, List<Integer> stress) {
        try {
            String url = aiServiceUrl + "/ai/wellness/score";
            Map<String, Object> request = Map.of(
                "mood_history", moods,
                "sleep_quality", sleep,
                "stress_levels", stress
            );
            @SuppressWarnings("unchecked")
            Map<String, Object> result = restTemplate.postForObject(url, request, Map.class);
            return result != null ? result : Map.of("wellness_score", 70, "status", "stable");
        } catch (Exception e) {
            System.err.println("AI Wellness Service Error: " + e.getMessage());
            return Map.of("wellness_score", 70, "status", "stable", "error", true);
        }
    }
}
