package com.neuroguardian.backend.ai.chat;
public class ChatRequest {
    private String content;
    private String mode;
    public String getContent() { return content; }
    public void setContent(String c) { this.content = c; }
    public String getMode() { return mode; }
    public void setMode(String m) { this.mode = m; }
}