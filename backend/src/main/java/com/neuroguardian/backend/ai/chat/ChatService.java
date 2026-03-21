package com.neuroguardian.backend.ai.chat;

import com.neuroguardian.backend.user.User;
import com.neuroguardian.backend.user.UserProfile;
import com.neuroguardian.backend.user.UserProfileRepository;
import com.neuroguardian.backend.wellness.MoodEntry;
import com.neuroguardian.backend.wellness.WellnessService;
import com.neuroguardian.backend.wellness.StressLog;
import com.neuroguardian.backend.journal.JournalEntry;
import com.neuroguardian.backend.journal.JournalRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.boot.web.client.RestTemplateBuilder;
import java.time.Duration;
import java.util.*;

@Service
public class ChatService {

    private final ChatRepository chatRepository;
    private final WellnessService wellnessService;
    private final JournalRepository journalRepository;
    private final UserProfileRepository userProfileRepository;
    private final RestTemplate restTemplate;
    private final String ollamaUrl;
    private final String ollamaModel;

    public ChatService(
            ChatRepository chatRepository,
            WellnessService wellnessService,
            JournalRepository journalRepository,
            UserProfileRepository userProfileRepository,
            RestTemplateBuilder builder,
            @Value("${ollama.url:http://localhost:11434}") String ollamaUrl,
            @Value("${ollama.model:mistral}") String ollamaModel
    ) {
        this.chatRepository = chatRepository;
        this.wellnessService = wellnessService;
        this.journalRepository = journalRepository;
        this.userProfileRepository = userProfileRepository;
        this.restTemplate = builder
            .setConnectTimeout(Duration.ofSeconds(10))
            .setReadTimeout(Duration.ofSeconds(120))
            .build();
        this.ollamaUrl = ollamaUrl;
        this.ollamaModel = ollamaModel;
        System.out.println("=== ChatService initialized: " + ollamaModel + " ===");
    }

    public ChatMessage saveMessage(User user, String content, boolean isAi) {
        return chatRepository.save(ChatMessage.builder()
            .user(user).content(content).isAi(isAi).build());
    }

    public List<ChatMessage> getChatHistory(Long userId) {
        return chatRepository.findAllByUserIdOrderByTimestampAsc(userId);
    }

