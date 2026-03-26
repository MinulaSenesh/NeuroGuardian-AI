package com.neuroguardian.backend.journal;

import com.neuroguardian.backend.ai.chat.ChatSentimentAnalyzer;
import com.neuroguardian.backend.common.AIClient;

import com.neuroguardian.backend.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class JournalService {

    private final JournalRepository journalRepository;
    private final AIClient aiClient;
    private final ChatSentimentAnalyzer sentimentAnalyzer;

    public JournalEntry saveEntry(User user, String content, String moodTag) {
        JournalEntry entry = JournalEntry.builder()
                .user(user)
                .content(content)
                .moodTag(moodTag)
                .build();
        
        try {
            Map<String, Object> aiResponse = aiClient.analyzeSentiment(content);
            if (aiResponse != null) {
                entry.setSentimentLabel((String) aiResponse.get("label"));
                entry.setSentimentScore((Double) aiResponse.get("score"));
            }
        } catch (Exception e) {
            // Log and fallback
            entry.setSentimentLabel("neutral");
        }

        // Extract mood/energy/stress from journal content and update wellness charts
        sentimentAnalyzer.analyzeAndSave(user, content);
        
        return journalRepository.save(entry);
    }


    public List<JournalEntry> getUserJournals(Long userId) {
        return journalRepository.findAllByUserIdOrderByTimestampDesc(userId);
    }
}
