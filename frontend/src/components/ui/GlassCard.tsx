import React from 'react';
import { cn } from '@/lib/utils';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const GlassCard = ({ children, className, onClick }: GlassCardProps) => {
  return (
    <div 
      onClick={onClick}
      className={cn(
        "premium-card p-[var(--spacing-safe)] bg-white shadow-sm overflow-hidden relative group/card",
        onClick && "cursor-pointer active:scale-[0.99] hover:shadow-md hover:border-primary/20",
        className
      )}
    >
      {/* Subtle top shimmer/border light */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/10 to-transparent pointer-events-none" />
      {children}
    </div>
  );
};