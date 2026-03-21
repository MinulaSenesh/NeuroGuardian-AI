package com.neuroguardian.backend.wellness;

import lombok.Data;

@Data
public class StressRequest {
    private int level;
    private String triggers;
}
