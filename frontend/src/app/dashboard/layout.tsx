"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { OfflineIndicator } from "@/components/OfflineIndicator";
import { BreathworkModal } from "@/components/wellness/BreathworkModal";
import { useNotifications } from "@/hooks/useNotifications";
import { useOfflineSync } from "@/hooks/useOfflineSync";
import { initializeFirebase } from "@/lib/firebase";
import { NotificationContext } from "@/context/NotificationContext";
import { NotificationToastContainer } from "@/components/notifications/NotificationToast";
import {
  LayoutDashboard, Activity, Brain, BookOpen, MessageCircle,
  ClipboardList, Settings, Plus, Menu, X, LogOut,
  Flame, WifiOff, RefreshCw, CloudOff, Check, Bell
} from "lucide-react";

const navItems = [
  { label: "OVERVIEW", href: "/dashboard", icon: LayoutDashboard },
  { label: "WELLNESS", href: "/dashboard/wellness", icon: Activity },
  { label: "JOURNAL", href: "/dashboard/journal", icon: BookOpen },
  { label: "AI GUIDE", href: "/dashboard/chat", icon: MessageCircle },
  { label: "REPORTS", href: "/dashboard/log", icon: ClipboardList },
  { label: "HABITS", href: "/dashboard/habits", icon: Flame },
  { label: "SETTINGS", href: "/dashboard/settings", icon: Settings },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { token, user, logout } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showBreathing, setShowBreathing] = useState<"gentle" | "quick" | "relax" | null>(null);
  const [showPushPrompt, setShowPushPrompt] = useState(false);
  const { toasts, dismissToast, sendTestNotification, addToast } = useNotifications();
  const { isOnline, pendingCount, isSyncing, lastSyncResult, syncNow } = useOfflineSync();
  const [profile, setProfile] = useState<{ name: string; email: string } | null>(null);

  const fetchProfile = async () => {
    if (!token) return;
    const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";
    try {
      const r = await fetch(`${API_URL}/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (r.ok) {
        const d = await r.json();
        setProfile({
          name: d.name ?? d.fullName ?? d.username ?? "",
          email: d.email ?? ""
        });
      }
    } catch (e) { }
  };

  useEffect(() => {
    fetchProfile();

    if (typeof window !== "undefined") {
      window.addEventListener("neuro-sync", fetchProfile);
      return () => window.removeEventListener("neuro-sync", fetchProfile);
    }
  }, [token]);

  useEffect(() => {
    if (!token) return;

    // Initialize Firebase Push
    if (typeof window !== "undefined" && "Notification" in window && Notification.permission !== "granted") {
      setShowPushPrompt(true);
    } else {
      initializeFirebase();
    }
  }, [token]);

  const handleEnablePush = async () => {
    await initializeFirebase();
    setShowPushPrompt(false);
  };

  const displayName = profile?.name || user?.name || user?.email?.split("@")[0] || "User";
  const displayEmail = profile?.email || user?.email || "";
  const initial = displayName.charAt(0).toUpperCase();

  const handleSignOut = () => { logout(); router.push("/login"); };

  return (
    <NotificationContext.Provider value={{ toasts, dismissToast, sendTestNotification, addToast }}>
      <div className="flex h-screen bg-background text-foreground overflow-hidden">
        <OfflineIndicator />

        {/* Mobile overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-20 md:hidden bg-black/30"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* ===== SIDEBAR ===== */}
        <aside className={`
        fixed top-0 left-0 h-full z-30 flex flex-col
        bg-card border-r border-border w-56
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        md:relative md:translate-x-0
      `}>

          {/* Logo */}
          <div className="flex items-center justify-between px-5 pb-4" style={{ paddingTop: 'max(env(safe-area-inset-top), 1.5rem)' }}>
            <Link href="/dashboard" className="flex items-center gap-3 group cursor-pointer" onClick={() => setSidebarOpen(false)}>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center btn-primary transition-transform group-hover:scale-105">
                <Brain className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-sm font-bold text-foreground transition-colors group-hover:text-primary">NeuroGuardian</div>
                <div className="label-xs">YOUR PERSONAL SPACE</div>
              </div>
            </Link>
            <button className="md:hidden text-muted" onClick={() => setSidebarOpen(false)}>
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Support */}
          <div className="px-4 pb-4">
            <button className="sidebar-item w-full border-border bg-accent hover:bg-accent" onClick={() => { setSidebarOpen(false); setShowBreathing("quick"); }}>
              <Plus className="w-3.5 h-3.5 flex-shrink-0" />
              QUICK SUPPORT
            </button>
          </div>

          {/* Nav */}
          <nav className="flex-1 px-3 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`sidebar-item ${active ? "active" : ""}`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {item.label}
                  {active && (
                    <span className="ml-auto">›</span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Wellness Pulse */}
          <div className="px-4 py-3">
            <div className="rounded-xl px-4 py-3 bg-accent border border-border flex items-center gap-3 overflow-hidden relative">
              <div className="relative w-8 h-8 shrink-0">
                {isOnline ? (
                  <>
                    <span className="absolute inset-0 rounded-full bg-primary/20 animate-ping" style={{ animationDuration: "3s" }} />
                    <span className="absolute inset-1 rounded-full bg-primary/30 animate-pulse" style={{ animationDuration: "2s" }} />
                    <span className="absolute inset-2 rounded-full bg-primary" />
                  </>
                ) : (
                  <>
                    <span className="absolute inset-0 rounded-full bg-amber-500/20 animate-pulse" style={{ animationDuration: "2s" }} />
                    <span className="absolute inset-2 rounded-full bg-amber-500" />
                  </>
                )}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-foreground truncate">
                  {isOnline ? "System Active" : "Offline Mode"}
                </div>
                <div className="text-[10px] text-muted truncate">
                  {isOnline
                    ? "Monitoring your wellness"
                    : `${pendingCount} change${pendingCount !== 1 ? "s" : ""} queued`}
                </div>
              </div>
            </div>
          </div>

          {/* User */}
          <div className="px-4 py-4 border-t border-border flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 btn-primary">
                {initial}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-foreground truncate">{displayName}</div>
                <div className="label-xs truncate normal-case tracking-normal">{displayEmail}</div>
              </div>
            </div>
            <button onClick={handleSignOut} className="flex-shrink-0 text-muted hover:text-foreground transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </aside>

        {/* ===== MAIN ===== */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

          {/* ===== OFFLINE BANNER ===== */}
          <AnimatePresence>
            {!isOnline && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="bg-amber-500/10 border-b border-amber-500/20 overflow-hidden flex-shrink-0"
              >
                <div className="flex items-center justify-between px-4 py-2.5 md:px-6">
                  <div className="flex items-center gap-2.5">
                    <WifiOff className="w-4 h-4 text-amber-600 shrink-0" />
                    <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                      Offline Mode · Syncing later
                    </span>
                    {pendingCount > 0 && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300">
                        {pendingCount} pending
                      </span>
                    )}
                  </div>
                  <CloudOff className="w-3.5 h-3.5 text-amber-500/50" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ===== PUSH NOTIFICATION PROMPT ===== */}
          <AnimatePresence>
            {showPushPrompt && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="bg-primary/10 border-b border-primary/20 overflow-hidden flex-shrink-0"
              >
                <div className="flex items-center justify-between px-4 py-3 md:px-6">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                      <Bell className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-foreground">Stay Informed</p>
                      <p className="text-[10px] text-muted">Enable push notifications for real-time burnout alerts and reminders.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowPushPrompt(false)}
                      className="px-3 py-1.5 rounded-lg text-[10px] font-bold text-muted hover:text-foreground transition-colors"
                    >
                      LATER
                    </button>
                    <button
                      onClick={handleEnablePush}
                      className="px-4 py-1.5 rounded-lg bg-primary text-white text-[10px] font-bold shadow-sm hover:opacity-90 transition-opacity"
                    >
                      ENABLE
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ===== SYNC RESULT TOAST ===== */}
          <AnimatePresence>
            {lastSyncResult && lastSyncResult.success > 0 && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="bg-emerald-500/10 border-b border-emerald-500/20 overflow-hidden flex-shrink-0"
              >
                <div className="flex items-center gap-2.5 px-4 py-2.5 md:px-6">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    {lastSyncResult.success} offline change{lastSyncResult.success !== 1 ? "s" : ""} synced successfully!
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ===== SYNCING INDICATOR ===== */}
          <AnimatePresence>
            {isSyncing && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="bg-primary/5 border-b border-primary/10 overflow-hidden flex-shrink-0"
              >
                <div className="flex items-center gap-2.5 px-4 py-2.5 md:px-6">
                  <RefreshCw className="w-4 h-4 text-primary shrink-0 animate-spin" />
                  <span className="text-xs font-semibold text-primary">
                    Syncing your offline changes...
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Mobile topbar */}
          <header className="md:hidden flex items-center justify-between px-4 pb-3 bg-card border-b border-border flex-shrink-0" style={{ paddingTop: 'max(env(safe-area-inset-top), 0.75rem)' }}>
            <button onClick={() => setSidebarOpen(true)}>
              <Menu className="w-5 h-5 text-foreground" />
            </button>
            <div className="flex items-center gap-2">
              {!isOnline && <WifiOff className="w-3.5 h-3.5 text-amber-500" />}
              <div className="w-6 h-6 rounded-lg flex items-center justify-center btn-primary">
                <Brain className="w-3 h-3 text-white" />
              </div>
              <span className="text-sm font-bold text-foreground">NeuroGuardian</span>
            </div>
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold btn-primary">
              {initial}
            </div>
          </header>

          <main className="flex-1 overflow-y-auto">
            {children}
          </main>
        </div>
        <AnimatePresence>
          {showBreathing && <BreathworkModal mode={showBreathing} onClose={() => setShowBreathing(null)} />}
        </AnimatePresence>
        <NotificationToastContainer toasts={toasts} onDismiss={dismissToast} />
      </div>
    </NotificationContext.Provider>
  );
}
