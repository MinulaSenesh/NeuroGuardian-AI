package com.neuroguardian.backend.ai.chat;

import org.springframework.web.client.RestTemplate;
import java.util.*;

public class OllamaProvider implements AiProvider {

    private final RestTemplate restTemplate;
    private final String ollamaUrl;
    private final String ollamaModel;

    public OllamaProvider(RestTemplate restTemplate, String ollamaUrl, String ollamaModel) {
        this.restTemplate = restTemplate;
        this.ollamaUrl = ollamaUrl;
        this.ollamaModel = ollamaModel;
    }

    @Override
    public String generateResponse(String systemPrompt, List<Map<String, String>> history, String userMessage) {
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

        try {
            Map<String, Object> request = new HashMap<>();
            request.put("model", ollamaModel);
            request.put("messages", messages);
            request.put("stream", false);

            Map<String, Object> options = new HashMap<>();
            options.put("temperature", 0.7);
            options.put("top_p", 0.9);
            options.put("num_predict", 250);
            options.put("repeat_penalty", 1.3);
            request.put("options", options);

            @SuppressWarnings("unchecked")
            Map<String, Object> response = restTemplate.postForObject(
                ollamaUrl + "/api/chat", request, Map.class);

            if (response != null && response.containsKey("message")) {
                @SuppressWarnings("unchecked")
                Map<String, String> msgResponse = (Map<String, String>) response.get("message");
                return msgResponse.get("content");
            }
        } catch (Exception e) {
            System.err.println("=== OllamaProvider ERROR: " + e.getMessage() + " ===");
        }
        return null;
    }

    @Override
    public String getName() {
        return "Ollama (" + ollamaModel + ")";
    }
}
