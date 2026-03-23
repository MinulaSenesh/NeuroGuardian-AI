"use client";
import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { fetchWithAuth } from "@/lib/api";
import {
  Flame, Plus, Trash2, Trophy, Target, CheckCircle2, Circle,
  Sparkles, Wind, Droplets, Moon, BookOpen, BellOff,
  Dumbbell, Star, TrendingUp, Award, X
} from "lucide-react";

const ICON_MAP: Record<string, any> = {
  Wind, Droplets, Moon, BookOpen, BellOff,
  Dumbbell, Star, Flame, Trophy, Target, Sparkles, TrendingUp
};

const TEMPLATES = [
  { name: "Meditation",           iconKey: "Wind",          targetDays: 21 },
  { name: "Drink Water",          iconKey: "Droplets",      targetDays: 30 },
  { name: "Sleep on Time",        iconKey: "Moon",          targetDays: 14 },
  { name: "Journal Daily",        iconKey: "BookOpen",      targetDays: 21 },
  { name: "No Screen Before Bed", iconKey: "BellOff", targetDays: 30 },
  { name: "Exercise",             iconKey: "Dumbbell",      targetDays: 21 },
];

const ICON_OPTIONS = [
  "Wind","Droplets","Moon","BookOpen","BellOff",
  "Dumbbell","Star","Flame","Trophy","Target","Sparkles","TrendingUp"
];

const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const MILESTONES = [7, 14, 21, 30, 66, 100];

function HabitIcon({ iconKey, className }: { iconKey: string; className?: string }) {
  const Icon = ICON_MAP[iconKey] ?? Star;
  return <Icon className={className ?? "w-5 h-5"} />;
}

