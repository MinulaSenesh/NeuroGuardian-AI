package com.neuroguardian.backend.ai.chat;

import org.springframework.web.client.RestTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.HttpStatusCodeException;
import java.util.*;

public class GeminiProvider implements AiProvider {

    private final RestTemplate restTemplate;
    private final String apiKey;

    public GeminiProvider(RestTemplate restTemplate, String apiKey) {
        this.restTemplate = restTemplate;
        this.apiKey = apiKey;
    }

    @Override
    public String generateResponse(String systemPrompt, List<Map<String, String>> history, String userMessage) {
        if (apiKey == null || apiKey.isBlank()) {
            System.err.println("=== GeminiProvider ERROR: API Key is missing ===");
            return null;
        }

        // Using gemini-2.0-flash as it is more stable than the experimental 2.5/3.0 previews
        String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + apiKey;

        try {
            Map<String, Object> request = new HashMap<>();
            
            // 1. Set System Instruction (Official Gemini 1.5 way)
            Map<String, Object> systemInstruction = new HashMap<>();
            systemInstruction.put("parts", List.of(Map.of("text", systemPrompt)));
            request.put("system_instruction", systemInstruction);

            // 2. Build Contents (History + User Message)
            List<Map<String, Object>> contents = new ArrayList<>();

            // Add history
            for (Map<String, String> msg : history) {
                contents.add(Map.of(
                    "role", msg.get("role").equals("assistant") ? "model" : "user",
                    "parts", List.of(Map.of("text", msg.get("content")))
                ));
            }

            // Add current message
            contents.add(Map.of("role", "user", "parts", List.of(Map.of("text", userMessage))));

            request.put("contents", contents);

            @SuppressWarnings("unchecked")
            ResponseEntity<Map> responseEntity = restTemplate.postForEntity(url, request, Map.class);
            Map<String, Object> response = responseEntity.getBody();

            if (response != null && response.containsKey("candidates")) {
                List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
                if (!candidates.isEmpty()) {
                    Map<String, Object> candidate = candidates.get(0);
                    Map<String, Object> content = (Map<String, Object>) candidate.get("content");
                    if (content != null && content.containsKey("parts")) {
                        List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
                        if (!parts.isEmpty()) {
                            String text = (String) parts.get(0).get("text");
                            if (text != null) return text;
                        }
                    }
                }
            } else {
                System.err.println("=== GeminiProvider returned unexpected structure: " + response + " ===");
            }
        } catch (HttpStatusCodeException e) {
            System.err.println("=== Gemini API ERROR (" + e.getStatusCode() + "): " + e.getResponseBodyAsString() + " ===");
        } catch (Exception e) {
            System.err.println("=== GeminiProvider Exception: " + e.getMessage() + " ===");
        }
        return null;
    }

    @Override
    public String getName() {
        return "Google Gemini (Flash)";
    }
}
