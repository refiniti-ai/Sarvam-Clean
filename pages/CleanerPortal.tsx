import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { JobStatus, Job } from '../types';
import { StatusPill } from '../components/ui/StatusPill';
import { Button } from '../components/ui/Button';
import { formatDate, formatTime } from '../utils';
import { DollarSign, Clock, LayoutDashboard, Calendar } from 'lucide-react';
import { JobExecution } from './JobExecution';

export const CleanerPortal: React.FC = () => {
  const { jobs, currentUser, t } = useApp();
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

  const todayStr = new Date().toISOString().split('T')[0];

  // Filter jobs for this cleaner
  const myJobs = jobs.filter(j => j.assignedCleanerId === currentUser.id);
  
  // Upcoming: STRICTLY Today's jobs that are active, scheduled, or pending report
  const upcomingJobs = myJobs.filter(j => 
      j.date === todayStr && 
      (j.status === JobStatus.SCHEDULED || j.status === JobStatus.ACTIVE || j.status === JobStatus.REPORT_PENDING)
  );

  // Stats
  const earnings7d = 450; 

  const getButtonLabel = (status: JobStatus) => {
      if (status === JobStatus.ACTIVE) return "Resume Job";
      if (status === JobStatus.REPORT_PENDING) return "Update Job";
      return "Start Job";
  };

  if (selectedJobId) {
    return <JobExecution jobId={selectedJobId} onBack={() => setSelectedJobId(null)} />;
  }

  return (
    <div className="space-y-6 sm:space-y-8 pb-32">
      <div className="space-y-6 sm:space-y-8">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="glass-panel border-white/10 p-4 sm:p-5 rounded-2xl shadow-xl">
                    <div className="text-muted text-[8px] sm:text-[10px] uppercase font-black tracking-[0.2em] mb-1.5 sm:mb-2">{t('today')}</div>
                    <div className="text-2xl sm:text-3xl font-black text-white neon-text">{upcomingJobs.length} <span className="text-[10px] sm:text-sm font-bold text-muted ml-0.5 sm:ml-1 tracking-normal uppercase">Jobs</span></div>
                </div>
                <div className="glass-panel border-white/10 p-4 sm:p-5 rounded-2xl shadow-xl">
                    <div className="text-muted text-[8px] sm:text-[10px] uppercase font-black tracking-[0.2em] mb-1.5 sm:mb-2">{t('revenue')} (7d)</div>
                    <div className="text-2xl sm:text-3xl font-black text-accent flex items-center neon-text">
                        <DollarSign size={16} className="mr-0.5 sm:mr-1 text-accent/60"/> {earnings7d}
                    </div>
                </div>
            </div>

            <div className="">
                <h3 className="text-[10px] sm:text-sm font-black mb-3 sm:mb-4 flex items-center uppercase tracking-[0.2em] text-accent">
                    <div className="w-1 h-3 sm:w-1.5 sm:h-4 bg-accent rounded-full mr-2 sm:mr-3 shadow-[0_0_10px_rgba(93,200,239,0.5)]"></div>
                    {t('upcomingTasks')}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                    {upcomingJobs.length === 0 && (
                        <div className="text-muted font-medium text-center col-span-full py-12 sm:py-16 bg-white/5 rounded-2xl border border-white/5 border-dashed italic text-sm sm:text-base">
                            No jobs for today. Enjoy your break!
                        </div>
                    )}
                    {upcomingJobs.map(job => (
                        <div key={job.id} className="glass-card border-white/5 p-5 sm:p-6 rounded-2xl shadow-2xl relative overflow-hidden flex flex-col justify-between group hover:-translate-y-1 transition-all duration-300">
                            <div className={`absolute top-0 left-0 w-1 sm:w-1.5 h-full ${job.status === JobStatus.REPORT_PENDING ? 'bg-yellow-500 shadow-[0_0_15px_rgba(245,158,11,0.3)]' : 'bg-gradient-to-b from-accent-dark to-accent shadow-[0_0_15px_rgba(93,200,239,0.3)]'}`}></div>
                            <div className="pl-1 sm:pl-2">
                                <div className="flex justify-between items-start mb-3 sm:mb-4">
                                    <div className="min-w-0 pr-3 sm:pr-4">
                                        <h4 className="font-black text-white text-lg sm:text-xl leading-tight mb-1 truncate">{job.propertyName}</h4>
                                        <div className="flex items-center text-[10px] sm:text-xs text-muted font-medium">
                                            <Calendar size={10} className="mr-1.5 sm:mr-2 opacity-60"/> {formatDate(job.date)}
                                        </div>
                                    </div>
                                    <StatusPill status={job.status} className="flex-shrink-0" />
                                </div>
                                <div className="flex items-center text-xs sm:text-sm font-bold text-accent mb-5 sm:mb-6 bg-accent/5 w-fit px-2.5 sm:py-1.5 py-1 rounded-xl border border-accent/10 shadow-inner">
                                    <Clock size={14} className="mr-1.5 sm:mr-2"/> {formatTime(job.startTimePlanned)} - {formatTime(job.dueTimePlanned)}
                                </div>
                            </div>
                            <Button fullWidth size="lg" className="h-12 sm:h-14 rounded-2xl text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] shadow-lg shadow-accent/20 group-hover:shadow-accent/30 transition-all" onClick={() => setSelectedJobId(job.id)}>
                                {getButtonLabel(job.status)}
                            </Button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    </div>
  );
};