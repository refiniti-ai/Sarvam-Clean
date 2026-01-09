import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { JobStatus, Job } from '../types';
import { StatusPill } from '../components/ui/StatusPill';
import { Button } from '../components/ui/Button';
import { formatDate, formatTime } from '../utils';
import { ClipboardCheck, Clock, CheckCircle, LayoutDashboard } from 'lucide-react';
import { JobExecution } from './JobExecution';

export const InspectorPortal: React.FC = () => {
  const { jobs, currentUser, t, users } = useApp();
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

  // Inspector Logic: Show ALL jobs scheduled for TODAY or assigned to me directly
  const todayStr = new Date().toISOString().split('T')[0];
  
  const todaysJobs = jobs.filter(j => j.date === todayStr);

  if (selectedJobId) {
    return <JobExecution jobId={selectedJobId} onBack={() => setSelectedJobId(null)} />;
  }

  return (
    <div className="space-y-6 pb-20">
      <h2 className="text-xl sm:text-2xl font-black mb-4 neon-text flex flex-wrap items-center gap-3">
          <LayoutDashboard size={22} className="text-accent sm:w-6 sm:h-6" />
          {t('todaysInspections')} <span className="text-muted text-base sm:text-lg font-normal tracking-tight">({todayStr})</span>
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-8">
          {todaysJobs.length === 0 && (
              <div className="col-span-full p-12 sm:p-16 text-center border border-dashed border-white/10 rounded-2xl bg-white/5 italic">
                  <CheckCircle size={40} className="mx-auto text-green-500/30 mb-4 sm:w-12 sm:h-12" />
                  <p className="text-muted text-sm sm:text-base">{t('noIssues')}</p>
              </div>
          )}
          {todaysJobs.map(job => (
              <div key={job.id} className="glass-card border-white/5 p-5 sm:p-6 rounded-2xl shadow-xl relative overflow-hidden group hover:border-purple-500/30 transition-all duration-300">
                  <div className={`absolute top-0 left-0 w-1 sm:w-1.5 h-full ${job.status === JobStatus.REPORT_PENDING ? 'bg-gradient-to-b from-accent-dark to-accent' : 'bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.3)]'}`}></div>
                  <div className="flex justify-between items-start mb-4 pl-1 sm:pl-2">
                      <div className="min-w-0 pr-4">
                          <h4 className="font-black text-white text-lg sm:text-xl leading-tight truncate mb-1">{job.propertyName}</h4>
                          <div className="flex items-center text-[11px] sm:text-xs text-muted font-medium opacity-80">
                              <ClipboardCheck size={12} className="mr-1.5 sm:w-3.5 sm:h-3.5 text-accent"/> {t('cleaner')}: <span className={job.assignedCleanerId ? 'text-white/90 ml-1' : 'text-red-400 ml-1'}>{job.assignedCleanerId ? 'Assigned' : 'Unassigned'}</span>
                          </div>
                      </div>
                      <StatusPill status={job.status} className="flex-shrink-0" />
                  </div>
                  
                  <div className="mt-6 pl-1 sm:pl-2">
                      <Button fullWidth onClick={() => setSelectedJobId(job.id)} variant="secondary" className="h-12 sm:h-14 rounded-2xl text-[10px] sm:text-xs font-black uppercase tracking-widest border border-purple-500/20 text-purple-300 hover:bg-purple-500/10 hover:border-purple-500/40 shadow-lg shadow-purple-500/5">
                          {t('viewDetails')}
                      </Button>
                  </div>
              </div>
          ))}
      </div>
    </div>
  );
};