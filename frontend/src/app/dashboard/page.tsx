"use client";
import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn, parseUTC } from "@/lib/utils";
import { CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, XAxis, YAxis } from "recharts";
import { Award, Zap, Brain, Sparkles, ArrowRight, Wind, Calendar, Activity, CheckCircle2, Circle, ChevronRight, Heart, Leaf } from "lucide-react";
import Link from "next/link";
import { fetchWithAuth } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { BreathworkModal } from "@/components/wellness/BreathworkModal";
import { useWellnessWebSocket } from "@/hooks/useWellnessWebSocket";
import { cacheSet, cacheGet } from "@/lib/offlineCache";

const CustomTooltip = ({active,payload,label}:any) => {
  if(active&&payload?.length) {
    const data = payload[0].payload;
    const displayLabel = data.fullTime ? `${data.day} ${data.fullTime}` : data.day;
    return (
      <div className="bg-card border border-border rounded-xl px-4 py-3 shadow-lg">
        <p className="label-xs text-muted mb-1">{displayLabel}</p>
        <p className="text-lg font-bold text-foreground">{Number(data.score).toFixed(1)}<span className="text-xs text-muted ml-1">/ 5.0</span></p>
      </div>
    );
  }
  return null;
};

function MetricCard({icon:Icon,label,value,badge,badgeColor,barWidth,delay=0}:{
  icon:React.ElementType;label:string;value:string;badge?:string;
  badgeColor?:"green"|"teal"|"red";barWidth?:string;delay?:number
}) {
  const badgeClass = badgeColor==="green"?"badge-positive":badgeColor==="red"?"badge-warning":"badge-neutral";
  return (
    <motion.div className="metric-card" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:0.4,delay}}>
      <div className="flex items-start justify-between mb-8">
        <div className="w-11 h-11 rounded-xl bg-accent border border-primary/10 flex items-center justify-center">
          <Icon className="w-5 h-5 text-primary"/>
        </div>
        {badge&&<span className={badgeClass}>{badge}</span>}
      </div>
      <p className="label-xs mb-2">{label}</p>
      <h3 className="text-xl md:text-2xl md:text-3xl font-bold text-foreground tracking-tight mb-5">{value}</h3>
      {barWidth&&(
        <div className="progress-track mt-auto">
          <motion.div className="progress-fill" initial={{width:0}} animate={{width:barWidth}} transition={{duration:0.8,delay:delay+0.3}}/>
        </div>
      )}
    </motion.div>
  );
}

/* ─── Shimmer Skeleton Components ─── */
function SkeletonPulse({className}:{className?:string}) {
  return <div className={cn("animate-pulse rounded-lg bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 dark:from-accent dark:via-[rgba(255,255,255,0.05)] dark:to-accent bg-[length:200%_100%]", className)} 
    style={{animation:"shimmer 1.5s ease-in-out infinite"}} />;
}

function MetricSkeleton({delay=0}:{delay?:number}) {
  return (
    <motion.div className="metric-card" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:0.4,delay}}>
      <div className="flex items-start justify-between mb-8">
        <SkeletonPulse className="w-11 h-11 rounded-xl" />
        <SkeletonPulse className="w-16 h-5 rounded-full" />
      </div>
      <SkeletonPulse className="w-24 h-3 mb-3" />
      <SkeletonPulse className="w-32 h-7 mb-5" />
      <SkeletonPulse className="w-full h-1.5 rounded-full" />
    </motion.div>
  );
}

function ChartSkeleton() {
  return (
    <motion.div className="premium-card p-4 md:p-8" initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.2}}>
      <div className="flex items-center justify-between mb-8">
        <div>
          <SkeletonPulse className="w-36 h-4 mb-2" />
          <SkeletonPulse className="w-52 h-3" />
        </div>
        <SkeletonPulse className="w-20 h-3" />
      </div>
      <div className="h-56 w-full flex items-end gap-2 px-4">
        {[40,65,50,80,55,70,45,60,75,50,85,65].map((h,i)=>(
          <motion.div key={i} className="flex-1 rounded-t-md bg-gradient-to-t from-gray-100 to-gray-50 dark:from-accent dark:to-background"
            initial={{height:0}} animate={{height:`${h}%`}}
            transition={{duration:0.6,delay:0.3+i*0.05,ease:"easeOut"}}
            style={{opacity:0.6}} />
        ))}
      </div>
    </motion.div>
  );
}

