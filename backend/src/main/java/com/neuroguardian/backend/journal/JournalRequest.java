package com.neuroguardian.backend.journal;

import lombok.Data;

@Data
public class JournalRequest {
    private String content;
    private String moodTag;
}
