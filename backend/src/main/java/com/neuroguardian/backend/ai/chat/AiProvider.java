package com.neuroguardian.backend.ai.chat;

import java.util.List;
import java.util.Map;

public interface AiProvider {
    String generateResponse(String systemPrompt, List<Map<String, String>> history, String userMessage);
    String getName();
}
