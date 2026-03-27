"use client";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { fetchWithAuth } from "@/lib/api";
import { parseUTC } from "@/lib/utils";
import { Plus, Search, Filter, BookOpen, Smile, Frown, Meh, X, Loader2, Mic, MicOff, Sparkles, Leaf, TrendingUp, Heart } from "lucide-react";

type Journal = {
  id: number;
  content: string;
  moodTag: string;
  sentimentLabel: string;
  timestamp: string;
};

const MOOD_TAGS = ["POSITIVE", "NEGATIVE", "NEUTRAL", "STRESSED", "GRATEFUL", "ANXIOUS", "HAPPY", "SAD"];

const moodColors: Record<string, string> = {
  POSITIVE:  "badge-positive",
  NEGATIVE:  "badge-warning",
  NEUTRAL:   "badge-neutral",
  STRESSED:  "badge-warning",
  GRATEFUL:  "badge-positive",
  ANXIOUS:   "badge-warning",
  HAPPY:     "badge-positive",
  SAD:       "badge-neutral",
};

const moodEmoji: Record<string, string> = {
  POSITIVE:"😊", NEGATIVE:"😔", NEUTRAL:"😐",
  STRESSED:"😰", GRATEFUL:"🙏", ANXIOUS:"😟",
  HAPPY:"😄", SAD:"😢",
};

