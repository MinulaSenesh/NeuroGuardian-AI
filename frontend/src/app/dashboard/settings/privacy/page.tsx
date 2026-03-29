"use client";

import React, { useState } from 'react';
import { GlassCard } from '@/components/ui/GlassCard';
import { Shield, Eye, Bell, Lock, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function PrivacySettingsPage() {
  const router = useRouter();
  const [settings, setSettings] = useState({
    dataSharing: false,
    aiPersonalization: true,
    anonymousAnalytics: true,
    activityVisibility: 'private'
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-muted hover:text-white transition-all text-sm mb-4">
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </button>

      <div className="mb-8">
        <h2 className="text-3xl font-bold">Privacy & Security</h2>
        <p className="text-muted">Control your data and how it's used for AI insights.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <GlassCard className="p-8 space-y-6">
          <div className="flex items-center gap-3">
            <Lock className="w-6 h-6 text-secondary" />
            <h3 className="text-xl font-bold">Data Control</h3>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5">
              <div>
                <p className="font-medium">AI Personalization</p>
                <p className="text-xs text-muted">Use logs for better predictions</p>
              </div>
              <input type="checkbox" checked={settings.aiPersonalization} onChange={() => { }} className="w-5 h-5 accent-secondary" />
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5">
              <div>
                <p className="font-medium">Anonymous Analytics</p>
                <p className="text-xs text-muted">Help us improve the engine</p>
              </div>
              <input type="checkbox" checked={settings.anonymousAnalytics} onChange={() => { }} className="w-5 h-5 accent-secondary" />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-8 space-y-6">
          <div className="flex items-center gap-3">
            <Eye className="w-6 h-6 text-accent" />
            <h3 className="text-xl font-bold">Visibility</h3>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5">
              <p className="font-medium">Profile Visibility</p>
              <select className="bg-transparent text-accent outline-none font-bold">
                <option>Private</option>
                <option>Anonymous</option>
                <option>Organization Only</option>
              </select>
            </div>

            <div className="p-4 rounded-xl bg-accent/5 border border-accent/20">
              <p className="text-xs text-accent/80 leading-relaxed">
                Your journal entries are ALWAYS encrypted and never visible to anyone else, including admins.
              </p>
            </div>
          </div>
        </GlassCard>
      </div>

      <GlassCard className="p-8 flex items-center justify-between bg-gradient-to-r from-red-500/10 to-transparent border-red-500/20">
        <div>
          <h4 className="font-bold text-red-400">Export or Delete Data</h4>
          <p className="text-xs text-muted">Download all your records or permanently remove your account.</p>
        </div>
        <div className="flex gap-4">
          <button className="text-sm font-bold text-white hover:underline">Export</button>
          <button onClick={() => router.push("/dashboard/settings")} className="text-sm font-bold text-red-500 hover:underline">Delete All</button>
        </div>
      </GlassCard>
    </div>
  );
}
