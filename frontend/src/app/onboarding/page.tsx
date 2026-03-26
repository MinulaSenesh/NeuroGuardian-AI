"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { fetchWithAuth } from "@/lib/api";
import { cn } from "@/lib/utils";
import { BrainCircuit, Moon, Heart, ArrowRight, Check, Loader2, Shield, Brain } from "lucide-react";

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    ageRange: "18-24",
    occupation: "Student",
    sleepTargetHours: 8,
    stressTriggers: "",
    preferredSupportStyle: "Balanced",
    pushNotificationsEnabled: true,
  });

  const handleSubmit = async () => {
    setSaving(true);
    try {
      await fetchWithAuth("/profile", {
        method: "PUT",
        body: JSON.stringify({ ...formData, privacyConsented: true })
      });
      await fetchWithAuth("/wellness/mood", {
        method: "POST",
        body: JSON.stringify({ score: 3, energy: 3, note: "Starting my wellness journey!" })
      });
      router.push("/dashboard");
    } catch (e) {
      router.push("/dashboard");
    } finally {
      setSaving(false);
    }
  };

  const steps = [
    { icon: Heart,  label: "About You" },
    { icon: Moon,   label: "Your Goals" },
    { icon: Brain,  label: "Preferences" },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-6 md:py-8 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 blur-[120px] rounded-full"/>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/5 blur-[120px] rounded-full"/>
      </div>

      <div className="w-full max-w-lg relative z-10">

        {/* Logo */}
        <motion.div className="flex items-center justify-center gap-3 mb-10"
          initial={{opacity:0,y:-16}} animate={{opacity:1,y:0}}>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md"
            style={{background:"linear-gradient(135deg,#4A8B8B,#2D6A6A)"}}>
            <BrainCircuit className="w-5 h-5 text-white"/>
          </div>
          <span className="text-lg font-bold text-foreground">NeuroGuardian</span>
        </motion.div>

        {/* Step indicators */}
        <motion.div className="flex items-center justify-center gap-2 mb-8"
          initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.1}}>
          {steps.map((s, i) => (
            <React.Fragment key={i}>
              <div className="flex flex-col items-center gap-1.5">
                <div className={cn(
                  "w-9 h-9 rounded-full flex items-center justify-center transition-all",
                  step > i+1 ? "bg-primary text-white" :
                  step === i+1 ? "bg-primary text-white shadow-lg" :
                  "bg-border text-muted"
                )}>
                  {step > i+1
                    ? <Check className="w-4 h-4"/>
                    : <s.icon className="w-4 h-4"/>}
                </div>
                <span className={cn("text-xs font-semibold",
                  step >= i+1 ? "text-primary" : "text-muted")}>
                  {s.label}
                </span>
              </div>
              {i < steps.length-1 && (
                <div className={cn("flex-1 h-px mb-5 transition-all max-w-16",
                  step > i+1 ? "bg-primary" : "bg-border")}/>
              )}
            </React.Fragment>
          ))}
        </motion.div>

        {/* Card */}
        <motion.div className="premium-card p-5 md:p-8 shadow-xl"
          initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.15}}>
          <AnimatePresence mode="wait">

            {/* Step 1 */}
            {step === 1 && (
              <motion.div key="s1"
                initial={{opacity:0,x:20}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-20}}
                className="space-y-5">
                <div className="text-center mb-6">
                  <h2 className="text-xl md:text-2xl font-bold text-foreground mb-2">First, tell us about you</h2>
                  <p className="text-sm text-muted">We use this to personalize your experience.</p>
                </div>

                <div>
                  <label className="label-xs mb-2 block">Your Name</label>
                  <input value={formData.name}
                    onChange={e=>setFormData({...formData, name:e.target.value})}
                    placeholder="What should we call you?"
                    className="system-input"/>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label-xs mb-2 block">Occupation</label>
                    <select value={formData.occupation}
                      onChange={e=>setFormData({...formData, occupation:e.target.value})}
                      className="system-input">
                      {["Student","Employee","Freelancer","Researcher","Other"].map(o=>(
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label-xs mb-2 block">Age Range</label>
                    <select value={formData.ageRange}
                      onChange={e=>setFormData({...formData, ageRange:e.target.value})}
                      className="system-input">
                      {["18-24","25-34","35-44","45+"].map(a=>(
                        <option key={a}>{a}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <button onClick={()=>setStep(2)} disabled={!formData.name.trim()}
                  className={cn("btn-primary w-full py-4 rounded-xl flex items-center justify-center gap-2 mt-2",
                    !formData.name.trim()&&"opacity-50 cursor-not-allowed")}>
                  Next <ArrowRight className="w-4 h-4"/>
                </button>
              </motion.div>
            )}

            {/* Step 2 */}
            {step === 2 && (
              <motion.div key="s2"
                initial={{opacity:0,x:20}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-20}}
                className="space-y-5">
                <div className="text-center mb-6">
                  <h2 className="text-xl md:text-2xl font-bold text-foreground mb-2">Setting your targets</h2>
                  <p className="text-sm text-muted">Help us understand what affects you.</p>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <label className="label-xs">Daily Sleep Target</label>
                    <span className="text-sm font-bold text-primary">{formData.sleepTargetHours}h</span>
                  </div>
                  <input type="range" min="4" max="12" value={formData.sleepTargetHours}
                    onChange={e=>setFormData({...formData, sleepTargetHours:parseInt(e.target.value)})}
                    className="w-full"/>
                  <div className="flex justify-between mt-1">
                    <span className="label-xs">4h</span>
                    <span className="label-xs">12h</span>
                  </div>
                </div>

                <div>
                  <label className="label-xs mb-2 block">Known Stress Triggers</label>
                  <textarea value={formData.stressTriggers}
                    onChange={e=>setFormData({...formData, stressTriggers:e.target.value})}
                    placeholder="e.g. Deadlines, public speaking, isolation..."
                    rows={3}
                    className="w-full border border-border rounded-xl p-4 text-sm outline-none focus:border-primary/40 resize-none text-foreground placeholder:text-muted-dim"/>
                </div>

                <div className="flex gap-3">
                  <button onClick={()=>setStep(1)}
                    className="flex-1 py-4 rounded-xl border border-border text-sm font-semibold text-muted hover:bg-accent transition-all">
                    Back
                  </button>
                  <button onClick={()=>setStep(3)}
                    className="btn-primary flex-[2] py-4 rounded-xl flex items-center justify-center gap-2">
                    Next <ArrowRight className="w-4 h-4"/>
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 3 */}
            {step === 3 && (
              <motion.div key="s3"
                initial={{opacity:0,x:20}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-20}}
                className="space-y-5">
                <div className="text-center mb-6">
                  <h2 className="text-xl md:text-2xl font-bold text-foreground mb-2">Almost there!</h2>
                  <p className="text-sm text-muted">How would you like your AI to support you?</p>
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl bg-background border border-border">
                  <div>
                    <p className="text-sm font-semibold text-foreground">Daily Reminders</p>
                    <p className="label-xs mt-0.5">Get gentle check-in nudges</p>
                  </div>
                  <button
                    onClick={()=>setFormData({...formData, pushNotificationsEnabled:!formData.pushNotificationsEnabled})}
                    className={cn("w-12 h-6 rounded-full transition-all relative",
                      formData.pushNotificationsEnabled?"bg-primary":"bg-border")}>
                    <span className={cn("absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all",
                      formData.pushNotificationsEnabled?"left-7":"left-1")}/>
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-accent/50 border border-primary/15 flex items-start gap-3">
                  <Shield className="w-4 h-4 text-primary mt-0.5 shrink-0"/>
                  <p className="text-xs text-muted leading-relaxed">
                    Your data is encrypted and stored privately on your device. We never sell your data.
                  </p>
                </div>

                <div className="flex gap-3">
                  <button onClick={()=>setStep(2)}
                    className="flex-1 py-4 rounded-xl border border-border text-sm font-semibold text-muted hover:bg-accent transition-all">
                    Back
                  </button>
                  <button onClick={handleSubmit} disabled={saving}
                    className={cn("btn-primary flex-[2] py-4 rounded-xl flex items-center justify-center gap-2",
                      saving&&"opacity-70 cursor-not-allowed")}>
                    {saving
                      ? <><Loader2 className="w-4 h-4 animate-spin"/> Setting up...</>
                      : "Start My Journey"}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <p className="text-center label-xs mt-6 text-muted">NeuroGuardian · Your Privacy First AI</p>
      </div>
      {/* Blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-72 h-72 rounded-full" style={{background:"#4A8B8B",opacity:0.06,filter:"blur(80px)"}}/>
        <div className="absolute bottom-0 left-0 w-72 h-72 rounded-full" style={{background:"#4A8B8B",opacity:0.06,filter:"blur(80px)"}}/>
      </div>

      {/* Walking Brain */}
      <style>{`
        @keyframes brainWalk { 0%{transform:translateX(-80px)} 49%{transform:translateX(calc(100vw + 80px))} 50%{transform:translateX(calc(100vw + 80px))} 99%{transform:translateX(-80px)} 100%{transform:translateX(-80px)} }
        @keyframes flipBody { 0%,49%{transform:scaleX(1)} 50%,99%{transform:scaleX(-1)} 100%{transform:scaleX(1)} }
        @keyframes legSwingL { 0%,100%{transform:rotate(-20deg)} 50%{transform:rotate(20deg)} }
        @keyframes legSwingR { 0%,100%{transform:rotate(20deg)} 50%{transform:rotate(-20deg)} }
        @keyframes bodyBob   { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-3px)} }
        @keyframes eyeBlink  { 0%,90%,100%{transform:scaleY(1)} 95%{transform:scaleY(0.1)} }
        @keyframes antGlow   { 0%,100%{opacity:0.9} 50%{opacity:0.3} }
        @keyframes circPulse { 0%,100%{opacity:1} 50%{opacity:0.2} }
        .brain-walk{animation:brainWalk 16s linear infinite} .flip-body{animation:flipBody 16s linear infinite;transform-origin:35px center} .leg-l{animation:legSwingL 0.45s ease-in-out infinite;transform-origin:32px 52px} .leg-r{animation:legSwingR 0.45s ease-in-out infinite;transform-origin:38px 52px} .b-bob{animation:bodyBob 0.45s ease-in-out infinite} .e-blink{animation:eyeBlink 4s ease-in-out infinite;transform-origin:center} .a-glow{animation:antGlow 1.2s ease-in-out infinite} .c1{animation:circPulse 1.5s ease-in-out infinite} .c2{animation:circPulse 1.5s ease-in-out infinite 0.5s} .c3{animation:circPulse 1.5s ease-in-out infinite 1s} .bub{display:none}
      `}</style>
      <div style={{position:"fixed",bottom:"16px",left:0,width:"100vw",height:"130px",pointerEvents:"none",zIndex:0,overflow:"hidden"}}>
        <div className="brain-walk" style={{position:"absolute",bottom:0}}>
          <svg width="70" height="110" viewBox="0 -40 70 110" fill="none">

            <g className="flip-body">
              <g className="b-bob">
                <ellipse cx="35" cy="26" rx="19" ry="17" fill="#EBF4F4" stroke="#4A8B8B" strokeWidth="1.4"/>
                <path d="M22 21 Q28 17 35 21 Q42 25 48 21" stroke="#4A8B8B" strokeWidth="1.1" fill="none" strokeLinecap="round"/>
                <path d="M20 29 Q27 25 35 29 Q43 33 50 29" stroke="#4A8B8B" strokeWidth="1.1" fill="none" strokeLinecap="round"/>
                <path d="M22 35 Q29 31 35 35 Q41 39 47 35" stroke="#6BA8A8" strokeWidth="0.9" fill="none" strokeLinecap="round"/>
                <path d="M35 11 Q36 26 35 42" stroke="#4A8B8B" strokeWidth="0.9" fill="none" strokeDasharray="2 2"/>
                <g className="c1"><path d="M25 19 L25 15 L29 15" stroke="#4A8B8B" strokeWidth="0.9" fill="none" strokeLinecap="round"/><circle cx="29" cy="15" r="2" fill="#4A8B8B"/></g>
                <g className="c2"><path d="M45 19 L45 15 L41 15" stroke="#4A8B8B" strokeWidth="0.9" fill="none" strokeLinecap="round"/><circle cx="41" cy="15" r="2" fill="#4A8B8B"/></g>
                <g className="c3"><path d="M27 33 L23 33 L23 37" stroke="#6BA8A8" strokeWidth="0.9" fill="none" strokeLinecap="round"/><circle cx="23" cy="37" r="1.8" fill="#6BA8A8"/></g>
                <g className="e-blink"><ellipse cx="29" cy="26" rx="3" ry="3.2" fill="white" stroke="#4A8B8B" strokeWidth="0.9"/><circle cx="30" cy="27" r="1.4" fill="#2D6A6A"/><circle cx="30.7" cy="26.3" r="0.5" fill="white"/></g>
                <g className="e-blink" style={{animationDelay:"0.15s"}}><ellipse cx="41" cy="26" rx="3" ry="3.2" fill="white" stroke="#4A8B8B" strokeWidth="0.9"/><circle cx="42" cy="27" r="1.4" fill="#2D6A6A"/><circle cx="42.7" cy="26.3" r="0.5" fill="white"/></g>
                <path d="M31 32 Q35 35.5 39 32" stroke="#4A8B8B" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
                <line x1="35" y1="9" x2="35" y2="5" stroke="#4A8B8B" strokeWidth="1.1"/>
                <circle className="a-glow" cx="35" cy="4" r="2.5" fill="#4A8B8B"/>
                <rect x="30" y="42" width="10" height="9" rx="3" fill="#EBF4F4" stroke="#4A8B8B" strokeWidth="1.2"/>
              </g>
              <g className="leg-l"><line x1="32" y1="51" x2="27" y2="62" stroke="#4A8B8B" strokeWidth="2" strokeLinecap="round"/><ellipse cx="26.5" cy="63" rx="3.5" ry="2" fill="#4A8B8B"/></g>
              <g className="leg-r"><line x1="38" y1="51" x2="43" y2="62" stroke="#4A8B8B" strokeWidth="2" strokeLinecap="round"/><ellipse cx="43.5" cy="63" rx="3.5" ry="2" fill="#4A8B8B"/></g>
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}

