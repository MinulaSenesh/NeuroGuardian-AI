"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Activity, Lock, Mail, Loader2, AlertCircle, User } from "lucide-react";
import { motion } from "framer-motion";
import { useAuthStore } from "@/store/authStore";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    try {
      const success = await register(email, password);
      if (success) {
        router.push("/onboarding");
      } else {
        setError("Registration failed. Email may already be in use.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)] px-4 py-8">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 blur-[120px] rounded-full"/>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/5 blur-[120px] rounded-full"/>
      </div>

      <div className="w-full max-w-md relative z-10">

        {/* Logo */}
        <motion.div className="flex flex-col items-center mb-10"
          initial={{opacity:0,y:-20}} animate={{opacity:1,y:0}}>
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg mb-4"
            style={{background:"linear-gradient(135deg,#4A8B8B,#2D6A6A)"}}>
            <Activity className="w-7 h-7 text-white"/>
          </div>
          <h1 className="text-2xl font-bold text-foreground">NeuroGuardian</h1>
          <p className="text-sm text-muted mt-1">Start your wellness journey today</p>
        </motion.div>

        {/* Card */}
        <motion.div className="premium-card p-8 shadow-xl"
          initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.1}}>

          <h2 className="text-xl font-bold text-foreground mb-1">Create account</h2>
          <p className="text-sm text-muted mb-6">Join thousands on their wellness journey</p>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-100 mb-5">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0"/>
              <p className="text-xs text-red-600">{error}</p>
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="label-xs mb-2 block">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted"/>
                <input
                  type="email"
                  value={email}
                  onChange={e=>setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="system-input pl-11"/>
              </div>
            </div>

            <div>
              <label className="label-xs mb-2 block">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted"/>
                <input
                  type="password"
                  value={password}
                  onChange={e=>setPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                  required
                  className="system-input pl-11"/>
              </div>
            </div>

            <div>
              <label className="label-xs mb-2 block">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted"/>
                <input
                  type="password"
                  value={confirm}
                  onChange={e=>setConfirm(e.target.value)}
                  placeholder="Re-enter password"
                  required
                  className="system-input pl-11"/>
              </div>
            </div>

            <button type="submit" disabled={loading||!email||!password||!confirm}
              className="btn-primary w-full py-4 rounded-xl flex items-center justify-center gap-2 mt-2">
              {loading
                ? <><Loader2 className="w-4 h-4 animate-spin"/> Creating account...</>
                : "Create Account"}
            </button>
          </form>

          <p className="text-center text-xs text-muted mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-primary font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </motion.div>

        <p className="text-center label-xs mt-6">NeuroGuardian · Your Privacy First AI </p>
      </div>
    </div>
  );
}


