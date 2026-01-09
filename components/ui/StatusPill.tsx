import React from 'react';
import { JobStatus } from '../../types';
import { cn } from '../../utils';

// Extending type to allow string for derived status like "INCOMPLETE"
export const StatusPill: React.FC<{ status: JobStatus | string, className?: string }> = ({ status, className }) => {
  const styles: Record<string, string> = {
    [JobStatus.REQUESTED]: "bg-pink-500/15 text-pink-300 border border-pink-500/40 shadow-[0_0_15px_rgba(236,72,153,0.15)]",
    [JobStatus.SCHEDULED]: "bg-accent/15 text-accent border border-accent/40 shadow-[0_0_15px_rgba(93,200,239,0.15)]",
    [JobStatus.ACTIVE]: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.2)]",
    [JobStatus.COMPLETED]: "bg-blue-500/15 text-blue-300 border border-blue-500/40 shadow-[0_0_15px_rgba(59,130,246,0.15)]",
    [JobStatus.INSPECTED]: "bg-violet-500/15 text-violet-300 border border-violet-500/40 shadow-[0_0_15px_rgba(139,92,246,0.15)]",
    [JobStatus.REPORT_PENDING]: "bg-amber-500/15 text-amber-300 border border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.15)] animate-pulse",
    [JobStatus.REPORT_SENT]: "bg-teal-500/15 text-teal-300 border border-teal-500/40 shadow-[0_0_15px_rgba(20,184,166,0.15)]",
    [JobStatus.PAYMENT_PENDING]: "bg-orange-500/15 text-orange-300 border border-orange-500/40 shadow-[0_0_15px_rgba(249,115,22,0.15)]",
    [JobStatus.CANCELLED]: "bg-red-500/15 text-red-400 border border-red-500/40 shadow-[0_0_10px_rgba(239,68,68,0.1)]",
    "INCOMPLETE": "bg-red-900/25 text-red-400 border border-red-500/60 shadow-[0_0_20px_rgba(239,68,68,0.2)] font-black",
  };

  const statusKey = status as string;

  return (
    <span className={cn(
      "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.1em] backdrop-blur-sm transition-all duration-300",
      styles[statusKey] || "bg-white/10 text-white border border-white/20",
      className
    )}>
      {statusKey.replace('_', ' ')}
    </span>
  );
};
