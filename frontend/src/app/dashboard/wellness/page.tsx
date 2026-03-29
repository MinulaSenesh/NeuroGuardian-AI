"use client";
import { AnimatePresence } from "framer-motion";
import { BreathworkModal } from "@/components/wellness/BreathworkModal";
import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { cn, parseUTC } from "@/lib/utils";
import {
  ResponsiveContainer, ComposedChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, Area
} from "recharts";
import { TrendingUp, Plus, RefreshCw, Brain, Leaf } from "lucide-react";
import Link from "next/link";
import { fetchWithAuth } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { useWellnessWebSocket } from "@/hooks/useWellnessWebSocket";
import { cacheSet, cacheGet } from "@/lib/offlineCache";

const CustomTooltip = ({active,payload,label}:any) => {
  if(active&&payload?.length) return (
    <div className="bg-card border border-border rounded-xl px-4 py-3 shadow-lg">
      <p className="label-xs text-muted mb-2">{label}</p>
      {payload.filter((p:any) => p.value !== null && p.value !== undefined && !isNaN(p.value)).map((p:any) => (
        <div key={p.name} className="flex items-center gap-2 mb-1">
          <span className="w-2 h-2 rounded-full" style={{background:p.color}}/>
          <span className="text-xs font-semibold text-foreground">{p.name}: {Number(p.value).toFixed(1)}</span>
        </div>
      ))}
    </div>
  );
  return null;
};

