"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Brain, Lock, Mail, Loader2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useAuthStore } from "@/store/authStore";
import { useBiometricAuth } from "@/hooks/useBiometricAuth";
import { Fingerprint } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const biometric = useBiometricAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleBiometricLogin = async () => {
    setLoading(true);
    setError("");
    try {
      const success = await biometric.authenticate();
      if (success) {
        router.push("/dashboard");
      } else {
        setError("Biometric authentication failed. Please use your password.");
      }
    } catch {
      setError("Something went wrong with biometric login.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const success = await login(email, password);
      if (success) { router.push("/dashboard"); }
      else { setError("Invalid email or password. Please try again."); }
    } catch { setError("Something went wrong. Please try again."); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8 relative overflow-hidden">

      {/* Blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-72 h-72 md:w-96 md:h-96 rounded-full" style={{background:"#4A8B8B",opacity:0.06,filter:"blur(80px)"}}/>
        <div className="absolute bottom-0 left-0 w-72 h-72 md:w-96 md:h-96 rounded-full" style={{background:"#4A8B8B",opacity:0.06,filter:"blur(80px)"}}/>
        <div className="absolute top-1/2 left-1/4 w-48 h-48 rounded-full" style={{background:"#6BA8A8",opacity:0.05,filter:"blur(60px)"}}/>
      </div>

      <div className="w-full max-w-md relative z-10">
        <motion.div className="flex flex-col items-center mb-8 md:mb-10"
          initial={{opacity:0,y:-20}} animate={{opacity:1,y:0}}>
          <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl flex items-center justify-center shadow-lg mb-4"
            style={{background:"linear-gradient(135deg,#4A8B8B,#2D6A6A)"}}>
            <Brain className="w-6 h-6 md:w-7 md:h-7 text-white"/>
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-foreground">NeuroGuardian</h1>
          <p className="text-sm text-muted mt-1">Your personal wellness companion</p>
        </motion.div>

        <motion.div className="premium-card p-6 md:p-8 shadow-xl"
          initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.1}}>
          <h2 className="text-lg md:text-xl font-bold text-foreground mb-1">Welcome back</h2>
          <p className="text-sm text-muted mb-6">Sign in to continue your wellness journey</p>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-100 mb-5">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0"/>
              <p className="text-xs text-red-600">{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="label-xs mb-2 block">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted"/>
                <input type="email" value={email} onChange={e=>setEmail(e.target.value)}
                  placeholder="you@example.com" required className="system-input pl-11"/>
              </div>
            </div>
            <div>
              <label className="label-xs mb-2 block">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted"/>
                <input type="password" value={password} onChange={e=>setPassword(e.target.value)}
                  placeholder="••••••••" required className="system-input pl-11"/>
              </div>
            </div>
            <button type="submit" disabled={loading||!email||!password}
              className="btn-primary w-full py-3 md:py-4 rounded-xl flex items-center justify-center gap-2 mt-2 disabled:opacity-50">
              {loading ? <><Loader2 className="w-4 h-4 animate-spin"/> Signing in...</> : "Sign In"}
            </button>
          </form>

          {biometric.isEnrolled && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4"
            >
              <div className="relative flex items-center gap-4 my-6">
                <div className="h-px flex-1 bg-border" />
                <span className="text-[10px] font-bold text-muted uppercase tracking-widest">or</span>
                <div className="h-px flex-1 bg-border" />
              </div>
              
              <button 
                onClick={handleBiometricLogin}
                disabled={loading}
                className="w-full py-3 md:py-4 rounded-xl border border-primary/30 bg-primary/5 flex items-center justify-center gap-3 text-sm font-bold text-primary hover:bg-primary/10 transition-all disabled:opacity-50 group"
              >
                <Fingerprint className="w-5 h-5 transition-transform group-hover:scale-110" />
                Sign in with Biometrics
              </button>
            </motion.div>
          )}

          <p className="text-center text-xs text-muted mt-6">
            New to NeuroGuardian?{" "}
            <Link href="/register" className="text-primary font-semibold hover:underline">Create account</Link>
          </p>
        </motion.div>
        <p className="text-center label-xs mt-6">NeuroGuardian · Your Privacy First AI</p>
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
        .brain-walk { animation: brainWalk 16s linear infinite; }
        .flip-body { animation: flipBody 16s linear infinite; transform-origin: 35px center; }
        .leg-l  { animation: legSwingL 0.45s ease-in-out infinite; transform-origin: 32px 52px; }
        .leg-r  { animation: legSwingR 0.45s ease-in-out infinite; transform-origin: 38px 52px; }
        .b-bob  { animation: bodyBob 0.45s ease-in-out infinite; }
        .e-blink{ animation: eyeBlink 4s ease-in-out infinite; transform-origin: center; }
        .a-glow { animation: antGlow 1.2s ease-in-out infinite; }
        .c1     { animation: circPulse 1.5s ease-in-out infinite; }
        .c2     { animation: circPulse 1.5s ease-in-out infinite 0.5s; }
        .c3     { animation: circPulse 1.5s ease-in-out infinite 1s; }
        .bub    { display: none; }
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