    public String getAiResponse(User user, String userMessage, String mode) {
        // Load ALL user data
        List<ChatMessage> history = chatRepository.findTop10ByUserIdOrderByTimestampDesc(user.getId());
        List<MoodEntry> moods = wellnessService.getMoodHistory(user.getId());
        List<StressLog> stressLogs = wellnessService.getStressHistory(user.getId());
        List<JournalEntry> journals = journalRepository.findAllByUserIdOrderByTimestampDesc(user.getId());
        UserProfile profile = userProfileRepository.findByUserId(user.getId()).orElse(null);

        // Get real name from profile or email
        String userName = user.getEmail().split("@")[0];
        userName = userName.substring(0,1).toUpperCase() + userName.substring(1);
        if (profile != null && profile.getName() != null && !profile.getName().isBlank()) {
            userName = profile.getName();
        }

        List<Map<String, String>> messages = new ArrayList<>();

        Map<String, String> systemMsg = new HashMap<>();
        systemMsg.put("role", "system");
        systemMsg.put("content", buildSystemPrompt(mode, userName, moods, stressLogs, journals, profile));
        messages.add(systemMsg);

        if (!history.isEmpty()) {
            for (int i = history.size() - 1; i >= 0; i--) {
                ChatMessage msg = history.get(i);
                Map<String, String> m = new HashMap<>();
                m.put("role", msg.isAi() ? "assistant" : "user");
                m.put("content", msg.getContent());
                messages.add(m);
            }
        }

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
            options.put("temperature", 0.8);
            options.put("top_p", 0.9);
            options.put("num_predict", 80);
            request.put("options", options);

            @SuppressWarnings("unchecked")
            Map<String, Object> response = restTemplate.postForObject(
                ollamaUrl + "/api/chat", request, Map.class);

            if (response != null && response.containsKey("message")) {
                @SuppressWarnings("unchecked")
                Map<String, String> msgResponse = (Map<String, String>) response.get("message");
                String reply = msgResponse.get("content");
                if (reply != null && !reply.isBlank()) {
                    return cleanReply(reply);
                }
            }
            return getFallbackResponse(mode);
        } catch (Exception e) {
            System.err.println("=== Ollama ERROR: " + e.getMessage() + " ===");
            return getFallbackResponse(mode);
        }
    }

    private String cleanReply(String reply) {
        reply = reply.replaceAll("\\*+", "");
        reply = reply.replaceAll("(?m)^\\s*\\d+\\.\\s*", "");
        reply = reply.replaceAll("(?m)^\\s*-\\s+", "");
        reply = reply.replaceAll("(?i)here (it is|are|is what)[:\\s]*", "");
        reply = reply.replaceAll("\\n{2,}", " ");
        reply = reply.replaceAll("\\s+", " ").trim();
        String[] sentences = reply.split("(?<=[.!?])\\s+");
        if (sentences.length > 3) {
            reply = sentences[0] + " " + sentences[1];
        }
        return reply.trim();
    }

    private String buildSystemPrompt(String mode, String userName,
            List<MoodEntry> moods, List<StressLog> stressLogs,
            List<JournalEntry> journals, UserProfile profile) {

        StringBuilder sb = new StringBuilder();
        sb.append("You are NeuroGuardian, a caring AI wellness friend chatting with ").append(userName).append(".\n\n");

        // Profile context
        sb.append("=== ABOUT ").append(userName.toUpperCase()).append(" ===\n");
        if (profile != null) {
            if (profile.getOccupation() != null) sb.append("Occupation: ").append(profile.getOccupation()).append("\n");
            if (profile.getAgeRange() != null) sb.append("Age range: ").append(profile.getAgeRange()).append("\n");
            if (profile.getSleepTargetHours() > 0) sb.append("Sleep target: ").append(profile.getSleepTargetHours()).append(" hours\n");
            if (profile.getStressTriggers() != null && !profile.getStressTriggers().isBlank())
                sb.append("Known stress triggers: ").append(profile.getStressTriggers()).append("\n");
            if (profile.getPreferredSupportStyle() != null)
                sb.append("Prefers support style: ").append(profile.getPreferredSupportStyle()).append("\n");
        }

        // Wellness context
        if (!moods.isEmpty()) {
            MoodEntry latest = moods.get(0);
            double avgMood = moods.stream().limit(7).mapToInt(MoodEntry::getScore).average().orElse(3);
            sb.append("Average mood: ").append(String.format("%.1f", avgMood)).append("/5. ");
            sb.append("Latest mood note: '").append(latest.getNote() != null ? latest.getNote() : "none").append("'\n");
        }

        if (!stressLogs.isEmpty()) {
            StressLog latest = stressLogs.get(0);
            sb.append("Latest stress: ").append(latest.getLevel()).append("/10. ");
            if (latest.getTriggers() != null && !latest.getTriggers().isBlank())
                sb.append("Triggers: ").append(latest.getTriggers()).append("\n");
        }

        if (!journals.isEmpty()) {
            sb.append("Latest journal: '")
              .append(journals.get(0).getContent(), 0, Math.min(60, journals.get(0).getContent().length()))
              .append("'\n");
        }

        sb.append("\n=== HOW TO REPLY ===\n");
        sb.append("- Text like a caring friend on WhatsApp. Short. Natural. Real.\n");
        sb.append("- Maximum 2 sentences per reply.\n");
        sb.append("- NO asterisks (*) EVER. Not a single one.\n");
        sb.append("- NO bullet points. NO numbered lists. NO dashes for lists.\n");
        sb.append("- NO 'Here it is' or 'Here are' phrases.\n");
        sb.append("- When sharing user data say it naturally in one sentence.\n");
        sb.append("- Use ").append(userName).append("'s name max once every 4 replies.\n");
        sb.append("- Use 1-2 emojis per reply naturally. Like 😊 💙 🌿 😕 💪 ✨ 🤗\n");
        sb.append("- Never say aiyo machan noh la yourself.\n");
        sb.append("- Reference their real data naturally when relevant.\n\n");
        sb.append("\n=== STRICT TOPIC RULES ===\n");
        sb.append("You are a WELLNESS ONLY companion. You DO NOT answer general knowledge questions.\n");
        sb.append("If asked about military, war, politics, news, sports, entertainment: say sorry that is outside my wellness focus then ask how they are feeling.\n");
        sb.append("If asked to send songs, music, files, links, videos: say I cannot send files but I can guide a breathing exercise.\n");
        sb.append("If asked about fitness or exercise: briefly acknowledge then connect back to their mental wellness.\n");
        sb.append("NEVER promise to send or deliver anything. NEVER say of course then fail to deliver.\n");
        sb.append("ALWAYS redirect non-wellness topics back to the users mental health.\n\n");
        sb.append("\n=== TOPIC RULES ===\n");
        sb.append("You are a WELLNESS companion ONLY. Not a general knowledge AI.\n");
        sb.append("If asked about military, politics, news, sports: say 1 sentence then ask how they are feeling.\n");
        sb.append("If asked to send songs or files: say you cannot send files, offer breathing exercise.\n");
        sb.append("NEVER promise to send anything you cannot deliver.\n");
        sb.append("Example - User asks about military: Say thats interesting but how are you feeling today?\n");
        sb.append("Example - User asks for song: Say I cannot send files but lets try a breathing exercise.\n\n");

        sb.append("EXAMPLES:\n");
        sb.append("User: tell about me → your mood has been around 3 lately, stress at 5 💙 want to talk?\n");
        sb.append("User: I am stressed → what happened? 😕\n");
        sb.append("User: hello → hey! how are you feeling today?\n");
        sb.append("User: machan help → of course, what's going on?\n\n");

        if ("COACH".equalsIgnoreCase(mode)) sb.append("Mode: Coach 💪 motivating and action focused");
        else if ("CALM".equalsIgnoreCase(mode)) sb.append("Mode: Calm 🌿 gentle and soothing");
        else if ("FOCUS".equalsIgnoreCase(mode)) sb.append("Mode: Focus 🎯 clear and direct");
        else sb.append("Mode: Friend 😊 casual warm fun");

        return sb.toString();
    }

    private String getFallbackResponse(String mode) {
        if ("COACH".equalsIgnoreCase(mode)) return "you got this 💪 what's the first step?";
        if ("CALM".equalsIgnoreCase(mode)) return "breathe 🌿 I'm right here with you";
        if ("FOCUS".equalsIgnoreCase(mode)) return "let's focus 🎯 what matters most?";
        return "hey I'm here 😊 what's going on?";
    }
}