export default function JournalPage() {
  const [journals, setJournals] = useState<Journal[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newContent, setNewContent] = useState("");
  const [newTag, setNewTag] = useState("NEUTRAL");
  const [selected, setSelected] = useState<Journal|null>(null);
  
  const [isRecording, setIsRecording] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRec) {
        const rec = new SpeechRec();
        rec.continuous = true;
        rec.interimResults = false;
        
        rec.onresult = (event: any) => {
          const result = event.results[event.results.length - 1];
          if (result.isFinal) {
            setNewContent(prev => prev + (prev.length > 0 && !prev.endsWith(' ') ? ' ' : '') + result[0].transcript);
          }
        };
        
        rec.onend = () => setIsRecording(false);
        setRecognition(rec);
      }
    }
  }, []);

  const toggleRecording = () => {
    if (isRecording) {
      recognition?.stop();
      setIsRecording(false);
    } else {
      if (recognition) {
        try { recognition.start(); setIsRecording(true); } 
        catch (e) { console.error("Speech rec start failed", e); }
      } else {
        alert("Speech recognition is not supported in this browser.");
      }
    }
  };

  const loadJournals = async () => {
    setLoading(true);
    try {
      const r = await fetchWithAuth("/journals");
      const data = await r.json();
      if (Array.isArray(data)) setJournals(data);
    } catch (e) {
      console.error("Failed to load journals", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadJournals(); }, []);

  const saveJournal = async () => {
    if (!newContent.trim()) return;
    setSaving(true);
    try {
      await fetchWithAuth("/journals", {
        method: "POST",
        body: JSON.stringify({ content: newContent, moodTag: newTag })
      });
      setNewContent("");
      setNewTag("NEUTRAL");
      setShowNew(false);
      await loadJournals();
    } catch (e) {
      console.error("Failed to save journal", e);
    } finally {
      setSaving(false);
    }
  };

  const filtered = journals.filter(j =>
    j.content.toLowerCase().includes(search.toLowerCase()) ||
    j.moodTag?.toLowerCase().includes(search.toLowerCase())
  );

  const formatDate = (ts: string) => {
    const d = new Date(ts);
    return { month: d.toLocaleString("default",{month:"short"}).toUpperCase(), day: d.getDate() };
  };

  return (
    <div className="space-y-6 max-w-[1400px]">

      {/* Header */}
      <motion.div className="flex items-end justify-between"
        initial={{opacity:0,y:12}} animate={{opacity:1,y:0}}>
        <div>
          <p className="section-tag mb-2">Your Journey</p>
          <h2 className="text-xl md:text-2xl md:text-3xl font-bold text-foreground">Daily Reflections</h2>
          <p className="text-sm text-muted mt-2">A safe space for your thoughts. {journals.length} entries so far.</p>
        </div>
        <button onClick={()=>setShowNew(true)}
          className="btn-primary flex items-center gap-2 px-5 py-3">
          <Plus className="w-4 h-4"/><span>New Entry</span>
        </button>
      </motion.div>

      {/* Search */}
      <motion.div className="flex items-center gap-3"
        initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{delay:0.05}}>
        <div className="flex-1 flex items-center gap-3 bg-white border border-border rounded-xl px-4 py-3 focus-within:border-primary/40 transition-all">
          <Search className="w-4 h-4 text-muted shrink-0"/>
          <input value={search} onChange={e=>setSearch(e.target.value)}
            placeholder="Search entries..."
            className="flex-1 text-sm outline-none bg-transparent text-foreground placeholder:text-muted-dim"/>
          {search && <button onClick={()=>setSearch("")}><X className="w-4 h-4 text-muted hover:text-foreground"/></button>}
        </div>
        <button className="flex items-center gap-2 px-4 py-3 rounded-xl border border-border bg-white hover:bg-accent transition-all text-muted hover:text-primary">
          <Filter className="w-4 h-4"/>
          <span className="label-xs">Filter</span>
        </button>
      </motion.div>

      <div className="grid grid-cols-1 xl:grid-cols-1 md:grid-cols-3 gap-4 md:gap-4 md:p-6">

        {/* Journal List */}
        <div className="xl:col-span-2 space-y-3">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 text-primary animate-spin"/>
            </div>
          ) : filtered.length === 0 ? (
            <div className="premium-card p-12 text-center">
              <BookOpen className="w-12 h-12 text-muted-dim mx-auto mb-4"/>
              <p className="text-sm font-semibold text-muted mb-2">No entries yet</p>
              <p className="label-xs mb-6">Start writing your first reflection</p>
              <button onClick={()=>setShowNew(true)} className="btn-primary px-5 py-2.5">
                Write First Entry
              </button>
            </div>
          ) : (
            <AnimatePresence>
              {filtered.map((j, i) => {
                const {month, day} = formatDate(j.timestamp);
                return (
                  <motion.div key={j.id}
                    initial={{opacity:0,y:12}} animate={{opacity:1,y:0}}
                    transition={{delay:i*0.05}}
                    onClick={()=>setSelected(j)}
                    className="premium-card p-4 md:p-6 cursor-pointer hover:border-primary/20 group">
                    <div className="flex items-start gap-5">
                      {/* Date badge */}
                      <div className="w-14 h-14 rounded-xl bg-primary/10 flex flex-col items-center justify-center shrink-0">
                        <span className="label-xs text-primary">{month}</span>
                        <span className="text-lg font-bold text-primary leading-none">{day}</span>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <span className={moodColors[j.moodTag] || "badge-neutral"}>
                            {moodEmoji[j.moodTag]} {j.moodTag}
                          </span>
                          {j.sentimentLabel && (
                            <span className="badge-neutral">{j.sentimentLabel}</span>
                          )}
                        </div>
                        <p className="text-sm text-foreground font-medium line-clamp-2 leading-relaxed">
                          {j.content}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="label-xs">{parseUTC(j.timestamp).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}</p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>

        {/* Right Panel */}
        <div className="space-y-4">

          {/* Selected entry detail */}
          {selected ? (
            <motion.div className="premium-card p-4 md:p-6"
              initial={{opacity:0,x:12}} animate={{opacity:1,x:0}}>
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-bold text-foreground">Entry Detail</h4>
                <button onClick={()=>setSelected(null)}
                  className="p-1.5 text-muted hover:text-foreground hover:bg-accent rounded-lg transition-all">
                  <X className="w-4 h-4"/>
                </button>
              </div>
              <div className="flex items-center gap-2 mb-4">
                <span className={moodColors[selected.moodTag] || "badge-neutral"}>
                  {moodEmoji[selected.moodTag]} {selected.moodTag}
                </span>
              </div>
              <p className="text-xs text-muted mb-3">
                {parseUTC(selected.timestamp).toLocaleDateString("default",{
                  weekday:"long", year:"numeric", month:"long", day:"numeric"
                })}
              </p>
              <p className="text-sm text-foreground leading-relaxed">{selected.content}</p>
              {selected.sentimentLabel && (
                <div className="mt-4 pt-4 border-t border-border">
                  <p className="label-xs text-muted mb-1">AI Sentiment</p>
                  <p className="text-sm font-semibold text-foreground capitalize">{selected.sentimentLabel}</p>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div className="premium-card p-4 md:p-6"
              initial={{opacity:0,x:12}} animate={{opacity:1,x:0}}>
              <div className="flex items-center gap-2 mb-4">
                <BookOpen className="w-4 h-4 text-primary"/>
                <h4 className="text-sm font-bold text-foreground">Your Stats</h4>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="label-xs">Total Entries</span>
                  <span className="text-sm font-bold text-foreground">{journals.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="label-xs">This Week</span>
                  <span className="text-sm font-bold text-foreground">
                    {journals.filter(j => {
                      const d = parseUTC(j.timestamp);
                      const now = new Date();
                      const diff = (now.getTime() - d.getTime()) / (1000*60*60*24);
                      return diff <= 7;
                    }).length}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="label-xs">Most Common Mood</span>
                  <span className="text-sm font-bold text-foreground">
                    {journals.length > 0 ? (
                      Object.entries(
                        journals.reduce((acc:any, j) => {
                          acc[j.moodTag] = (acc[j.moodTag]||0)+1;
                          return acc;
                        }, {})
                      ).sort((a:any,b:any)=>b[1]-a[1])[0]?.[0] || "—"
                    ) : "—"}
                  </span>
                </div>
              </div>
            </motion.div>
          )}

          {/* AI insight */}
          <motion.div className="rounded-2xl p-4 md:p-6 relative overflow-hidden"
            style={{background:"linear-gradient(135deg,#0F2020,#1A3535)"}}
            initial={{opacity:0,x:12}} animate={{opacity:1,x:0}} transition={{delay:0.1}}>
            <div className="label-xs mb-2 flex items-center gap-1.5" style={{color:"#6BA8A8"}}><Sparkles className="w-3.5 h-3.5"/> Gentle Insight</div>
            <h5 className="text-sm font-bold text-white mb-2 leading-snug">
              {journals.length === 0
                ? <span className="flex items-center gap-2">Start your journey <Leaf className="w-4 h-4 text-green-400"/></span>
                : journals.length < 5
                ? <span className="flex items-center gap-2">Keep writing! Patterns emerge <TrendingUp className="w-4 h-4 text-blue-400"/></span>
                : <span className="flex items-center gap-2">Your reflections show growth <Heart className="w-4 h-4 text-red-400"/></span>}
            </h5>
            <p className="text-xs text-slate-400 leading-relaxed">
              {journals.length === 0
                ? "Your first journal entry starts your wellness journey."
                : `You have written ${journals.length} entries. The AI is learning your patterns.`}
            </p>
          </motion.div>
        </div>
      </div>

      {/* New Entry Modal */}
      <AnimatePresence>
        {showNew && (
          <motion.div
            initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 md:p-6"
            onClick={e=>e.target===e.currentTarget&&setShowNew(false)}>
            <motion.div
              initial={{opacity:0,scale:0.95,y:20}}
              animate={{opacity:1,scale:1,y:0}}
              exit={{opacity:0,scale:0.95,y:20}}
              className="bg-white rounded-2xl p-4 md:p-8 w-full max-w-lg shadow-2xl">

              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-foreground">New Entry ✍️</h3>
                <button onClick={()=>setShowNew(false)}
                  className="p-2 text-muted hover:text-foreground hover:bg-accent rounded-xl transition-all">
                  <X className="w-4 h-4"/>
                </button>
              </div>

              {/* Mood selector */}
              <div className="mb-5">
                <p className="label-xs mb-3">How are you feeling?</p>
                <div className="flex flex-wrap gap-2">
                  {MOOD_TAGS.map(tag => (
                    <button key={tag} onClick={()=>setNewTag(tag)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wide transition-all ${
                        newTag===tag
                          ? "bg-primary text-white shadow-md"
                          : "bg-background border border-border text-muted hover:border-primary/30 hover:text-primary"
                      }`}>
                      {moodEmoji[tag]} {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Content */}
              <div className="mb-6">
                <p className="label-xs mb-2">Your thoughts</p>
                <textarea
                  value={newContent}
                  onChange={e=>setNewContent(e.target.value)}
                  placeholder="What's on your mind today? Write freely..."
                  rows={6}
                  className="w-full border border-border rounded-xl p-4 text-sm text-foreground placeholder:text-muted-dim outline-none focus:border-primary/40 resize-none transition-all"/>
                
                <div className="flex items-center justify-between mt-2">
                  <p className="label-xs">{newContent.length} characters</p>
                  <button 
                    onClick={toggleRecording}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      isRecording 
                        ? "bg-red-50 text-red-500 border border-red-200 animate-pulse" 
                        : "bg-accent border border-border text-muted hover:text-primary hover:border-primary/30"
                    }`}>
                    {isRecording ? <><MicOff className="w-3.5 h-3.5"/> Recording...</> : <><Mic className="w-3.5 h-3.5"/> Voice Dictation</>}
                  </button>
                </div>
              </div>

              <div className="flex gap-3">
                <button onClick={()=>setShowNew(false)}
                  className="flex-1 py-3 rounded-xl border border-border text-sm font-semibold text-muted hover:bg-accent transition-all">
                  Cancel
                </button>
                <button onClick={saveJournal} disabled={!newContent.trim()||saving}
                  className={`flex-[2] py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                    newContent.trim()&&!saving
                      ? "btn-primary"
                      : "bg-background text-muted-dim cursor-not-allowed border border-border"
                  }`}>
                  {saving ? <><Loader2 className="w-4 h-4 animate-spin"/> Saving...</> : "Save Entry"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


