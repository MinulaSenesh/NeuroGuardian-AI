package com.neuroguardian.backend.habit;

import lombok.Data;

@Data
public class HabitRequest {
    private String habitName;
    private boolean completed;
}
