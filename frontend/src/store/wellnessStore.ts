"use client";

import { create } from 'zustand';

interface WellnessState {
  moodHistory: any[];
  stressHistory: any[];
  setMoodHistory: (history: any[]) => void;
  setStressHistory: (history: any[]) => void;
}

export const useWellnessStore = create<WellnessState>((set) => ({
  moodHistory: [],
  stressHistory: [],
  setMoodHistory: (history) => set({ moodHistory: history }),
  setStressHistory: (history) => set({ stressHistory: history }),
}));
