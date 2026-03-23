"use client";

import React, { useState, useEffect } from 'react';
import { GlassCard } from '@/components/ui/GlassCard';
import { CheckCircle2, Circle, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/store/authStore';
import { fetchWithAuth } from '@/lib/api';

const defaultHabits = [
  "8h Sleep",
  "10m Meditation",
  "No Caffeine after 4pm",
  "Read for 15m",
  "Daily Exercise"
];

export const HabitTracker = () => {
  const { token } = useAuthStore();
  const [completions, setCompletions] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const fetchHabits = async () => {
      try {
        const response = await fetchWithAuth('/habits');
        if (response.ok) {
          const data = await response.json();
          const map: Record<string, boolean> = {};
          data.forEach((h: any) => {
            map[h.habitName] = h.completed;
          });
          setCompletions(map);
        }
      } catch {
        console.error("Habits fetch failed");
      }
    };

    fetchHabits();
  }, [token]);

  const toggleHabit = async (habit: string) => {
    const newVal = !completions[habit];
    setCompletions(prev => ({ ...prev, [habit]: newVal }));

    try {
      await fetchWithAuth('/habits', {
        method: 'POST',
        body: JSON.stringify({ habitName: habit, completed: newVal })
      });
    } catch {
      console.error("Habit toggle failed");
    }
  };

  const completedCount = Object.values(completions).filter(Boolean).length;
  const progress = (completedCount / defaultHabits.length) * 100;

  return (
    <GlassCard className="p-5 shadow-none border-0 bg-transparent">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-semibold">Daily habits</h3>
          <p className="text-xs text-muted mt-1">Small steps create emotional steadiness.</p>
        </div>

        <div className="flex items-center gap-2 bg-primary/10 text-primary px-3 py-1.5 rounded-full">
          <Trophy className="w-4 h-4" />
          <span className="text-sm font-semibold">{completedCount}/{defaultHabits.length}</span>
        </div>
      </div>

      <div className="space-y-2.5 mb-5">
        {defaultHabits.map((habit) => (
          <button
            key={habit}
            onClick={() => toggleHabit(habit)}
            className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-white/65 border border-border hover:bg-white/85 hover:border-border-hover transition-all text-left"
          >
            <span className={completions[habit] ? 'text-muted line-through text-sm' : 'text-foreground text-sm font-medium'}>
              {habit}
            </span>

            {completions[habit] ? (
              <CheckCircle2 className="w-5 h-5 text-primary" />
            ) : (
              <Circle className="w-5 h-5 text-muted-dim" />
            )}
          </button>
        ))}
      </div>

      <div className="relative h-2.5 bg-accent/30 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className="absolute h-full bg-primary rounded-full"
        />
      </div>
    </GlassCard>
  );
};