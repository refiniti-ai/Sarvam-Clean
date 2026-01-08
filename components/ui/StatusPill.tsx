import React from 'react';
import { JobStatus } from '../../types';
import { cn } from '../../utils';

// Extending type to allow string for derived status like "INCOMPLETE"
export const StatusPill: React.FC<{ status: JobStatus | string, className?: string }> = ({ status, className }) => {
  const styles: Record<string, string> = {
    [JobStatus.REQUESTED]: "bg-pink-500/10 text-pink-300 border border-pink-500/30 shadow-[0_0_10px_rgba(236,72,153,0.1)]",
    [JobStatus.SCHEDULED]: "bg-neutral-600/20 text-neutral-300 border border-neutral-600/30",
    [JobStatus.ACTIVE]: "bg-accent/10 text-accent border border-accent/30 shadow-[0_0_10px_rgba(163,230,53,0.2)]",
    [JobStatus.COMPLETED]: "bg-blue-500/10 text-blue-300 border border-blue-500/30",
    [JobStatus.INSPECTED]: "bg-purple-500/10 text-purple-300 border border-purple-500/30",
    [JobStatus.REPORT_PENDING]: "bg-yellow-500/10 text-yellow-300 border border-yellow-500/30 animate-pulse",
    [JobStatus.REPORT_SENT]: "bg-green-600/10 text-green-300 border border-green-600/30",
    [JobStatus.PAYMENT_PENDING]: "bg-orange-500/10 text-orange-300 border border-orange-500/30",
    [JobStatus.CANCELLED]: "bg-red-500/10 text-red-400 border border-red-500/30",
    "INCOMPLETE": "bg-red-900/20 text-red-500 border border-red-500/50 font-bold",
  };

  const statusKey = status as string;

  return (
    <span className={cn("px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm", styles[statusKey] || "bg-white/10 text-white", className)}>
      {statusKey.replace('_', ' ')}
    </span>
  );
};