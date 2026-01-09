import React from 'react';
import { cn } from '../../utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  className, 
  variant = 'primary', 
  size = 'md', 
  fullWidth = false,
  children, 
  ...props 
}) => {
  const baseStyles = "inline-flex items-center justify-center rounded-[50px] font-semibold tracking-wide transition-all duration-300 focus:outline-none focus-glow disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98] uppercase";
  
  const variants = {
    primary: "bg-gradient-to-r from-accent-dark to-accent text-white hover:shadow-[0_6px_30px_rgba(93,200,239,0.5)] shadow-[0_4px_20px_rgba(93,200,239,0.3)] border border-transparent hover:-translate-y-0.5",
    secondary: "bg-white/5 text-white hover:bg-white/10 backdrop-blur-xl border border-white/10 hover:border-accent/30 hover:shadow-[0_0_25px_rgba(93,200,239,0.15)]",
    danger: "bg-red-500/15 text-red-300 hover:bg-red-500/25 border border-red-500/40 shadow-[0_0_15px_rgba(239,68,68,0.15)] hover:shadow-[0_0_25px_rgba(239,68,68,0.3)]",
    ghost: "bg-transparent hover:bg-white/5 text-muted-light hover:text-white border border-transparent hover:border-white/10",
    outline: "border-2 border-accent/60 hover:border-accent hover:bg-gradient-to-r hover:from-accent-dark hover:to-accent text-accent hover:text-white backdrop-blur-sm hover:-translate-y-0.5"
  };

  const sizes = {
    sm: "h-9 px-4 text-[10px] gap-1.5",
    md: "h-11 px-5 text-[11px] gap-2",
    lg: "h-14 px-8 text-xs gap-2.5",
  };

  return (
    <button
      className={cn(
        baseStyles,
        variants[variant],
        sizes[size],
        fullWidth ? "w-full" : "",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};
