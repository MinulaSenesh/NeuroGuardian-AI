"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { fetchWithAuth } from "@/lib/api";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Loader2, CheckCircle2, Heart, Zap, Brain, MessageCircle } from "lucide-react";

const VIBES = [
  { score: 1, label: "Low",   emoji: "😞" },
  { score: 2, label: "Meh",   emoji: "😕" },
  { score: 3, label: "Okay",  emoji: "😐" },
  { score: 4, label: "Good",  emoji: "😊" },
  { score: 5, label: "Great", emoji: "😄" },
];

export default function DailyCheckInPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const [mood, setMood] = useState(3);
  const [energy, setEnergy] = useState(3);
  const [stress, setStress] = useState(5);
  const [triggers, setTriggers] = useState("");
  const [thoughts, setThoughts] = useState("");

  const submit = async () => {
    setSaving(true);
    try {
      // Save mood entry
      await fetchWithAuth("/wellness/mood", {
        method: "POST",
        body: JSON.stringify({ score: mood, energy, note: thoughts })
      });

      // Save stress entry
      await fetchWithAuth("/wellness/stress", {
        method: "POST",
        body: JSON.stringify({ level: stress, triggers })
      });

      // Save as journal if thoughts provided
      if (thoughts.trim()) {
        const moodTag = mood >= 4 ? "POSITIVE" : mood <= 2 ? "NEGATIVE" : "NEUTRAL";
        await fetchWithAuth("/journals", {
          method: "POST",
          body: JSON.stringify({ content: thoughts, moodTag })
        });
      }

      setDone(true);
      setTimeout(() => router.push("/dashboard"), 2500);
    } catch (e) {
      console.error("Check-in failed", e);
    } finally {
      setSaving(false);
    }
  };

  if (done) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <motion.div
          initial={{opacity:0,scale:0.9}}
          animate={{opacity:1,scale:1}}
          className="text-center space-y-4">
          <motion.div
            initial={{scale:0}} animate={{scale:1}}
            transition={{type:"spring",delay:0.1}}>
            <CheckCircle2 className="w-20 h-20 text-primary mx-auto"/>
          </motion.div>
          <h2 className="text-xl md:text-2xl font-bold text-foreground">Check-in saved!</h2>
          <p className="text-muted text-sm">Your data has been recorded. Redirecting to dashboard...</p>
          <div className="progress-track w-48 mx-auto mt-4">
            <motion.div className="progress-fill" initial={{width:0}} animate={{width:"100%"}} transition={{duration:2.5}}/>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">

      {/* Header */}
      <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}}>
        <p className="section-tag mb-2">Daily Check-in</p>
        <h2 className="text-xl md:text-2xl md:text-3xl font-bold text-foreground">How are you today?</h2>
        <p className="text-sm text-muted mt-2">Take a moment to listen to yourself. Every feeling matters 💙</p>
      </motion.div>

      {/* Progress steps */}
      <motion.div className="flex items-center gap-3"
        initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.1}}>
        {[1,2,3].map(s => (
          <React.Fragment key={s}>
            <div className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all",
              step >= s ? "bg-primary text-white shadow-md" : "bg-background border border-border text-muted"
            )}>{s}</div>
            {s < 3 && <div className={cn("flex-1 h-1 rounded-full transition-all", step > s ? "bg-primary" : "bg-border")}/>}
          </React.Fragment>
        ))}
      </motion.div>

      <AnimatePresence mode="wait">

        {/* Step 1 - Mood & Energy */}
        {step === 1 && (
          <motion.div key="step1"
            initial={{opacity:0,x:20}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-20}}
            className="space-y-5">

            {/* Mood */}
            <div className="premium-card p-4 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
                  <Heart className="w-5 h-5 text-primary"/>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-foreground">Your Vibe</h4>
                  <p className="label-xs">Overall emotional state</p>
                </div>
              </div>
              <div className="flex justify-between gap-3">
                {VIBES.map(v => (
                  <button key={v.score} onClick={()=>setMood(v.score)}
                    className={cn(
                      "flex-1 flex flex-col items-center gap-2 py-4 rounded-xl border-2 transition-all",
                      mood === v.score
                        ? "border-primary bg-accent shadow-md"
                        : "border-border hover:border-primary/30 hover:bg-accent/50"
                    )}>
                    <span className="text-xl md:text-2xl">{v.emoji}</span>
                    <span className="label-xs">{v.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Energy */}
            <div className="premium-card p-4 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
                  <Zap className="w-5 h-5 text-primary"/>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-foreground">Energy Levels</h4>
                  <p className="label-xs">How ready do you feel?</p>
                </div>
              </div>
              <input type="range" min="1" max="5" value={energy}
                onChange={e=>setEnergy(Number(e.target.value))}
                style={{accentColor:"#4A8B8B"}}
                className="w-full mb-3"/>
              <div className="flex justify-between">
                <span className="label-xs">Exhausted 😴</span>
                <span className="text-lg font-bold text-primary">{energy}/5</span>
                <span className="label-xs">Charged ⚡</span>
              </div>
            </div>

            <button onClick={()=>setStep(2)} className="btn-primary w-full py-4 rounded-xl">
              Next →
            </button>
          </motion.div>
        )}

        {/* Step 2 - Stress */}
        {step === 2 && (
          <motion.div key="step2"
            initial={{opacity:0,x:20}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-20}}
            className="space-y-5">

            <div className="premium-card p-4 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
                  <Brain className="w-5 h-5 text-primary"/>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-foreground">Current Stress</h4>
                  <p className="label-xs">Are things feeling heavy?</p>
                </div>
              </div>
              <input type="range" min="1" max="10" value={stress}
                onChange={e=>setStress(Number(e.target.value))}
                style={{accentColor:"#4A8B8B"}}
                className="w-full mb-3"/>
              <div className="flex justify-between">
                <span className="label-xs">Gentle Calm 🌿</span>
                <span className={cn("text-lg font-bold",
                  stress <= 3 ? "text-emerald-600" : stress <= 6 ? "text-amber-600" : "text-red-600"
                )}>{stress}/10</span>
                <span className="label-xs">Overwhelmed 😰</span>
              </div>
            </div>

            <div className="premium-card p-4 md:p-8">
              <p className="label-xs mb-3">What is causing stress? (optional)</p>
              <textarea value={triggers} onChange={e=>setTriggers(e.target.value)}
                placeholder="e.g. deadlines, relationships, health..."
                rows={3}
                className="w-full border border-border rounded-xl p-4 text-sm outline-none focus:border-primary/40 resize-none text-foreground placeholder:text-muted-dim"/>
            </div>

            <div className="flex gap-3">
              <button onClick={()=>setStep(1)}
                className="flex-1 py-4 rounded-xl border border-border text-sm font-semibold text-muted hover:bg-accent transition-all">
                ← Back
              </button>
              <button onClick={()=>setStep(3)} className="btn-primary flex-[2] py-4 rounded-xl">
                Next →
              </button>
            </div>
          </motion.div>
        )}

        {/* Step 3 - Thoughts */}
        {step === 3 && (
          <motion.div key="step3"
            initial={{opacity:0,x:20}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-20}}
            className="space-y-5">

            <div className="premium-card p-4 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
                  <MessageCircle className="w-5 h-5 text-primary"/>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-foreground">Your Thoughts</h4>
                  <p className="label-xs">Speak your mind. No pressure, just flow.</p>
                </div>
              </div>
              <textarea value={thoughts} onChange={e=>setThoughts(e.target.value)}
                placeholder="What's been on your mind lately? No pressure, just flow..."
                rows={6}
                className="w-full border border-border rounded-xl p-4 text-sm outline-none focus:border-primary/40 resize-none text-foreground placeholder:text-muted-dim"/>
            </div>

            {/* Summary */}
            <div className="premium-card p-4 md:p-6 bg-accent/30 border-primary/15">
              <p className="label-xs text-primary mb-3">Your Check-in Summary</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-xl md:text-2xl">{VIBES.find(v=>v.score===mood)?.emoji}</p>
                  <p className="label-xs mt-1">Mood {mood}/5</p>
                </div>
                <div className="text-center">
                  <p className="text-xl md:text-2xl">⚡</p>
                  <p className="label-xs mt-1">Energy {energy}/5</p>
                </div>
                <div className="text-center">
                  <p className="text-xl md:text-2xl">{stress <= 3 ? "🌿" : stress <= 6 ? "😐" : "😰"}</p>
                  <p className="label-xs mt-1">Stress {stress}/10</p>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={()=>setStep(2)}
                className="flex-1 py-4 rounded-xl border border-border text-sm font-semibold text-muted hover:bg-accent transition-all">
                ← Back
              </button>
              <button onClick={submit} disabled={saving}
                className={cn("btn-primary flex-[2] py-4 rounded-xl flex items-center justify-center gap-2",
                  saving && "opacity-70 cursor-not-allowed")}>
                {saving ? <><Loader2 className="w-4 h-4 animate-spin"/>Saving...</> : "Complete Check-in"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}




