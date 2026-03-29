package com.neuroguardian.backend.wellness;

import com.neuroguardian.backend.ai.chat.*;
import com.neuroguardian.backend.journal.JournalEntry;
import com.neuroguardian.backend.journal.JournalRepository;
import com.neuroguardian.backend.notification.PushNotificationService;
import com.neuroguardian.backend.user.User;
import com.neuroguardian.backend.user.UserProfile;
import com.neuroguardian.backend.user.UserProfileRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Async;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
public class RiskService {

    private final RiskRepository riskRepository;
    private final WellnessService wellnessService;
    private final ChatRepository chatRepository;
    private final JournalRepository journalRepository;
    private final UserProfileRepository userProfileRepository;
    private final AiProvider aiProvider;
    private final SimpMessagingTemplate messagingTemplate;
    private final PushNotificationService pushNotificationService;

    public RiskService(
            RiskRepository riskRepository,
            WellnessService wellnessService,
            ChatRepository chatRepository,
            JournalRepository journalRepository,
            UserProfileRepository userProfileRepository,
            SimpMessagingTemplate messagingTemplate,
            PushNotificationService pushNotificationService,
            RestTemplateBuilder builder,
            @Value("${ai.provider:ollama}") String providerType,
            @Value("${ollama.url:http://localhost:11434}") String ollamaUrl,
            @Value("${ollama.model:mistral}") String ollamaModel,
            @Value("${google.gemini.api-key:}") String geminiApiKey,
            @Value("${groq.api-key:}") String groqApiKey,
            @Value("${groq.model:llama-3.1-8b-instant}") String groqModel
    ) {
        this.riskRepository = riskRepository;
        this.wellnessService = wellnessService;
        this.chatRepository = chatRepository;
        this.journalRepository = journalRepository;
        this.userProfileRepository = userProfileRepository;
        this.messagingTemplate = messagingTemplate;
        this.pushNotificationService = pushNotificationService;

        RestTemplate restTemplate = builder
            .setConnectTimeout(Duration.ofSeconds(10))
            .setReadTimeout(Duration.ofSeconds(120))
            .build();

        if ("gemini".equalsIgnoreCase(providerType)) {
            this.aiProvider = new GeminiProvider(restTemplate, geminiApiKey);
        } else if ("groq".equalsIgnoreCase(providerType)) {
            this.aiProvider = new GroqProvider(restTemplate, groqApiKey, groqModel);
        } else {
            this.aiProvider = new OllamaProvider(restTemplate, ollamaUrl, ollamaModel);
        }
        log.info("RiskService initialized with AI Provider: {}", aiProvider.getName());
    }

    @Async
    public void generatePredictionAsync(User user) {
        log.info("Background AI Analysis triggered for user {}", user.getId());
        RiskPrediction prediction = generatePrediction(user);
        if (prediction != null) {
            Map<String, Object> payload = new HashMap<>();
            payload.put("wellnessScore", prediction.getWellnessScore());
            payload.put("burnoutRisk", prediction.getBurnoutRisk());
            payload.put("focusDropRisk", prediction.getFocusDropRisk());
            payload.put("AIExplanation", prediction.getAIExplanation());
            payload.put("timestamp", prediction.getTimestamp());
            
            // 1. WebSocket broadcast (In-App)
            messagingTemplate.convertAndSend("/topic/wellness/" + user.getId(), payload);
            log.info("WebSocket broadcast sent for user {}: score={}", user.getId(), prediction.getWellnessScore());

            // 2. Push Notification (OS-Level) - only if risk is high
            if ("HIGH".equalsIgnoreCase(prediction.getBurnoutRisk())) {
                pushNotificationService.sendBurnoutAlert(user.getId());
            }
        }
    }

