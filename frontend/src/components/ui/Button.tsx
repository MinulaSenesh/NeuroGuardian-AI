import React from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'sage';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = ({ 
  children, 
  className, 
  variant = 'primary', 
  size = 'md', 
  ...props 
}: ButtonProps) => {
  
  const variants = {
    primary: 'bg-primary text-white hover:bg-primary-dark shadow-sm border border-primary/20',
    secondary: 'bg-white text-foreground border border-border hover:bg-background shadow-sm',
    sage: 'bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20',
    outline: 'bg-transparent border border-border text-foreground hover:bg-background',
    ghost: 'bg-transparent text-muted hover:text-foreground hover:bg-background'
  };

  const sizes = {
    sm: 'h-9 px-3 text-xs font-bold rounded-lg',
    md: 'h-11 px-5 text-sm font-bold rounded-xl',
    lg: 'h-14 px-8 text-base font-bold rounded-2xl'
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};