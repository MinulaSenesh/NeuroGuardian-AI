"use client";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { fetchWithAuth } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { User, Bell, Shield, LogOut, Save, Loader2, CheckCircle2, Trash2, Eye, EyeOff, FileDown, Sun, Moon, Laptop, Clock, HeartPulse, Zap, FileText, X, Lock, Fingerprint } from "lucide-react";
import { useTheme } from "next-themes";
import { generateWellnessReport } from "@/lib/generatePDF";
import { useNotificationContext } from "@/context/NotificationContext";
import { useBiometricAuth } from "@/hooks/useBiometricAuth";
import { initializeFirebase, checkPushPermission } from "@/lib/firebase";

type Tab = "profile" | "alerts" | "security";

export default function SettingsPage() {
  const router = useRouter();
  const { logout } = useAuthStore();
  const notifCtx = useNotificationContext();
  const biometric = useBiometricAuth();
  const [tab, setTab] = useState<Tab>("profile");
  const { theme, setTheme } = useTheme();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [ageRange, setAgeRange] = useState("18-24");
  const [occupation, setOccupation] = useState("Student");
  const [sleepTarget, setSleepTarget] = useState(8);
  const [stressTriggers, setStressTriggers] = useState("");
  const [supportStyle, setSupportStyle] = useState("Balanced");
  const [notifDaily, setNotifDaily] = useState(true);
  const [notifNudges, setNotifNudges] = useState(true);
  const [notifBurnout, setNotifBurnout] = useState(true);
  const [notifWeekly, setNotifWeekly] = useState(true);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [email, setEmail] = useState("");
  const [newPass, setNewPass] = useState("");
  const [generatingPDF, setGeneratingPDF] = useState(false);
  const [notifTestMsg, setNotifTestMsg] = useState<string | null>(null);
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetPass, setResetPass] = useState("");
  const [resetError, setResetError] = useState<string | null>(null);

  useEffect(() => {
    checkPushPermission().then(granted => setPushEnabled(granted));
    fetchWithAuth("/profile").then(r=>r.json()).then(data => {
      if (data.name) setName(data.name);
      if (data.ageRange) setAgeRange(data.ageRange);
      if (data.occupation) setOccupation(data.occupation);
      if (data.sleepTargetHours) setSleepTarget(data.sleepTargetHours);
      if (data.stressTriggers) setStressTriggers(data.stressTriggers);
      if (data.preferredSupportStyle) setSupportStyle(data.preferredSupportStyle);
      if (data.notifDailyCheckIn !== undefined) setNotifDaily(data.notifDailyCheckIn);
      if (data.notifWellnessNudges !== undefined) setNotifNudges(data.notifWellnessNudges);
      if (data.notifBurnoutAlerts !== undefined) setNotifBurnout(data.notifBurnoutAlerts);
      if (data.notifWeeklySummary !== undefined) setNotifWeekly(data.notifWeeklySummary);
      if (data.email) setEmail(data.email);
    }).catch(()=>{});

    fetchWithAuth("/auth/me").then(r=>r.json()).then(data => {
      if (data.email) setEmail(data.email);
    }).catch(()=>{});
  }, []);

  const saveProfile = async () => {
    setSaving(true);
    try {
      await fetchWithAuth("/profile", {
        method: "PUT",
        body: JSON.stringify({
          name, ageRange, occupation,
          sleepTargetHours: sleepTarget,
          stressTriggers,
          preferredSupportStyle: supportStyle,
          notifDailyCheckIn: notifDaily,
          notifWellnessNudges: notifNudges,
          notifBurnoutAlerts: notifBurnout,
          notifWeeklySummary: notifWeekly,
          privacyConsented: true
        })
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch(e) {
      console.error("Save failed", e);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => { logout(); router.push("/login"); };

  const downloadReport = async () => {
    setGeneratingPDF(true);
    try {
      const [analyticsRes, moodsRes, stressRes, journalsRes, habitsRes] = await Promise.all([
        fetchWithAuth("/analytics/prediction").then(r=>r.json()).catch(()=>null),
        fetchWithAuth("/wellness/history/mood").then(r=>r.json()).catch(()=>[]),
        fetchWithAuth("/wellness/history/stress").then(r=>r.json()).catch(()=>[]),
        fetchWithAuth("/journals").then(r=>r.json()).catch(()=>[]),
        fetchWithAuth("/habits").then(r=>r.json()).catch(()=>[]),
      ]);

      const avgMood = moodsRes.length > 0
        ? moodsRes.reduce((a:number,b:any)=>a+b.score,0)/moodsRes.length : 0;
      const avgEnergy = moodsRes.length > 0
        ? moodsRes.reduce((a:number,b:any)=>a+(b.energy||3),0)/moodsRes.length : 0;
      const avgStress = stressRes.length > 0
        ? stressRes.reduce((a:number,b:any)=>a+b.level,0)/stressRes.length : 5;

      await generateWellnessReport({
        name: name || "User",
        email: email,
        occupation: occupation,
        sleepTarget: sleepTarget,
        wellnessScore: analyticsRes?.wellnessScore || 70,
        burnoutRisk: analyticsRes?.burnoutRisk || "LOW",
        focusRisk: analyticsRes?.focusDropRisk || "MEDIUM",
        aiExplanation: analyticsRes?.AIExplanation || "No analysis available.",
        avgMood: Math.round(avgMood * 10) / 10,
        avgEnergy: Math.round(avgEnergy * 10) / 10,
        avgStress: Math.round(avgStress * 10) / 10,
        moods: moodsRes,
        stressLogs: stressRes,
        habits: habitsRes,
        moodEntries: moodsRes.length,
        journals: journalsRes,
        generatedAt: new Date().toLocaleString(),
      });
    } catch(e) {
      console.error("PDF generation failed", e);
    } finally {
      setGeneratingPDF(false);
    }
  };

  const handleReset = async (password?: string, isBiometric?: boolean) => {
    setResetting(true);
    setResetError(null);
    if (!useAuthStore.getState().token) {
      setResetError("Not authenticated. Please log in again.");
      return;
    }
    try {
      const res = await fetchWithAuth("/profile/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password: password || "",
          biometricVerified: isBiometric || false
        })
      });
      if (res.ok) {
        setShowResetModal(false);
        logout();
        router.push("/login?message=Account Reset Successful");
      } else {
        const data = await res.json().catch(() => ({}));
        setResetError(data.message || `Error ${res.status}: Verification failed. Please check your password.`);
      }
    } catch (e: any) {
      setResetError(`System error: ${e.message || "Connection lost. Please check your network."}`);
    } finally {
      setResetting(false);
    }
  };

  const tabs = [
    { id: "profile",  label: "User Profile",    icon: User   },
    { id: "alerts",   label: "Alert Prefs",      icon: Bell   },
    { id: "security", label: "Security & Data",  icon: Shield },
  ];

  return (
    <div className="max-w-[1400px] space-y-6">
      <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}}>
        <p className="section-tag mb-2">Configuration</p>
        <h2 className="text-xl md:text-2xl md:text-3xl font-bold text-foreground">Settings</h2>
        <p className="text-sm text-muted mt-2">System & account management</p>
      </motion.div>

      <div className="grid grid-cols-1 xl:grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-4 md:p-6">
        <motion.div className="xl:col-span-1 space-y-1"
          initial={{opacity:0,x:-12}} animate={{opacity:1,x:0}} transition={{delay:0.1}}>
          {tabs.map(({id,label,icon:Icon})=>(
            <button key={id} onClick={()=>setTab(id as Tab)}
              className={cn("w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all",
                tab===id ? "bg-primary text-white shadow-md" : "text-muted hover:bg-accent hover:text-foreground")}>
              <Icon className="w-4 h-4 shrink-0"/>
              <span className="text-xs font-bold uppercase tracking-wider">{label}</span>
            </button>
          ))}
          <div className="pt-4">
            <button onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-muted hover:bg-red-50 hover:text-red-500 transition-all">
              <LogOut className="w-4 h-4 shrink-0"/>
              <span className="text-xs font-bold uppercase tracking-wider">Sign Out</span>
            </button>
          </div>
        </motion.div>

        <motion.div className="xl:col-span-3 space-y-5"
          initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:0.15}}>

          {tab === "profile" && (
            <>
              <div className="premium-card p-4 md:p-8">
                <h4 className="text-sm font-bold text-foreground mb-6">Profile Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="label-xs mb-2 block">Display Name</label>
                    <input value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" className="system-input"/>
                  </div>
                  <div>
                    <label className="label-xs mb-2 block">Email</label>
                    <input value={email} disabled className="system-input opacity-60 cursor-not-allowed"/>
                  </div>
                  <div>
                    <label className="label-xs mb-2 block">Occupation</label>
                    <select value={occupation} onChange={e=>setOccupation(e.target.value)} className="system-input">
                      {["Student","Employee","Freelancer","Researcher","Other"].map(o=>(<option key={o}>{o}</option>))}
                    </select>
                  </div>
                  <div>
                    <label className="label-xs mb-2 block">Age Range</label>
                    <select value={ageRange} onChange={e=>setAgeRange(e.target.value)} className="system-input">
                      {["18-24","25-34","35-44","45+"].map(a=>(<option key={a}>{a}</option>))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="premium-card p-4 md:p-8 mb-6">
                <h4 className="text-sm font-bold text-foreground mb-6">Appearance</h4>
                <div className="space-y-6">
                  <div>
                    <label className="label-xs mb-2 block">Theme</label>
                    <div className="flex gap-3 flex-wrap">
                      {[
                        { id: "light", label: "Light", icon: Sun },
                        { id: "dark", label: "Dark", icon: Moon },
                        { id: "system", label: "System", icon: Laptop },
                      ].map(t=>(
                        <button key={t.id} onClick={()=>setTheme(t.id)}
                          className={cn("px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all",
                            theme===t.id ? "bg-primary text-white shadow-md" : "border border-border text-muted hover:border-primary/30 hover:text-primary hover:bg-accent")}>
                          <t.icon className="w-4 h-4" />
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="premium-card p-4 md:p-8">
                <h4 className="text-sm font-bold text-foreground mb-6">Wellness Preferences</h4>
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between mb-2">
                      <label className="label-xs">Daily Sleep Target</label>
                      <span className="text-sm font-bold text-primary">{sleepTarget} hours</span>
                    </div>
                    <input type="range" min="4" max="12" value={sleepTarget}
                      onChange={e=>setSleepTarget(Number(e.target.value))} className="w-full"/>
                  </div>
                  <div>
                    <label className="label-xs mb-2 block">Known Stress Triggers</label>
                    <textarea value={stressTriggers} onChange={e=>setStressTriggers(e.target.value)}
                      placeholder="e.g. deadlines, public speaking..."
                      rows={3} className="w-full border border-border rounded-xl p-4 text-sm outline-none focus:border-primary/40 resize-none text-foreground placeholder:text-muted-dim"/>
                  </div>
                  <div>
                    <label className="label-xs mb-2 block">How should I talk to you?</label>
                    <div className="flex gap-3 flex-wrap">
                      {["Gentle","Balanced","Direct"].map(s=>(
                        <button key={s} onClick={()=>setSupportStyle(s)}
                          className={cn("px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all",
                            supportStyle===s ? "bg-primary text-white shadow-md" : "border border-border text-muted hover:border-primary/30 hover:text-primary hover:bg-accent")}>
                          {s}
                        </button>
                      ))}
                    </div>
                    <p className="label-xs mt-2 text-muted">This helps the AI adapt its tone when chatting with you.</p>
                  </div>
                </div>
              </div>

              <button onClick={saveProfile} disabled={saving}
                className={cn("btn-primary w-full py-4 rounded-xl flex items-center justify-center gap-2",
                  saving&&"opacity-70 cursor-not-allowed")}>
                {saved ? <><CheckCircle2 className="w-4 h-4"/> Saved!</>
                  : saving ? <><Loader2 className="w-4 h-4 animate-spin"/> Saving...</>
                  : <><Save className="w-4 h-4"/> Save Profile</>}
              </button>
            </>
          )}

          {tab === "alerts" && (
            <div className="premium-card p-4 md:p-8">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h4 className="text-sm font-bold text-foreground">Your Alert Settings</h4>
                  <p className="label-xs mt-1">Configure how and when NeuroGuardian reaches out to you.</p>
                </div>
              </div>

              <div className="space-y-4">
                {/* Master Device Push Toggle */}
                <div className="flex items-center justify-between p-5 rounded-2xl bg-primary/5 border border-primary/20 shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <Bell className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-primary">Device Smart Alerts</p>
                      <p className="label-xs mt-0.5 max-w-[280px]">Get vital wellness tips and real-time reminders directly on your device.</p>
                    </div>
                  </div>
                  <button onClick={async () => {
                      if (!pushEnabled) {
                        try {
                          await initializeFirebase();
                          const isGranted = await checkPushPermission();
                          setPushEnabled(isGranted);
                          if (isGranted) {
                            notifCtx.addToast("✓ Smart Alerts Enabled", "Your device is registered for notifications.", "test");
                          }
                        } catch(e) {}
                      } else {
                        try {
                          await fetchWithAuth("/notifications/device-token/all", { method: "DELETE" });
                          setPushEnabled(false);
                          notifCtx.addToast("Smart Alerts Disabled", "Your device has been unregistered.", "test");
                        } catch(e) {}
                      }
                    }}
                    className={cn("w-12 h-6 rounded-full transition-all relative", pushEnabled?"bg-primary":"bg-border")}>
                    <span className={cn("absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all", pushEnabled?"left-7":"left-1")}/>
                  </button>
                </div>

                <div className="h-px bg-border my-2 mx-2" />

                {[
                  {label:"Daily Check-in",   sub:"A gentle nudge to log your mood every 2 hours", state: notifDaily, setter: setNotifDaily, icon: Clock},
                  {label:"Wellness Nudges", sub:"Mindfulness tips and breathing reminders", state: notifNudges, setter: setNotifNudges, icon: HeartPulse},
                  {label:"Smart AI Alerts",   sub:"Instant notification if burnout risk is detected", state: notifBurnout, setter: setNotifBurnout, icon: Zap},
                  {label:"Weekly Insights", sub:"A summary of your progress every Sunday", state: notifWeekly, setter: setNotifWeekly, icon: FileText},
                ].map(item=>(
                  <div key={item.label} className="flex items-center justify-between p-5 rounded-2xl bg-background border border-border/60 hover:border-primary/30 hover:bg-accent/30 transition-all group">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center shrink-0 border border-border group-hover:border-primary/20 transition-colors">
                        <item.icon className="w-4 h-4 text-muted group-hover:text-primary transition-colors" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{item.label}</p>
                        <p className="label-xs mt-0.5">{item.sub}</p>
                      </div>
                    </div>
                    <button onClick={() => {
                        const newState = !item.state;
                        item.setter(newState);
                        if (newState) {
                          notifCtx.addToast(`✓ ${item.label} Enabled`, "Settings updated successfully.", "test");
                        }
                        const prefs = {
                          notifDailyCheckIn: item.label.includes("Daily") ? newState : notifDaily,
                          notifWellnessNudges: item.label.includes("Wellness") ? newState : notifNudges,
                          notifBurnoutAlerts: item.label.includes("Smart") ? newState : notifBurnout,
                          notifWeeklySummary: item.label.includes("Weekly") ? newState : notifWeekly,
                        };
                        fetchWithAuth("/profile", {
                          method: "PUT",
                          body: JSON.stringify({ name, ageRange, occupation, sleepTargetHours: sleepTarget, stressTriggers, preferredSupportStyle: supportStyle, ...prefs, privacyConsented: true })
                        }).catch(() => {});
                      }}
                      className={cn("w-12 h-6 rounded-full transition-all relative", item.state?"bg-primary":"bg-border")}>
                      <span className={cn("absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all", item.state?"left-7":"left-1")}/>
                    </button>
                  </div>
                ))}
              </div>

              <button onClick={saveProfile} disabled={saving}
                className="btn-primary w-full py-4 rounded-xl mt-8 flex items-center justify-center gap-2 shadow-lg shadow-primary/20">
                {saved ? <><CheckCircle2 className="w-4 h-4"/> Changes Saved!</> : <><Save className="w-4 h-4"/> Update My Settings</>}
              </button>
            </div>
          )}

          {tab === "security" && (
            <>
              <div className="premium-card p-4 md:p-8">
                <h4 className="text-sm font-bold text-foreground mb-6">Security & Authentication</h4>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-5 rounded-xl bg-background border border-border">
                    <div>
                      <p className="text-sm font-bold text-foreground">Biometric Lock (Enterprise)</p>
                      <p className="label-xs mt-0.5">Use Fingerprint or FaceID to access your data</p>
                      {!biometric.isAvailable && (
                        <p className="text-[10px] text-amber-600 mt-1 font-bold italic">
                          {biometric.isNative ? "Not supported by device" : "Available in native app only"}
                        </p>
                      )}
                    </div>
                    <button 
                      onClick={async () => {
                        const success = await biometric.enroll(!biometric.isEnrolled);
                        if (success) {
                          notifCtx.addToast(
                            biometric.isEnrolled ? "Biometric Disabled" : "Biometric Enabled",
                            biometric.isEnrolled ? "You'll use your password to login." : "You can now use your biometric ID to login.",
                            "test"
                          );
                        }
                      }}
                      disabled={!biometric.isAvailable}
                      className={cn("w-12 h-6 rounded-full transition-all relative", biometric.isEnrolled?"bg-primary":"bg-border", !biometric.isAvailable && "opacity-30")}
                    >
                      <span className={cn("absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all", biometric.isEnrolled?"left-7":"left-1")}/>
                    </button>
                  </div>

                  <div>
                    <label className="label-xs mb-2 block">Authentication Email</label>
                    <input value={email} disabled className="system-input opacity-60 cursor-not-allowed"/>
                  </div>
                  <div>
                    <label className="label-xs mb-2 block">New Password</label>
                    <div className="relative">
                      <input type={showPassword?"text":"password"} value={newPass}
                        onChange={e=>setNewPass(e.target.value)}
                        placeholder="Enter new password" className="system-input pr-12"/>
                      <button onClick={()=>setShowPassword(p=>!p)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-primary transition-colors">
                        {showPassword?<EyeOff className="w-4 h-4"/>:<Eye className="w-4 h-4"/>}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <div className="premium-card p-4 md:p-8">
                <div className="flex items-center gap-3 mb-4">
                  <FileDown className="w-5 h-5 text-primary"/>
                  <h4 className="text-sm font-bold text-foreground">Wellness Report</h4>
                </div>
                <p className="text-xs text-muted leading-relaxed mb-6">
                  Download a full PDF report of your mental wellness data including AI insights, mood trends, and journal entries.
                </p>
                <button onClick={downloadReport} disabled={generatingPDF}
                  className={cn("btn-primary w-full py-3 rounded-xl flex items-center justify-center gap-2",
                    generatingPDF&&"opacity-70 cursor-not-allowed")}>
                  {generatingPDF
                    ? <><Loader2 className="w-4 h-4 animate-spin"/>Generating PDF...</>
                    : <><FileDown className="w-4 h-4"/>Download Wellness Report</>
                  }
                </button>
              </div>

              <div className="premium-card p-4 md:p-8 border-red-100">
                <div className="flex items-center gap-3 mb-4">
                  <Trash2 className="w-5 h-5 text-red-500"/>
                  <h4 className="text-sm font-bold text-red-600">Danger Zone</h4>
                </div>
                <p className="text-xs text-muted leading-relaxed mb-6">
                  Permanently delete all your records, mood history, and AI insights. This is an irreversible action.
                </p>
                <button 
                  onClick={() => setShowResetModal(true)}
                  className="w-full py-3 rounded-xl border-2 border-red-200 text-red-500 text-xs font-bold uppercase tracking-wider hover:bg-red-50 transition-all">
                  Reset All Data
                </button>
              </div>
            </>
          )}
        </motion.div>
      </div>

      {showResetModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="premium-card max-w-md w-full p-8 shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 via-red-300 to-red-500" />
            <button 
              onClick={() => setShowResetModal(false)}
              className="absolute right-4 top-4 p-2 rounded-full hover:bg-muted/10 transition-colors"
            >
              <X className="w-5 h-5 text-muted" />
            </button>

            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-red-100">
                <Trash2 className="w-8 h-8 text-red-500" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">Security Verification</h3>
              <p className="text-sm text-muted">Please verify your identity to permanently reset your account data.</p>
            </div>

            <div className="space-y-6">
              <button 
                onClick={async () => {
                  const success = await biometric.authenticate();
                  if (success) handleReset(undefined, true);
                }}
                className="w-full py-4 rounded-xl border border-secondary bg-secondary/5 hover:bg-secondary/10 flex items-center justify-center gap-3 transition-all group"
              >
                <Fingerprint className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
                <span className="text-sm font-semibold">Verify with Biometrics</span>
              </button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-muted/20" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted">or use password</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                  <input 
                    type="password"
                    placeholder="Enter account password"
                    value={resetPass}
                    onChange={(e) => setResetPass(e.target.value)}
                    className="system-input pl-12"
                  />
                </div>

                {resetError && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-xs font-medium animate-in slide-in-from-top-1">
                    {resetError}
                  </div>
                )}

                <button 
                  onClick={() => handleReset(resetPass, false)}
                  disabled={!resetPass || resetting}
                  className="btn-primary w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:grayscale transition-all"
                >
                  {resetting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Confirm Reset"}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}