function WeekGrid({ last7 }: { last7: { date: string; done: boolean }[] }) {
  return (
    <div className="flex gap-1.5 mt-3">
      {last7.map((day, i) => {
        const d = new Date(day.date);
        return (
          <div key={i} className="flex flex-col items-center gap-1">
            <div className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
              day.done ? "bg-primary text-white shadow-sm" : "bg-accent border border-border"
            }`}>
              {day.done && <CheckCircle2 className="w-3.5 h-3.5" />}
            </div>
            <span className="text-[9px] font-bold text-muted">{DAYS[d.getDay()]}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function HabitsPage() {
  const [habits, setHabits]           = useState<any[]>([]);
  const [loading, setLoading]         = useState(true);
  const [showAdd, setShowAdd]         = useState(false);
  const [celebrating, setCelebrating] = useState<string | null>(null);
  const [newHabit, setNewHabit]       = useState({
    name: "", iconKey: "Star", frequency: "DAILY", targetDays: 21
  });

  const loadHabits = useCallback(async () => {
    try {
      const res  = await fetchWithAuth("/habits");
      const data = await res.json();
      if (Array.isArray(data)) setHabits(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadHabits(); }, [loadHabits]);

  const logHabit = async (id: number, name: string) => {
    try {
      const res  = await fetchWithAuth(`/habits/${id}/log`, { method: "POST" });
      const data = await res.json();
      await loadHabits();
      if (data.doneToday && MILESTONES.includes(data.currentStreak)) {
        setCelebrating(`${name} — ${data.currentStreak} day streak!`);
        setTimeout(() => setCelebrating(null), 4000);
      }
    } catch (e) { console.error(e); }
  };

  const createHabit = async () => {
    if (!newHabit.name.trim()) return;
    try {
      const payload = { name: newHabit.name, icon: newHabit.iconKey, frequency: newHabit.frequency, targetDays: newHabit.targetDays };
      console.log("Creating habit:", payload);
      const res = await fetchWithAuth("/habits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const err = await res.text();
        console.error("Create habit failed:", err);
        return;
      }
      setShowAdd(false);
      setNewHabit({ name: "", iconKey: "Star", frequency: "DAILY", targetDays: 21 });
      await loadHabits();
    } catch (e) { console.error(e); }
  };

  const deleteHabit = async (id: number) => {
    try {
      await fetchWithAuth(`/habits/${id}`, { method: "DELETE" });
      await loadHabits();
    } catch (e) { console.error(e); }
  };

  const todayDone  = habits.filter(h => h.doneToday).length;
  const totalToday = habits.length;
  const topStreak  = habits.reduce((max, h) => Math.max(max, h.currentStreak), 0);
  const totalDone  = habits.reduce((sum, h) => sum + h.totalCompleted, 0);

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6">

      <AnimatePresence>
        {celebrating && (
          <motion.div
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-primary text-white px-6 py-3 rounded-2xl shadow-xl flex items-center gap-3"
          >
            <Flame className="w-5 h-5 text-orange-300" />
            <span className="font-bold text-sm">{celebrating}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="section-tag mb-1">YOUR HABITS</p>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground">Streak Tracker</h2>
          <p className="text-sm text-muted mt-1">Build consistency, one day at a time</p>
        </div>
        <button onClick={() => setShowAdd(true)}
          className="btn-primary flex items-center gap-2 px-5 py-3 rounded-xl self-start sm:self-auto">
          <Plus className="w-4 h-4" /> Add Habit
        </button>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }} className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { Icon: CheckCircle2, label: "Today",         value: `${todayDone}/${totalToday}`, sub: "habits done"    },
          { Icon: Flame,        label: "Top Streak",    value: `${topStreak}d`,              sub: "days in a row"  },
          { Icon: Trophy,       label: "Total Logged",  value: `${totalDone}`,               sub: "all time"       },
          { Icon: Target,       label: "Active Habits", value: `${habits.length}`,           sub: "being tracked"  },
        ].map(({ Icon, label, value, sub }, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.05 }} className="premium-card p-4 md:p-5">
            <Icon className="w-5 h-5 text-primary mb-3" />
            <p className="label-xs mb-1">{label}</p>
            <p className="text-xl md:text-2xl font-bold text-foreground">{value}</p>
            <p className="text-xs text-muted mt-0.5">{sub}</p>
          </motion.div>
        ))}
      </motion.div>

      {habits.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }} className="premium-card p-4 md:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-foreground">Today</h3>
            <span className="badge-neutral">{todayDone}/{totalToday} done</span>
          </div>
          <div className="progress-track mb-5">
            <motion.div className="progress-fill" initial={{ width: 0 }}
              animate={{ width: totalToday > 0 ? `${(todayDone / totalToday) * 100}%` : "0%" }}
              transition={{ duration: 0.8 }} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {habits.map(habit => (
              <button key={habit.id} onClick={() => logHabit(habit.id, habit.name)}
                className={`flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                  habit.doneToday
                    ? "bg-accent border-primary/20"
                    : "bg-white border-border hover:border-primary/20 hover:bg-accent/50"
                }`}>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  habit.doneToday ? "bg-primary text-white" : "bg-accent border border-border text-primary"
                }`}>
                  <HabitIcon iconKey={habit.icon} className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-xs font-bold truncate ${
                    habit.doneToday ? "text-primary line-through decoration-primary/40" : "text-foreground"
                  }`}>{habit.name}</p>
                  <p className="text-xs text-muted flex items-center gap-1 mt-0.5">
                    <Flame className="w-3 h-3 text-orange-400" />
                    {habit.currentStreak} day streak
                  </p>
                </div>
                {habit.doneToday
                  ? <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
                  : <Circle className="w-5 h-5 text-muted flex-shrink-0" />}
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Gamification / Achievement Showcase */}
      {habits.some(h => h.longestStreak >= 3) && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }} className="premium-card p-4 md:p-6 bg-gradient-to-br from-accent to-background border-primary/20">
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-yellow-500" />
            <h3 className="text-sm font-bold text-foreground">Achievement Showcase</h3>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
            {habits.filter(h => h.longestStreak >= 3).map(h => {
              const level = h.longestStreak >= 14 ? "gold" : h.longestStreak >= 7 ? "silver" : "bronze";
              const colors = {
                gold: "bg-yellow-50 border-yellow-400 text-yellow-600 shadow-yellow-100",
                silver: "bg-slate-50 border-slate-300 text-slate-500 shadow-slate-100",
                bronze: "bg-orange-50 border-orange-300 text-orange-600 shadow-orange-100"
              };
              return (
                <div key={h.id} className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white border border-border min-w-[100px] shadow-sm">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 shadow-inner border-2 ${colors[level]}`}>
                    <Award className="w-6 h-6" />
                  </div>
                  <p className="text-[10px] font-bold text-foreground truncate w-full text-center px-1">{h.name}</p>
                  <p className="text-[9px] text-muted font-bold tracking-wider mt-0.5">{level.toUpperCase()}</p>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="premium-card p-6 h-48 skeleton" />
          ))
        ) : habits.length === 0 ? (
          <div className="col-span-2 premium-card p-12 text-center">
            <Sparkles className="w-12 h-12 text-primary/30 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-foreground mb-2">No habits yet</h3>
            <p className="text-sm text-muted mb-6">Start building your wellness routine</p>
            <button onClick={() => setShowAdd(true)} className="btn-primary px-6 py-3 rounded-xl">
              Add Your First Habit
            </button>
          </div>
        ) : habits.map((habit, i) => (
          <motion.div key={habit.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 + i * 0.05 }} className="premium-card p-4 md:p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-accent border border-primary/10 flex items-center justify-center text-primary">
                  <HabitIcon iconKey={habit.icon} className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-foreground">{habit.name}</h4>
                  <p className="label-xs">{habit.frequency}</p>
                </div>
              </div>
              <button onClick={() => deleteHabit(habit.id)}
                className="p-1.5 rounded-lg text-muted hover:text-red-400 hover:bg-red-50 transition-all">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-4">
              {[
                { Icon: Flame,     label: "Current", value: habit.currentStreak,  color: "text-orange-400" },
                { Icon: Trophy,    label: "Longest",  value: habit.longestStreak,  color: "text-primary"    },
                { Icon: TrendingUp,label: "Rate",     value: `${habit.completionRate}%`, color: "text-primary" },
              ].map(({ Icon, label, value, color }) => (
                <div key={label} className="bg-accent rounded-xl p-3 text-center">
                  <Icon className={`w-3.5 h-3.5 ${color} mx-auto mb-1`} />
                  <p className="text-lg font-bold text-foreground">{value}</p>
                  <p className="label-xs">{label}</p>
                </div>
              ))}
            </div>

            <div className="mb-3">
              <div className="flex items-center justify-between mb-1">
                <span className="label-xs">Goal: {habit.targetDays} days</span>
                <span className="label-xs text-primary">{habit.currentStreak}/{habit.targetDays}</span>
              </div>
              <div className="progress-track">
                <motion.div className="progress-fill" initial={{ width: 0 }}
                  animate={{ width: `${Math.min((habit.currentStreak / habit.targetDays) * 100, 100)}%` }}
                  transition={{ duration: 0.8, delay: 0.3 + i * 0.05 }} />
              </div>
            </div>

            <p className="label-xs mb-1">Last 7 days</p>
            <WeekGrid last7={habit.last7Days ?? []} />

            {habit.longestStreak >= 7 && (
              <div className="flex gap-2 mt-4 flex-wrap">
                {MILESTONES.filter(m => habit.longestStreak >= m).map(m => (
                  <span key={m} className="badge-positive flex items-center gap-1">
                    <Award className="w-3 h-3" />{m}d
                  </span>
                ))}
              </div>
            )}
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {showAdd && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={e => e.target === e.currentTarget && setShowAdd(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-foreground">New Habit</h3>
                <button onClick={() => setShowAdd(false)} className="p-2 rounded-xl hover:bg-accent transition-all">
                  <X className="w-4 h-4 text-muted" />
                </button>
              </div>

              <p className="label-xs mb-2">Quick Templates</p>
              <div className="grid grid-cols-2 gap-2 mb-5">
                {TEMPLATES.map(t => (
                  <button key={t.name} onClick={() => setNewHabit(p => ({ ...p, name: t.name, iconKey: t.iconKey, targetDays: t.targetDays }))}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border text-left text-xs font-semibold transition-all ${
                      newHabit.name === t.name
                        ? "border-primary bg-accent text-primary"
                        : "border-border text-muted hover:border-primary/30 hover:bg-accent/50"
                    }`}>
                    <div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center text-primary flex-shrink-0">
                      <HabitIcon iconKey={t.iconKey} className="w-3.5 h-3.5" />
                    </div>
                    {t.name}
                  </button>
                ))}
              </div>

              <p className="label-xs mb-2">Habit Name</p>
              <input className="system-input mb-4" placeholder="e.g. Morning walk..."
                value={newHabit.name}
                onChange={e => setNewHabit(p => ({ ...p, name: e.target.value }))} />

              <p className="label-xs mb-2">Icon</p>
              <div className="flex flex-wrap gap-2 mb-4">
                {ICON_OPTIONS.map(key => (
                  <button key={key} onClick={() => setNewHabit(p => ({ ...p, iconKey: key }))}
                    className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-all ${
                      newHabit.iconKey === key
                        ? "border-primary bg-accent text-primary"
                        : "border-border text-muted hover:border-primary/30"
                    }`}>
                    <HabitIcon iconKey={key} className="w-4 h-4" />
                  </button>
                ))}
              </div>

              <p className="label-xs mb-2">Target — {newHabit.targetDays} days</p>
              <div className="flex gap-2 mb-6">
                {[7, 14, 21, 30, 66].map(d => (
                  <button key={d} onClick={() => setNewHabit(p => ({ ...p, targetDays: d }))}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all ${
                      newHabit.targetDays === d
                        ? "border-primary bg-accent text-primary"
                        : "border-border text-muted hover:border-primary/30"
                    }`}>
                    {d}d
                  </button>
                ))}
              </div>

              <button onClick={createHabit} disabled={!newHabit.name.trim()}
                className="btn-primary w-full py-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed">
                Create Habit
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