export default function WellnessPage() {
  const { user } = useAuthStore();
  const [chartData, setChartData] = useState<any[]>([]);
  const [showBreathing, setShowBreathing] = useState<"gentle" | "quick" | "relax" | null>(null);
  const [patterns, setPatterns] = useState([
    {label:"Stress Index",   value:"—", pct:0, color:"#2E9E6B"},
    {label:"Mood Score",     value:"—", pct:0, color:"#4A8B8B"},
    {label:"Energy Level",   value:"—", pct:0, color:"#6BA8A8"},
    {label:"Wellness Score", value:"—", pct:0, color:"#8BC4C4"},
  ]);
  const [lastSync, setLastSync] = useState("never");
  const [syncing, setSyncing] = useState(false);
  const [analytics, setAnalytics] = useState<any>(null);
  const [syncCount, setSyncCount] = useState(0);
  const [activeLines, setActiveLines] = useState({mood:true, energy:true, stress:true});

  const syncData = useCallback(async () => {
    setSyncing(true);
    try {
      const [moodRes, stressRes, analyticsRes] = await Promise.all([
        fetchWithAuth("/wellness/history/mood").then(r=>r.json()).catch(()=>[]),
        fetchWithAuth("/wellness/history/stress").then(r=>r.json()).catch(()=>[]),
        fetchWithAuth("/analytics/prediction").then(r=>r.json()).catch(()=>null),
      ]);

      if (Array.isArray(moodRes) && moodRes.length > 0) {
        // Find if they are all same day
        const allSameDay = moodRes.slice(0,20).every((m:any) =>
          parseUTC(m.timestamp).toDateString() === parseUTC(moodRes[0].timestamp).toDateString()
        );

        const moodChart = moodRes.slice(0,20).reverse().map((m:any) => {
          const d = parseUTC(m.timestamp);
          const days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
          const h = d.getHours() % 12 || 12;
          const mins = d.getMinutes().toString().padStart(2,"0");
          const ampm = d.getHours() >= 12 ? "PM" : "AM";
          
          // If all logs are from today, just show time. If multi-day, show Day + time
          const label = allSameDay ? `${h}:${mins} ${ampm}` : `${days[d.getDay()]} ${h}:${mins}${ampm.charAt(0)}`;
          
          return {
            time: label,
            mood: m.score,
            energy: m.energy || null,
            timestamp: m.timestamp
          };
        });

        // Strictly match stress pairs (created simultaneously by AI or manual log)
        if (Array.isArray(stressRes) && stressRes.length > 0) {
          moodChart.forEach((point:any) => {
            const moodTime = parseUTC(point.timestamp).getTime();
            
            // Find the absolutely closest single stress log within 60 seconds
            let closestStress: any = null;
            let minDiff = Infinity;
            
            stressRes.forEach((s:any) => {
              const diff = Math.abs(parseUTC(s.timestamp).getTime() - moodTime);
              if (diff < minDiff && diff < 60 * 1000) { // 60-second strict window
                minDiff = diff;
                closestStress = s;
              }
            });
            
            if (closestStress) {
              // Normalize stress 1-10 to fit on 1-6 Y axis by multiplying by 0.5
              point.stress = Math.round(Number(closestStress.level) * 0.5 * 10) / 10;
            }
          });
        }

        setChartData(moodChart);

        // Calculate patterns
        const avgMood = moodRes.reduce((a:number,b:any)=>a+b.score,0)/moodRes.length;
        const avgEnergy = moodRes.reduce((a:number,b:any)=>a+(b.energy||3),0)/moodRes.length;
        const burnout = analyticsRes?.burnoutRisk || "LOW";
        const stressPct = burnout==="HIGH"?85:burnout==="MEDIUM"?50:18;
        const stressLabel = burnout==="HIGH"?"High":burnout==="MEDIUM"?"Medium":"Low";
        const wellnessScore = analyticsRes?.wellnessScore || 70;

        setPatterns([
          {label:"Stress Index",   value:stressLabel,                 pct:stressPct,     color:"#2E9E6B"},
          {label:"Mood Score",     value:`${avgMood.toFixed(1)}/5`,   pct:Math.round((avgMood/5)*100), color:"#4A8B8B"},
          {label:"Energy Level",   value:`${avgEnergy.toFixed(1)}/5`, pct:Math.round((avgEnergy/5)*100), color:"#6BA8A8"},
          {label:"Wellness Score", value:`${wellnessScore}%`,         pct:wellnessScore, color:"#8BC4C4"},
        ]);

        if (analyticsRes) setAnalytics(analyticsRes);
      }

      const now = new Date();
      setLastSync(`${now.getHours().toString().padStart(2,"0")}:${now.getMinutes().toString().padStart(2,"0")}:${now.getSeconds().toString().padStart(2,"0")}`);
      setSyncCount(c=>c+1);
    } catch(e) {
      console.error("Sync error:", e);
    } finally {
      setSyncing(false);
    }
  }, []);

  const runAIAnalysis = async () => {
    setSyncing(true);
    try {
      await fetchWithAuth("/analytics/refresh", {method:"POST"});
      await syncData();
    } catch(e) { console.error(e); } finally { setSyncing(false); }
  };

  useEffect(() => { syncData(); }, [syncData]);
  useEffect(() => {
    const interval = setInterval(() => syncData(), 30000);
    return () => clearInterval(interval);
  }, [syncData]);
  useEffect(() => {
    const handler = () => syncData();
    window.addEventListener("neuro-sync", handler);
    return () => window.removeEventListener("neuro-sync", handler);
  }, [syncData]);

  // Real-time WebSocket: instantly update when AI finishes
  useWellnessWebSocket(user?.id, (data: any) => {
    setAnalytics(data);
    cacheSet("wellness_analytics", data);
    // Update patterns from the pushed data
    const wellnessScore = data.wellnessScore || 70;
    const burnout = data.burnoutRisk || "LOW";
    const stressPct = burnout === "HIGH" ? 85 : burnout === "MEDIUM" ? 50 : 18;
    const stressLabel = burnout === "HIGH" ? "High" : burnout === "MEDIUM" ? "Medium" : "Low";
    setPatterns(prev => [
      { ...prev[0], value: stressLabel, pct: stressPct },
      prev[1],
      prev[2],
      { ...prev[3], value: `${wellnessScore}%`, pct: wellnessScore },
    ]);
    const now = new Date();
    setLastSync(`${now.getHours().toString().padStart(2,"0")}:${now.getMinutes().toString().padStart(2,"0")}:${now.getSeconds().toString().padStart(2,"0")}`);
  });

  const burnoutColor = analytics?.burnoutRisk==="HIGH"?"badge-warning":
                       analytics?.burnoutRisk==="MEDIUM"?"badge-neutral":"badge-positive";

  const toggleLine = (line: keyof typeof activeLines) => {
    setActiveLines(prev => ({...prev, [line]: !prev[line]}));
  };

  return (
    <div className="space-y-8 max-w-[1400px]">

      {/* Header */}
      <motion.div className="flex items-end justify-between"
        initial={{opacity:0,y:12}} animate={{opacity:1,y:0}}>
        <div>
          <p className="section-tag mb-2">Your Wellbeing</p>
          <h2 className="text-xl md:text-2xl md:text-3xl font-bold text-foreground">Mindful Balance</h2>
          <p className="text-sm text-muted mt-2">Syncing every 30 seconds and after every action.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/dashboard/log">
            <button className="btn-primary flex items-center gap-2 px-5 py-3">
              <Plus className="w-4 h-4"/><span>Add Entry</span>
            </button>
          </Link>
        </div>
      </motion.div>

      {/* Analytics Banner */}
      {analytics && (
        <motion.div className="space-y-4"
          initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:0.05}}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {label:"Wellness Score", value:`${analytics.wellnessScore}%`, color:"badge-positive"},
              {label:"Burnout Risk",   value:analytics.burnoutRisk||"LOW",  color:burnoutColor},
              {label:"Focus Risk",     value:analytics.focusDropRisk||"MEDIUM", color:"badge-neutral"},
            ].map(item=>(
              <div key={item.label} className="premium-card p-5 flex items-center justify-between">
                <span className="label-xs">{item.label}</span>
                <span className={item.color}>{item.value}</span>
              </div>
            ))}
          </div>
          {analytics.AIExplanation && (
            <div className="premium-card p-5 flex items-start gap-3 bg-accent/30 border-primary/15">
              <Brain className="w-4 h-4 text-primary shrink-0 mt-0.5"/>
              <div>
                <p className="label-xs text-primary mb-1">AI Insight</p>
                <p className="text-xs text-foreground leading-relaxed">{analytics.AIExplanation}</p>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-1 md:grid-cols-3 gap-4 md:gap-4 md:p-6">

        {/* Multi-line Chart */}
        <motion.div className="xl:col-span-2 premium-card p-4 md:p-8"
          initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.1}}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-sm font-bold text-foreground">Wellness Trends</h4>
              <p className="label-xs mt-1">
                {chartData.length>0 ? `Based on ${chartData.length} real entries` : "Log moods to see your chart"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-3.5 h-3.5 text-primary"/>
              <span className="label-xs text-primary">Live</span>
            </div>
          </div>

          {/* Line toggles */}
          <div className="flex items-center gap-3 mb-6">
            {[
              {key:"mood",   label:"Mood",   color:"#4A8B8B"},
              {key:"energy", label:"Energy", color:"#6BA8A8"},
              {key:"stress", label:"Stress", color:"#E07070"},
            ].map(({key,label,color}) => (
              <button key={key}
                onClick={()=>toggleLine(key as keyof typeof activeLines)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border",
                  activeLines[key as keyof typeof activeLines]
                    ? "text-white border-transparent"
                    : "bg-card text-muted border-border"
                )}
                style={activeLines[key as keyof typeof activeLines] ? {background:color,borderColor:color} : {}}>
                <span className="w-2 h-2 rounded-full" style={{background:color}}/>
                {label}
              </button>
            ))}
            <span className="label-xs text-muted ml-2">Click to toggle</span>
          </div>

          <div style={{width:"100%",height:"280px",minHeight:"280px"}}>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{left:0,right:0,top:4,bottom:0}}>
                  <defs>
                    <linearGradient id="moodGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4A8B8B" stopOpacity={0.15}/>
                      <stop offset="100%" stopColor="#4A8B8B" stopOpacity={0.01}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8EFEF"/>
                  <XAxis dataKey="time" axisLine={false} tickLine={false}
                    tick={{fontSize:10,fill:"#9BB0B0",fontWeight:700}}/>
                  <YAxis domain={[0,6]} axisLine={false} tickLine={false}
                    tick={{fontSize:9,fill:"#9BB0B0"}} tickCount={7}/>
                  <Tooltip content={<CustomTooltip/>}/>
                  {activeLines.mood && (
                    <Area type="monotone" dataKey="mood" name="Mood" stroke="#4A8B8B"
                      strokeWidth={2.5} fill="url(#moodGrad)"
                      dot={{fill:"#4A8B8B",r:3,strokeWidth:0}}
                      activeDot={{r:5,fill:"#4A8B8B",stroke:"white",strokeWidth:2}}/>
                  )}
                  {activeLines.energy && (
                    <Line type="monotone" dataKey="energy" name="Energy" stroke="#6BA8A8"
                      strokeWidth={2} strokeDasharray="5 3" connectNulls={true}
                      dot={{fill:"#6BA8A8",r:3,strokeWidth:0}}
                      activeDot={{r:5,fill:"#6BA8A8",stroke:"white",strokeWidth:2}}/>
                  )}
                  {activeLines.stress && (
                    <Line type="monotone" dataKey="stress" name="Stress" stroke="#E07070"
                      strokeWidth={2} strokeDasharray="3 3" connectNulls={true}
                      dot={{fill:"#E07070",r:3,strokeWidth:0}}
                      activeDot={{r:5,fill:"#E07070",stroke:"white",strokeWidth:2}}/>
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center">
                <div className="text-center">
                  <p className="text-muted text-sm mb-3">No data yet</p>
                  <Link href="/dashboard/log">
                    <button className="btn-primary px-4 py-2">Log First Mood</button>
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Chart legend */}
          <div className="flex items-center gap-4 md:gap-4 md:p-6 mt-4 pt-4 border-t border-border">
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 bg-[#4A8B8B]"/>
              <span className="label-xs">Mood (1-5)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 bg-[#6BA8A8]" style={{borderTop:"2px dashed #6BA8A8",height:0}}/>
              <span className="label-xs">Energy (1-5)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 bg-[#E07070]" style={{borderTop:"2px dashed #E07070",height:0}}/>
              <span className="label-xs">Stress (normalized 1-5)</span>
            </div>
          </div>
        </motion.div>

        {/* Patterns */}
        <motion.div className="premium-card p-4 md:p-8"
          initial={{opacity:0,x:12}} animate={{opacity:1,x:0}} transition={{delay:0.15}}>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary"/>
              <h4 className="text-sm font-bold text-foreground">Your Patterns</h4>
            </div>
            <RefreshCw className={cn("w-3.5 h-3.5 text-muted cursor-pointer hover:text-primary",syncing&&"animate-spin")} onClick={runAIAnalysis}/>
          </div>
          <div className="space-y-5">
            {patterns.map((p,i)=>(
              <motion.div key={p.label}
                initial={{opacity:0,x:8}} animate={{opacity:1,x:0}}
                transition={{delay:0.2+i*0.07}}>
                <div className="flex items-center justify-between mb-2">
                  <span className="label-xs">{p.label}</span>
                  <span className="text-xs font-bold text-foreground">{p.value}</span>
                </div>
                <div className="progress-track">
                  <motion.div className="progress-fill"
                    style={{background:`linear-gradient(90deg,${p.color},${p.color}99)`}}
                    initial={{width:0}} animate={{width:`${p.pct}%`}}
                    transition={{duration:0.8,delay:0.3+i*0.07}}/>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="mt-6 pt-5 border-t border-border flex items-center justify-between">
            <div className="flex items-center gap-2 text-muted">
              <RefreshCw className="w-3 h-3"/>
              <span className="label-xs">Last sync: {lastSync}</span>
            </div>
            <span className="label-xs text-primary">{syncCount} total</span>
          </div>
        </motion.div>
      </div>

      {/* Action Cards */}
      <motion.div className="grid grid-cols-1 md:grid-cols-1 md:grid-cols-3 gap-5"
        initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.25}}>
        {[
          {icon:Leaf,     title:"Gentle Breathing", desc:"Follow your breath to find a moment of peace.", cta:"Start Journey", href:"/dashboard/wellness", onClick:()=>setShowBreathing("gentle")},
          {icon:TrendingUp,title:"Quiet Thoughts",  desc:"Note small moments of joy and celebrate your inner light.", cta:"Take a Moment", href:"/dashboard/journal"},
          {icon:Brain,    title:"Finding Your Calm",desc:"You have been doing great. A short rest could help.", cta:"Take a Break", onClick:()=>setShowBreathing("relax"), accent:true},
        ].map(({icon:Icon,title,desc,cta,href,accent,onClick})=>(
          <div key={title} className={cn("premium-card p-4 md:p-6 flex flex-col",accent&&"border-primary/20 bg-accent/30")}>
            {accent&&<p className="label-xs text-primary mb-3">A Soft Nudge</p>}
            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mb-4",
              accent?"bg-primary/10":"bg-background border border-border")}>
              <Icon className={cn("w-5 h-5",accent?"text-primary":"text-muted")}/>
            </div>
            <h5 className="text-sm font-bold text-foreground mb-2">{title}</h5>
            <p className="text-xs text-muted leading-relaxed mb-5 flex-1">{desc}</p>
            <button onClick={onClick ?? undefined} className={cn("w-full py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all",
                accent?"btn-primary":"border border-border text-muted hover:border-primary/30 hover:text-primary hover:bg-accent")}>
                {cta}
            </button>
          </div>
        ))}
      </motion.div>
      <AnimatePresence>
        {showBreathing && <BreathworkModal mode={showBreathing} onClose={() => setShowBreathing(null)} />}
      </AnimatePresence>
    </div>
  );
}
