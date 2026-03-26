package com.neuroguardian.backend.ai.chat;

import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;
import java.util.*;
import lombok.extern.slf4j.Slf4j;

@Slf4j
public class GroqProvider implements AiProvider {

    private final RestTemplate restTemplate;
    private final String apiKey;
    private final String model;

    public GroqProvider(RestTemplate restTemplate, String apiKey, String model) {
        this.restTemplate = restTemplate;
        this.apiKey = apiKey;
        this.model = model;
    }

    @Override
    public String generateResponse(String systemPrompt, List<Map<String, String>> history, String userMessage) {
        if (apiKey == null || apiKey.isBlank()) {
            log.error("GroqProvider ERROR: API Key is missing");
            return null;
        }

        String url = "https://api.groq.com/openai/v1/chat/completions";

        // Build messages array: system + history + user
        List<Map<String, String>> messages = new ArrayList<>();

        Map<String, String> systemMsg = new HashMap<>();
        systemMsg.put("role", "system");
        systemMsg.put("content", systemPrompt);
        messages.add(systemMsg);

        messages.addAll(history);

        Map<String, String> userMsg = new HashMap<>();
        userMsg.put("role", "user");
        userMsg.put("content", userMessage);
        messages.add(userMsg);

        // Build request body
        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", model);
        requestBody.put("messages", messages);
        requestBody.put("temperature", 0.7);
        requestBody.put("max_tokens", 300);

        // Build headers with Bearer auth
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("Authorization", "Bearer " + apiKey);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        int maxRetries = 3;
        int delayMs = 1000;

        for (int attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                @SuppressWarnings("unchecked")
                ResponseEntity<Map> responseEntity = restTemplate.exchange(
                    url, HttpMethod.POST, entity, Map.class);
    
                Map<String, Object> response = responseEntity.getBody();
                
                log.info("GroqProvider response status: {}", responseEntity.getStatusCode());
    
                if (response != null && response.containsKey("choices")) {
                    @SuppressWarnings("unchecked")
                    List<Map<String, Object>> choices = (List<Map<String, Object>>) response.get("choices");
                    if (!choices.isEmpty()) {
                        Map<String, Object> choice = choices.get(0);
                        @SuppressWarnings("unchecked")
                        Map<String, Object> message = (Map<String, Object>) choice.get("message");
                        if (message != null && message.containsKey("content")) {
                            String content = (String) message.get("content");
                            log.info("GroqProvider got response: {}...", content.substring(0, Math.min(80, content.length())));
                            return content;
                        }
                    }
                } else {
                    log.error("GroqProvider: Unexpected response structure: {}", response);
                }
                break; // Exit loop if successful but couldn't parse properly
            } catch (HttpStatusCodeException e) {
                log.error("Groq API Http ERROR ({}) on attempt {}: {}", e.getStatusCode(), attempt, e.getResponseBodyAsString());
                if (e.getStatusCode().value() == 429 && attempt < maxRetries) {
                    log.warn("Rate limited (429). Retrying in {}ms...", delayMs);
                    try { Thread.sleep(delayMs); } catch (InterruptedException ie) { Thread.currentThread().interrupt(); }
                    delayMs *= 2; // Exponential backoff
                } else {
                    break; // Don't retry non-429 (like 401 Unauthorized or 400 Bad Request)
                }
            } catch (Exception e) {
                log.error("GroqProvider Exception on attempt {}: {}", attempt, e.getMessage(), e);
                if (attempt < maxRetries) {
                    log.warn("Network error. Retrying in {}ms...", delayMs);
                    try { Thread.sleep(delayMs); } catch (InterruptedException ie) { Thread.currentThread().interrupt(); }
                    delayMs *= 2;
                } else {
                    break;
                }
            }
        }
        return null;
    }

    @Override
    public String getName() {
        return "Groq (" + model + ")";
    }
}