    public RiskPrediction generatePrediction(User user) {
        // 1. Mood data
        List<MoodEntry> moodEntries = wellnessService.getMoodHistory(user.getId());
        List<Integer> moods = moodEntries.stream().limit(10).map(MoodEntry::getScore).collect(Collectors.toList());
        List<Integer> energies = moodEntries.stream().limit(10).map(MoodEntry::getEnergy).collect(Collectors.toList());
        List<String> moodNotes = moodEntries.stream().limit(5)
            .filter(m -> m.getNote() != null && !m.getNote().isBlank())
            .map(MoodEntry::getNote).collect(Collectors.toList());

        // 2. Stress data
        List<StressLog> stressLogs = wellnessService.getStressHistory(user.getId());
        List<Integer> stress = stressLogs.stream().limit(10).map(StressLog::getLevel).collect(Collectors.toList());
        List<String> stressTriggers = stressLogs.stream().limit(5)
            .filter(s -> s.getTriggers() != null && !s.getTriggers().isBlank())
            .map(StressLog::getTriggers).collect(Collectors.toList());

        // 3. Chat messages - user only
        List<ChatMessage> recentChats = chatRepository.findTop10ByUserIdOrderByTimestampDesc(user.getId());
        List<String> userMessages = recentChats.stream()
            .filter(m -> !m.isAi())
            .map(ChatMessage::getContent)
            .collect(Collectors.toList());

        // 4. Journal entries
        List<JournalEntry> journals = journalRepository.findAllByUserIdOrderByTimestampDesc(user.getId());
        List<String> journalContents = journals.stream().limit(5)
            .map(j -> "[" + j.getMoodTag() + "] " + j.getContent().substring(0, Math.min(100, j.getContent().length())))
            .collect(Collectors.toList());

        // 5. User profile
        UserProfile profile = userProfileRepository.findByUserId(user.getId()).orElse(null);

        if (moods.isEmpty() && stress.isEmpty() && userMessages.isEmpty() && journals.isEmpty()) {
            return null;
        }

        try {
            StringBuilder prompt = new StringBuilder();
            prompt.append("You are a mental wellness analyst. Analyze ALL this data and respond ONLY with valid JSON.\n\n");

            // Profile context
            if (profile != null) {
                prompt.append("USER PROFILE:\n");
                if (profile.getName() != null) prompt.append("Name: ").append(profile.getName()).append("\n");
                if (profile.getOccupation() != null) prompt.append("Occupation: ").append(profile.getOccupation()).append("\n");
                if (profile.getStressTriggers() != null) prompt.append("Known triggers: ").append(profile.getStressTriggers()).append("\n");
                if (profile.getSleepTargetHours() > 0) prompt.append("Sleep target: ").append(profile.getSleepTargetHours()).append("h\n");
                prompt.append("\n");
            }

            // Mood analysis
            if (!moods.isEmpty()) {
                double avgMood = moods.stream().mapToInt(i->i).average().orElse(0);
                double avgEnergy = energies.stream().mapToInt(i->i).average().orElse(0);
                prompt.append("MOOD DATA (last ").append(moods.size()).append(" entries):\n");
                prompt.append("Scores (1-5): ").append(moods).append(" | Average: ").append(String.format("%.1f", avgMood)).append("\n");
                prompt.append("Energy (1-5): ").append(energies).append(" | Average: ").append(String.format("%.1f", avgEnergy)).append("\n");
                if (!moodNotes.isEmpty()) {
                    prompt.append("Mood notes: ").append(String.join(" | ", moodNotes)).append("\n");
                }
                prompt.append("\n");
            }

            // Stress analysis
            if (!stress.isEmpty()) {
                double avgStress = stress.stream().mapToInt(i->i).average().orElse(0);
                prompt.append("STRESS DATA (last ").append(stress.size()).append(" entries):\n");
                prompt.append("Levels (1-10): ").append(stress).append(" | Average: ").append(String.format("%.1f", avgStress)).append("\n");
                if (!stressTriggers.isEmpty()) {
                    prompt.append("Triggers: ").append(String.join(" | ", stressTriggers)).append("\n");
                }
                prompt.append("\n");
            }

            // Chat sentiment
            if (!userMessages.isEmpty()) {
                prompt.append("RECENT CHAT MESSAGES (").append(userMessages.size()).append(" messages):\n");
                userMessages.forEach(msg -> prompt.append("- ").append(msg).append("\n"));
                prompt.append("\n");
            }

            // Journal analysis
            if (!journalContents.isEmpty()) {
                prompt.append("JOURNAL ENTRIES (").append(journalContents.size()).append(" entries):\n");
                journalContents.forEach(j -> prompt.append("- ").append(j).append("\n"));
                prompt.append("\n");
            }

            prompt.append("Based on ALL this data including mood patterns, stress triggers, chat sentiment, and journal entries,\n");
            prompt.append("provide a comprehensive wellness analysis. Respond ONLY with this JSON:\n");
            prompt.append("{\n");
            prompt.append("  \"wellness_score\": <0-100>,\n");
            prompt.append("  \"burnout_risk\": \"<LOW|MEDIUM|HIGH>\",\n");
            prompt.append("  \"focus_drop_risk\": \"<LOW|MEDIUM|HIGH>\",\n");
            prompt.append("  \"emotional_state\": \"<one word: Stable|Stressed|Anxious|Grief|Positive|Overwhelmed>\",\n");
            prompt.append("  \"key_concern\": \"<main issue detected in max 5 words>\",\n");
            prompt.append("  \"explanation\": \"<one sentence max 25 words summarizing mental state>\"\n");
            prompt.append("}");

            String systemPrompt = "You are a mental wellness analyst. Respond ONLY with valid JSON. No markdown, no extra text.";

            log.info("Generating comprehensive AI wellness analysis");

            String content = aiProvider.generateResponse(systemPrompt, List.of(), prompt.toString());

            if (content != null && content.contains("{")) {
                int start = content.indexOf("{");
                int end = content.lastIndexOf("}") + 1;
                String json = content.substring(start, end);

                int wellnessScore = extractInt(json, "wellness_score", calculateFallbackScore(moods, stress));
                String burnoutRisk = extractString(json, "burnout_risk", calculateBurnoutRisk(moods, stress));
                String focusRisk = extractString(json, "focus_drop_risk", "MEDIUM");
                String emotionalState = extractString(json, "emotional_state", "Stable");
                String keyConcern = extractString(json, "key_concern", "General wellness monitoring");
                String explanation = extractString(json, "explanation", "Based on your recent activity patterns.");

                log.info("AI Analysis complete: score={} burnout={} emotion={}", wellnessScore, burnoutRisk, emotionalState);

                // Build rich explanation
                String fullExplanation = explanation + " | Emotional state: " + emotionalState +
                    (keyConcern.isBlank() ? "" : " | Key concern: " + keyConcern);

                RiskPrediction prediction = RiskPrediction.builder()
                    .user(user)
                    .wellnessScore(wellnessScore)
                    .burnoutRisk(burnoutRisk)
                    .focusDropRisk(focusRisk)
                    .AIExplanation(fullExplanation)
                    .build();
                return riskRepository.save(prediction);
            }
        } catch (Exception e) {
            log.error("Risk Analysis ERROR: {}", e.getMessage(), e);
        }

        return buildFallbackPrediction(user, moods, stress);
    }

