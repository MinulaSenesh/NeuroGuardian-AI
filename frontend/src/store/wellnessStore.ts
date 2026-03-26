"use client";

import { create } from 'zustand';

export interface MoodEntry {
  id: number;
  score: number;
  energy: number;
  note?: string;
  timestamp: string;
}

export interface StressLog {
  id: number;
  level: number;
  triggers?: string;
  timestamp: string;
}

interface WellnessState {
  moodHistory: MoodEntry[];
  stressHistory: StressLog[];
  setMoodHistory: (history: MoodEntry[]) => void;
  setStressHistory: (history: StressLog[]) => void;
}

export const useWellnessStore = create<WellnessState>((set) => ({
  moodHistory: [],
  stressHistory: [],
  setMoodHistory: (history) => set({ moodHistory: history }),
  setStressHistory: (history) => set({ stressHistory: history }),
}));
