package com.neuroguardian.backend.ai.chat;

import lombok.Data;

@Data
public class ChatRequest {
    private String content;
    private String mode; // Friend, Coach, Calm, Focus
}
