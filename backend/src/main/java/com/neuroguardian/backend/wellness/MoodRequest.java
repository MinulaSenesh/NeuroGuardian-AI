package com.neuroguardian.backend.wellness;

import lombok.Data;

@Data
public class MoodRequest {
    private int score;
    private int energy;
    private String note;
}