    // Force regenerate fresh prediction
    public RiskPrediction refreshPrediction(User user) {
        return generatePrediction(user);
    }

    private RiskPrediction buildFallbackPrediction(User user, List<Integer> moods, List<Integer> stress) {
        int score = calculateFallbackScore(moods, stress);
        String burnout = calculateBurnoutRisk(moods, stress);
        RiskPrediction prediction = RiskPrediction.builder()
            .user(user)
            .wellnessScore(score)
            .burnoutRisk(burnout)
            .focusDropRisk("MEDIUM")
            .AIExplanation("Based on your mood and stress patterns.")
            .build();
        return riskRepository.save(prediction);
    }

    private int calculateFallbackScore(List<Integer> moods, List<Integer> stress) {
        if (moods.isEmpty() && stress.isEmpty()) return 70;
        double moodAvg = moods.isEmpty() ? 3.0 : moods.stream().mapToInt(i->i).average().orElse(3.0);
        double stressAvg = stress.isEmpty() ? 5.0 : stress.stream().mapToInt(i->i).average().orElse(5.0);
        int moodScore = (int)((moodAvg / 5.0) * 60);
        int stressScore = (int)(((10.0 - stressAvg) / 10.0) * 40);
        return Math.min(100, Math.max(0, moodScore + stressScore));
    }

    private String calculateBurnoutRisk(List<Integer> moods, List<Integer> stress) {
        double moodAvg = moods.isEmpty() ? 3.0 : moods.stream().mapToInt(i->i).average().orElse(3.0);
        double stressAvg = stress.isEmpty() ? 5.0 : stress.stream().mapToInt(i->i).average().orElse(5.0);
        if (moodAvg < 2.5 || stressAvg > 7.5) return "HIGH";
        if (moodAvg < 3.5 || stressAvg > 5.5) return "MEDIUM";
        return "LOW";
    }

    private int extractInt(String json, String key, int defaultVal) {
        try {
            int idx = json.indexOf("\"" + key + "\"");
            if (idx == -1) return defaultVal;
            String sub = json.substring(idx + key.length() + 3);
            String num = sub.replaceAll("[^0-9].*", "").trim();
            return Integer.parseInt(num);
        } catch (Exception e) { return defaultVal; }
    }

    private String extractString(String json, String key, String defaultVal) {
        try {
            int idx = json.indexOf("\"" + key + "\"");
            if (idx == -1) return defaultVal;
            int start = json.indexOf("\"", idx + key.length() + 3) + 1;
            int end = json.indexOf("\"", start);
            return json.substring(start, end);
        } catch (Exception e) { return defaultVal; }
    }

    public RiskPrediction getLatestPrediction(Long userId) {
        return riskRepository.findTopByUserIdOrderByTimestampDesc(userId).orElse(null);
    }
}