function SidebarSkeleton() {
  return (
    <motion.div className="premium-card p-4 md:p-8" initial={{opacity:0,x:16}} animate={{opacity:1,x:0}} transition={{delay:0.25}}>
      <div className="flex items-center justify-between mb-6">
        <SkeletonPulse className="w-20 h-4" />
        <SkeletonPulse className="w-16 h-5 rounded-full" />
      </div>
      <SkeletonPulse className="w-full h-1.5 rounded-full mb-6" />
      <div className="space-y-4">
        {[1,2,3].map(i=>(
          <div key={i} className="flex items-center gap-3">
            <SkeletonPulse className="w-5 h-5 rounded-full" />
            <SkeletonPulse className="flex-1 h-3" />
          </div>
        ))}
      </div>
      <SkeletonPulse className="w-full h-11 rounded-xl mt-6" />
    </motion.div>
  );
}

function DashboardSkeleton() {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  return (
    <div className="space-y-8 max-w-[1400px]">
      <motion.div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 md:gap-4 md:p-6"
        initial={{opacity:0,y:16}} animate={{opacity:1,y:0}}>
        <div>
          <p className="section-tag mb-2 flex items-center gap-2">
            <motion.span animate={{opacity:[0.4,1,0.4]}} transition={{duration:1.5,repeat:Infinity}}>
              Connecting to your space...
            </motion.span>
          </p>
          <h2 className="text-4xl font-bold text-foreground leading-tight mb-3">
            {greeting}. <SkeletonPulse className="inline-block w-28 h-8 align-middle" />
          </h2>
          <SkeletonPulse className="w-72 h-4 mt-2" />
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <SkeletonPulse className="w-36 h-11 rounded-xl" />
          <SkeletonPulse className="w-36 h-11 rounded-xl" />
        </div>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <MetricSkeleton delay={0.05}/>
        <MetricSkeleton delay={0.10}/>
        <MetricSkeleton delay={0.15}/>
        <MetricSkeleton delay={0.20}/>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-4 md:p-6">
        <div className="xl:col-span-2 space-y-5">
          <ChartSkeleton/>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[1,2].map(i=>(
              <motion.div key={i} className="premium-card p-4 md:p-6 flex items-center gap-5 border-dashed border-2"
                initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.3+i*0.05}}>
                <SkeletonPulse className="w-12 h-12 rounded-xl shrink-0" />
                <div className="flex-1">
                  <SkeletonPulse className="w-28 h-3.5 mb-2" />
                  <SkeletonPulse className="w-20 h-2.5" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
        <div className="space-y-5">
          <SidebarSkeleton/>
          <motion.div className="rounded-2xl p-4 md:p-8" style={{background:"linear-gradient(135deg,#0F2020 0%,#1A3535 100%)"}}
            initial={{opacity:0,x:16}} animate={{opacity:1,x:0}} transition={{delay:0.35}}>
            <SkeletonPulse className="w-28 h-3 mb-3 !bg-white/10" />
            <SkeletonPulse className="w-44 h-5 mb-3 !bg-white/10" />
            <SkeletonPulse className="w-full h-3 mb-2 !bg-white/10" />
            <SkeletonPulse className="w-3/4 h-3 mb-6 !bg-white/10" />
            <SkeletonPulse className="w-28 h-3 !bg-white/10" />
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardOverview() {
  const { user } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [habits, setHabits] = useState<any[]>([]);
  const [moodHistory, setMoodHistory] = useState<any[]>([]);
  const [totalMoods, setTotalMoods] = useState(0);
  const [analytics, setAnalytics] = useState<any>(null);
  const [userName, setUserName] = useState("");
  const [loading, setLoading] = useState(true);
  const [showBreathing, setShowBreathing] = useState<"gentle" | "quick" | "relax" | null>(null);

  useEffect(() => { setMounted(true); }, []);

  const loadAllData = useCallback(() => {
    if (!mounted) return;
    Promise.all([
      fetchWithAuth("/wellness/history/mood").then(r=>r.json()).catch(()=>cacheGet("moodHistory") || []),
      fetchWithAuth("/analytics/prediction").then(r=>r.json()).catch(()=>cacheGet("analytics") || null),
      fetchWithAuth("/profile").then(r=>r.json()).catch(()=>cacheGet("profile") || null),
      fetchWithAuth("/habits").then(r=>r.json()).catch(()=>cacheGet("habits") || []),
    ]).then(([moods, analyticsData, profileData, habitsData]) => {
      // Cache for offline use
      if (Array.isArray(moods) && moods.length > 0) cacheSet("moodHistory", moods);
      if (analyticsData) cacheSet("analytics", analyticsData);
      if (profileData) cacheSet("profile", profileData);
      if (Array.isArray(habitsData)) cacheSet("habits", habitsData);

      if (profileData?.name) setUserName(profileData.name);
      else if (profileData?.email) {
        const n = profileData.email.split("@")[0];
        setUserName(n.charAt(0).toUpperCase() + n.slice(1));
      }
      if (Array.isArray(habitsData)) setHabits(habitsData);
      if (Array.isArray(moods) && moods.length > 0) {
        setTotalMoods(moods.length);
        const chartData = moods.slice(0,20).reverse().map((m:any, i:number) => {
          const d = parseUTC(m.timestamp);
          const days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
          const label = days[d.getDay()];
          return { 
            uniqueId: `${i}-${m.timestamp}`, // unique string to prevent Recharts grouping bug
            day: label, 
            score: m.score, 
            energy: m.energy,
            fullTime: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
        });
        setMoodHistory(chartData);
      } else {
        setTotalMoods(0);
        setMoodHistory([]);
      }
      if (analyticsData) setAnalytics(analyticsData);
      setLoading(false);
    });
  }, [mounted]);

  useEffect(() => {
    loadAllData();
    if (typeof window !== "undefined") {
      window.addEventListener("neuro-sync", loadAllData);
      return () => window.removeEventListener("neuro-sync", loadAllData);
    }
  }, [loadAllData]);

  // Real-time WebSocket: instantly update analytics when AI finishes
  useWellnessWebSocket(user?.id, (data: any) => {
    setAnalytics(data);
    cacheSet("analytics", data);
  });

  if (!mounted) return null;
  if (loading) return <DashboardSkeleton />;

  const hasEnoughData = totalMoods >= 3;
  const hasAnyData = totalMoods >= 1;

  const wellbeingScore = hasEnoughData
    ? analytics?.wellnessScore
      ? (analytics.wellnessScore / 20).toFixed(1)
      : (moodHistory.reduce((a:number,b:any)=>a+b.score,0)/moodHistory.length).toFixed(1)
    : null;

  const burnoutRisk = hasEnoughData ? (analytics?.burnoutRisk || "LOW") : null;

  const statusText = !hasAnyData
    ? "Building your baseline"
    : !hasEnoughData
    ? `${totalMoods} of 3 entries needed`
    : burnoutRisk === "HIGH" ? "Watch Out"
    : burnoutRisk === "MEDIUM" ? "Getting There"
    : "Steady";

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const displayName = userName || "there";
  const completedHabits = habits.filter(h => h.doneToday).length;
  const totalHabits = habits.length;
  const pct = totalHabits > 0 ? Math.round((completedHabits / totalHabits) * 100) : 0;
  
  const toggleHabit = async (id: number) => {
    try {
      await fetchWithAuth(`/habits/${id}/log`, { method: "POST" });
      const res = await fetchWithAuth("/habits");
      const data = await res.json();
      if (Array.isArray(data)) setHabits(data);
    } catch(e) {}
  };

  return (
    <div className="space-y-8 max-w-[1400px]">

      {/* Welcome */}
      <motion.div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 md:gap-4 md:p-6"
        initial={{opacity:0,y:16}} animate={{opacity:1,y:0}}>
        <div>
          <p className="section-tag mb-2">
            {`Status: ${!hasEnoughData ? "Building Baseline" : burnoutRisk === "LOW" ? "Steady" : "Watch Out"}`}
          </p>
          <h2 className="text-4xl font-bold text-foreground leading-tight mb-3">
            {greeting}, {displayName}. 
          </h2>
          <p className="text-sm text-muted leading-relaxed max-w-lg">
            {totalMoods > 0
              ? `You have logged ${totalMoods} mood entries so far. Keep it up!`
              : "Your mind is finding its balance. Log your first mood to see real AI insights!"}
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button onClick={()=>setShowBreathing("relax")}
            className="flex items-center gap-2.5 px-5 py-3 rounded-xl border border-border bg-card hover:bg-accent hover:border-primary/20 transition-all text-muted hover:text-foreground">
            <Calendar className="w-4 h-4"/><span className="label-xs">Pause & Breathe</span>
          </button>
          <Link href="/dashboard/log">
            <button className="btn-primary flex items-center gap-2.5 px-5 py-3 group">
              <span>Daily Check-in</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5"/>
            </button>
          </Link>
        </div>
      </motion.div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <MetricCard icon={Activity} label="Well-being Index"
          value={wellbeingScore ? `${wellbeingScore} / 5.0` : "Need more data"}
          badge={hasEnoughData ? "Live" : "Building"}
          badgeColor={hasEnoughData ? "green" : "teal"}
          barWidth={wellbeingScore ? `${Math.min((Number(wellbeingScore)/5)*100,100)}%` : "0%"}
          delay={0.05}/>
        <MetricCard icon={Zap} label="Burnout Risk"
          value={burnoutRisk ? burnoutRisk : "Insufficient data"}
          badge={!hasEnoughData ? "Need 3+ logs" : burnoutRisk === "LOW" ? "Good" : "Watch"}
          badgeColor={!hasEnoughData ? "teal" : burnoutRisk === "LOW" ? "green" : "red"}
          barWidth={!hasEnoughData ? "5%" : burnoutRisk === "LOW" ? "20%" : burnoutRisk === "MEDIUM" ? "55%" : "85%"}
          delay={0.10}/>
        <MetricCard icon={Brain} label="Focus Capacity"
          value={!hasEnoughData ? "Insufficient data" : analytics?.focusDropRisk === "LOW" ? "Strong" : analytics?.focusDropRisk === "HIGH" ? "Needs attention" : "Moderate"}
          badge={!hasEnoughData ? "Need 3+ logs" : "AI"}
          badgeColor={!hasEnoughData ? "teal" : "green"}
          barWidth={!hasEnoughData ? "5%" : analytics?.focusDropRisk === "LOW" ? "85%" : analytics?.focusDropRisk === "HIGH" ? "25%" : "55%"}
          delay={0.15}/>
        <MetricCard icon={Award} label="Mood Entries"
          value={`${totalMoods} logged`}
          badge={totalMoods >= 3 ? "Tracking" : `${totalMoods}/3 to start`}
          badgeColor={totalMoods >= 3 ? "green" : "teal"}
          barWidth={`${Math.min(totalMoods*33,100)}%`}
          delay={0.20}/>
      </div>


      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-4 md:p-6">
        <div className="xl:col-span-2 space-y-5">

          {/* Chart */}
          <motion.div className="premium-card p-4 md:p-8" initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.2}}>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h4 className="text-base font-bold text-foreground">Your Inner Balance</h4>
                <p className="label-xs mt-1">{moodHistory.length>0?"Based on your real mood logs":"Chart will appear after your first log"}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary"/>
                <span className="label-xs">Your Vibe</span>
              </div>
            </div>
            <div className="h-56 w-full" style={{minHeight:"200px",width:"100%"}}>
              <ResponsiveContainer width="100%" height="100%" minWidth={100}>
                <AreaChart data={moodHistory} margin={{left:0,right:0,top:4,bottom:0}}>
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4A8B8B" stopOpacity={0.18}/>
                      <stop offset="100%" stopColor="#4A8B8B" stopOpacity={0.01}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8EFEF"/>
                  <XAxis dataKey="uniqueId" tickFormatter={(val, idx) => moodHistory[idx]?.day || ""} axisLine={false} tickLine={false} tick={{fontSize:10,fill:"#9BB0B0",fontWeight:700}}/>
                  <YAxis hide domain={[1,5]}/>
                  <Tooltip content={<CustomTooltip/>}/>
                  <Area type="monotone" dataKey="score" stroke="#4A8B8B" strokeWidth={2.5} fill="url(#scoreGrad)" dot={{fill:"#4A8B8B",r:3,strokeWidth:0}} activeDot={{r:5,fill:"#4A8B8B",stroke:"white",strokeWidth:2}}/>
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div className="grid grid-cols-1 sm:grid-cols-2 gap-5" initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.3}}>
            <div onClick={()=>setShowBreathing("gentle")}
              className="premium-card p-4 md:p-6 flex items-center gap-5 cursor-pointer group border-dashed border-2 hover:border-primary/30 hover:bg-accent/50">
              <div className="w-12 h-12 rounded-xl bg-background border border-border flex items-center justify-center shrink-0 group-hover:bg-accent group-hover:border-primary/20 transition-all">
                <Wind className="w-5 h-5 text-muted group-hover:text-primary transition-colors"/>
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-foreground leading-none mb-1">Gentle Breathing</p>
                <p className="label-xs">Start 5m session</p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted opacity-0 group-hover:opacity-100 transition-all"/>
            </div>
            <Link href="/dashboard/journal">
              <div className="premium-card p-4 md:p-6 flex items-center gap-5 cursor-pointer group border-dashed border-2 hover:border-primary/30 hover:bg-accent/50">
                <div className="w-12 h-12 rounded-xl bg-background border border-border flex items-center justify-center shrink-0 group-hover:bg-accent group-hover:border-primary/20 transition-all">
                  <Sparkles className="w-5 h-5 text-muted group-hover:text-primary transition-colors"/>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-foreground leading-none mb-1">Daily Reflections</p>
                  <p className="label-xs">How was your day?</p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted opacity-0 group-hover:opacity-100 transition-all"/>
              </div>
            </Link>
          </motion.div>
        </div>

        {/* Right Column */}
        <div className="space-y-5">
          <motion.div className="premium-card p-4 md:p-8" initial={{opacity:0,x:16}} animate={{opacity:1,x:0}} transition={{delay:0.25}}>
            <div className="flex items-center justify-between mb-6">
              <h4 className="text-sm font-bold text-foreground">Daily Care</h4>
              <span className="badge-neutral">{pct}% done</span>
            </div>
            <div className="progress-track mb-6">
              <motion.div className="progress-fill" initial={{width:0}} animate={{width:`${pct}%`}} transition={{duration:0.8,delay:0.5}}/>
            </div>
            <div className="space-y-3">
              {habits.length === 0 ? (
                <div className="text-center py-6">
                  <p className="text-sm text-muted mb-3">No habits built yet.</p>
                  <Link href="/dashboard/habits" className="text-xs font-bold text-primary hover:underline">
                    Create your first habit →
                  </Link>
                </div>
              ) : (
                habits.slice(0, 5).map((habit) =>(
                  <button key={habit.id} onClick={()=>toggleHabit(habit.id)}
                    className="w-full flex items-center gap-3 group py-2 rounded-lg hover:bg-accent px-2 transition-all">
                    {habit.doneToday
                      ?<CheckCircle2 className="w-5 h-5 text-primary shrink-0"/>
                      :<Circle className="w-5 h-5 text-muted-dim shrink-0 group-hover:text-primary/40 transition-colors"/>}
                    <span className={cn("text-xs font-semibold transition-colors truncate",
                      habit.doneToday?"text-foreground line-through decoration-muted-dim":"text-muted group-hover:text-foreground")}>
                      {habit.name}
                    </span>
                  </button>
                ))
              )}
            </div>
            <Link href="/dashboard/log">
              <button className="btn-primary w-full mt-6 py-3 rounded-xl">Log Today</button>
            </Link>
          </motion.div>

          <motion.div className="rounded-2xl p-4 md:p-8 relative overflow-hidden"
            style={{background:"linear-gradient(135deg,#0F2020 0%,#1A3535 100%)"}}
            initial={{opacity:0,x:16}} animate={{opacity:1,x:0}} transition={{delay:0.35}}>
            <div className="absolute -right-6 -top-4 md:p-6 opacity-[0.07]">
              <Brain className="w-36 h-36 text-white"/>
            </div>
            <p className="section-tag mb-3 flex items-center gap-1.5" style={{color:"#6BA8A8"}}>A Gentle Nudge <Heart className="w-3.5 h-3.5 fill-current"/></p>
            <h5 className="text-lg font-bold text-white leading-tight mb-3">
              {moodHistory.length===0?"Ready to start?":"Keep the momentum!"}
            </h5>
            <p className="text-sm text-slate-400 leading-relaxed mb-6">
              {moodHistory.length===0
                ?"Log your first mood to start seeing real AI insights."
                :"You have been doing great. A short rest could help you feel refreshed."}
            </p>
            <button onClick={()=>setShowBreathing("relax")}
              className="flex items-center gap-2 hover:text-white transition-colors group" style={{color:"#6BA8A8"}}>
              <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">Take a breath <Wind className="w-3.5 h-3.5"/></span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5"/>
            </button>
          </motion.div>
        </div>
      </div>

      {/* Breathing Modal */}
      <AnimatePresence>
        {showBreathing && <BreathworkModal mode={showBreathing} onClose={()=>setShowBreathing(null)}/>}
      </AnimatePresence>
    </div>
  );
}

















