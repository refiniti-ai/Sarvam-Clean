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
      <h2 className="text-2xl font-bold mb-4 neon-text flex items-center">
          <LayoutDashboard size={24} className="mr-3 text-accent" />
          {t('todaysInspections')} <span className="ml-2 text-muted text-lg font-normal">({todayStr})</span>
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {todaysJobs.length === 0 && (
              <div className="col-span-full p-10 text-center border border-dashed border-white/10 rounded-xl bg-white/5">
                  <CheckCircle size={48} className="mx-auto text-green-500/50 mb-4" />
                  <p className="text-muted">{t('noIssues')}</p>
              </div>
          )}
          {todaysJobs.map(job => (
              <div key={job.id} className="bg-surface border border-surface2 p-5 rounded-xl shadow-lg relative overflow-hidden group hover:border-purple-500/50 transition-all">
                  <div className={`absolute top-0 left-0 w-1 h-full ${job.status === JobStatus.REPORT_PENDING ? 'bg-accent' : 'bg-purple-500'}`}></div>
                  <div className="flex justify-between items-start mb-2 pl-2">
                      <div>
                          <h4 className="font-bold text-white text-lg">{job.propertyName}</h4>
                          <div className="flex items-center text-sm text-neutral-400 mt-1">
                              <ClipboardCheck size={14} className="mr-1"/> {t('cleaner')}: {job.assignedCleanerId ? 'Assigned' : 'Unassigned'}
                          </div>
                      </div>
                      <StatusPill status={job.status} />
                  </div>
                  
                  <div className="flex gap-2 mt-4 pl-2">
                      <Button fullWidth onClick={() => setSelectedJobId(job.id)} variant="secondary" className="border border-purple-500/30 hover:border-purple-500 text-purple-400">
                          {t('viewDetails')}
                      </Button>
                  </div>
              </div>
          ))}
      </div>
    </div>
  );
};