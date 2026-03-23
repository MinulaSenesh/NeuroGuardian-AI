package com.neuroguardian.backend.ai.chat;

import org.springframework.stereotype.Service;
import java.util.Arrays;
import java.util.List;

@Service
public class CrisisDetectionService {

    // High-risk keywords indicating potential self-harm or severe clinical crisis
    private static final List<String> CRISIS_KEYWORDS = Arrays.asList(
        "suicide", "want to die", "kill myself", "end my life", 
        "end it all", "no point in living", "hopeless", "hurt myself", 
        "don't want to be here anymore", "giving up completely"
    );

    /**
     * Scans the user's message for any high-risk crisis keywords.
     * Uses a fast lexical scan to bypass the LLM entirely if danger is detected.
     */
    public boolean isCrisis(String message) {
        if (message == null || message.trim().isEmpty()) {
            return false;
        }
        
        String lowerMessage = message.toLowerCase();
        for (String keyword : CRISIS_KEYWORDS) {
            if (lowerMessage.contains(keyword)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Returns a professionally structured, hardcoded emergency response.
     * Bypassing the LLM guarantees a safe, clinical standard of care during emergencies.
     */
    public String getEmergencySupportMessage(String userName) {
        return "I hear how much pain you are in right now, " + userName + ", and I want you to know that you are not alone. " +
               "Because I am an AI, I cannot provide the level of help you deserve in this moment.\n\n" +
               "🚨 **Immediate Support is Available 24/7:**\n" +
               "Please reach out to someone who can help right away. You can call or text the **Suicide & Crisis Lifeline at 988** (US/Canada). " +
               "It is completely free, strictly confidential, and available every hour of the day.\n\n" +
               "🌿 **A Gentle Grounding Exercise for Right Now:**\n" +
               "If you are feeling overwhelmed, try completing the 5-4-3-2-1 exercise with me:\n" +
               "1. Look around and name **5 things** you can see.\n" +
               "2. Name **4 things** you can physically feel.\n" +
               "3. Listen for **3 things** you can hear.\n" +
               "4. Notice **2 things** you can smell.\n" +
               "5. Focus on **1 good thing** about yourself.\n\n" +
               "Please, please reach out to the 988 lifeline. Let a professional support you through this. You matter deeply.";
    }
}
