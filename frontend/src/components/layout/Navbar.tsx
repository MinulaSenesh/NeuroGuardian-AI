"use client";

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Brain } from 'lucide-react';
import { cn } from '@/lib/utils';

export const Navbar = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex justify-center px-6 pb-6 pointer-events-none" style={{ paddingTop: 'max(env(safe-area-inset-top), 1.5rem)' }}>
      <div className="w-full max-w-6xl h-14 glass-effect rounded-2xl px-6 flex items-center justify-between pointer-events-auto shadow-sm">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center transition-transform group-hover:scale-105">
            <Brain className="w-4 h-4 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold tracking-tight text-foreground leading-none">NeuroGuardian</span>
            <span className="text-[10px] font-bold text-primary uppercase tracking-widest mt-1 opacity-80">Calm wellness system</span>
          </div>
        </Link>
        
        <div className="hidden md:flex items-center gap-8">
          <Link href="#features" className="text-xs font-bold text-muted hover:text-primary uppercase tracking-widest transition-colors">Features</Link>
          <Link href="#about" className="text-xs font-bold text-muted hover:text-primary uppercase tracking-widest transition-colors">About</Link>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/login">
            <Button variant="ghost" size="sm" className="hidden sm:inline-flex">Log in</Button>
          </Link>
          <Link href="/register">
            <Button variant="primary" size="sm">Get started</Button>
          </Link>
        </div>
      </div>
    </nav>
  );
};