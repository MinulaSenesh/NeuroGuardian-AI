"use client";
import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Wind } from "lucide-react";

type Phase = "inhale" | "hold" | "exhale" | "rest";

const phases: { phase: Phase; duration: number; label: string; color: string }[] = [
  { phase: "inhale", duration: 4, label: "Breathe In",  color: "#4A8B8B" },
  { phase: "hold",   duration: 4, label: "Hold",        color: "#6BA8A8" },
  { phase: "exhale", duration: 6, label: "Breathe Out", color: "#2D6A6A" },
  { phase: "rest",   duration: 2, label: "Rest",        color: "#9BB0B0" },
];

export function BreathworkModal({ onClose }: { onClose: () => void }) {
  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [countdown, setCountdown] = useState(phases[0].duration);
  const [cycles, setCycles] = useState(0);
  const totalCycles = 5;

  const current = phases[phaseIdx];

  const next = useCallback(() => {
    const nextIdx = (phaseIdx + 1) % phases.length;
    if (nextIdx === 0) {
      const newCycles = cycles + 1;
      setCycles(newCycles);
      if (newCycles >= totalCycles) {
        setRunning(false);
        return;
      }
    }
    setPhaseIdx(nextIdx);
    setCountdown(phases[nextIdx].duration);
  }, [phaseIdx, cycles]);

  useEffect(() => {
    if (!running) return;
    if (countdown <= 0) { next(); return; }
    const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [running, countdown, next]);

  const start = () => {
    setPhaseIdx(0);
    setCountdown(phases[0].duration);
    setCycles(0);
    setRunning(true);
  };

  const done = cycles >= totalCycles && !running && cycles > 0;

  return (
    <motion.div
      initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6"
      onClick={e=>e.target===e.currentTarget&&onClose()}>
      <motion.div
        initial={{opacity:0,scale:0.9,y:20}}
        animate={{opacity:1,scale:1,y:0}}
        exit={{opacity:0,scale:0.9,y:20}}
        className="bg-white rounded-2xl p-10 w-full max-w-md shadow-2xl text-center relative">

        <button onClick={onClose}
          className="absolute top-4 right-4 p-2 text-muted hover:text-foreground hover:bg-accent rounded-xl transition-all">
          <X className="w-4 h-4"/>
        </button>

        <div className="flex items-center justify-center gap-2 mb-2">
          <Wind className="w-5 h-5 text-primary"/>
          <h3 className="text-lg font-bold text-foreground">Gentle Breathing</h3>
        </div>
        <p className="label-xs mb-8">4-4-6-2 breathing pattern • {totalCycles} cycles</p>

        {/* Breathing circle */}
        <div className="flex items-center justify-center mb-8">
          <div className="relative flex items-center justify-center">
            {/* Outer pulse ring */}
            {running && (
              <motion.div
                className="absolute rounded-full border-2 border-primary/20"
                animate={{
                  scale: current.phase === "inhale" ? [1, 1.4] :
                         current.phase === "hold"   ? [1.4, 1.4] :
                         current.phase === "exhale" ? [1.4, 1] : [1, 1],
                  opacity: [0.3, 0.1]
                }}
                transition={{ duration: current.duration, ease: "easeInOut" }}
                style={{ width: 200, height: 200 }}
              />
            )}

            {/* Main circle */}
            <motion.div
              className="rounded-full flex items-center justify-center"
              animate={{
                scale: running ? (
                  current.phase === "inhale" ? [1, 1.3] :
                  current.phase === "hold"   ? [1.3, 1.3] :
                  current.phase === "exhale" ? [1.3, 1] : [1, 1]
                ) : 1,
                backgroundColor: running ? current.color : "#4A8B8B"
              }}
              transition={{ duration: current.duration, ease: "easeInOut" }}
              style={{ width: 160, height: 160 }}>

              <div className="text-center">
                {running ? (
                  <>
                    <p className="text-4xl font-bold text-white">{countdown}</p>
                    <p className="text-xs font-bold text-white/80 uppercase tracking-wider mt-1">{current.label}</p>
                  </>
                ) : done ? (
                  <>
                    <p className="text-3xl">🌿</p>
                    <p className="text-xs font-bold text-white/80 mt-1">Done!</p>
                  </>
                ) : (
                  <>
                    <Wind className="w-8 h-8 text-white mx-auto"/>
                    <p className="text-xs font-bold text-white/80 mt-1">Ready</p>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Progress */}
        {(running || done) && (
          <div className="mb-6">
            <p className="label-xs mb-2">Cycle {Math.min(cycles + (running ? 1 : 0), totalCycles)} of {totalCycles}</p>
            <div className="flex gap-1.5 justify-center">
              {Array.from({length: totalCycles}).map((_,i) => (
                <div key={i} className={`h-1.5 w-8 rounded-full transition-all ${
                  i < cycles ? "bg-primary" : i === cycles && running ? "bg-primary/50" : "bg-border"
                }`}/>
              ))}
            </div>
          </div>
        )}

        {/* Phase indicators */}
        {running && (
          <div className="flex justify-center gap-3 mb-6">
            {phases.map((p, i) => (
              <div key={p.phase} className={`text-center transition-all ${i === phaseIdx ? "opacity-100" : "opacity-30"}`}>
                <p className="label-xs">{p.label}</p>
                <p className="text-xs font-bold text-primary">{p.duration}s</p>
              </div>
            ))}
          </div>
        )}

        {done ? (
          <div className="space-y-3">
            <p className="text-sm text-foreground font-semibold">Session complete! 🌿</p>
            <p className="text-xs text-muted">You completed {totalCycles} breathing cycles. How do you feel?</p>
            <button onClick={start} className="btn-primary w-full py-3 rounded-xl">
              Go Again ✨
            </button>
            <button onClick={onClose} className="w-full py-3 rounded-xl border border-border text-sm font-semibold text-muted hover:bg-accent transition-all">
              I feel better 💙
            </button>
          </div>
        ) : running ? (
          <button onClick={()=>setRunning(false)}
            className="w-full py-3 rounded-xl border border-border text-sm font-semibold text-muted hover:bg-accent transition-all">
            Pause
          </button>
        ) : (
          <button onClick={start} className="btn-primary w-full py-3 rounded-xl">
            {cycles > 0 ? "Resume ✨" : "Start Breathing 🌿"}
          </button>
        )}
      </motion.div>
    </motion.div>
  );
}
