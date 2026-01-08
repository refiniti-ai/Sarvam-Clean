import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { JobStatus, Job } from '../types';
import { StatusPill } from '../components/ui/StatusPill';
import { Button } from '../components/ui/Button';
import { formatDate, formatTime } from '../utils';
import { DollarSign, Clock, LayoutDashboard } from 'lucide-react';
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
    <div className="space-y-6 pb-20">
      <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-surface border border-surface2 p-4 rounded-xl">
                    <div className="text-muted text-xs uppercase mb-1">Today</div>
                    <div className="text-2xl font-bold text-white">{upcomingJobs.length}</div>
                </div>
                <div className="bg-surface border border-surface2 p-4 rounded-xl">
                    <div className="text-muted text-xs uppercase mb-1">{t('revenue')} (7d)</div>
                    <div className="text-2xl font-bold text-accent flex items-center">
                        <DollarSign size={18} className="mr-1"/> {earnings7d}
                    </div>
                </div>
            </div>

            <div>
                <h3 className="text-lg font-bold mb-3 flex items-center"><Clock size={18} className="mr-2 text-accent"/> {t('today')}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {upcomingJobs.length === 0 && <p className="text-muted text-sm col-span-full">No jobs for today.</p>}
                    {upcomingJobs.map(job => (
                        <div key={job.id} className="bg-surface border border-surface2 p-4 rounded-xl shadow-lg relative overflow-hidden flex flex-col justify-between">
                            <div className={`absolute top-0 left-0 w-1 h-full ${job.status === JobStatus.REPORT_PENDING ? 'bg-yellow-500' : 'bg-accent'}`}></div>
                            <div>
                                <div className="flex justify-between items-start mb-2 pl-2">
                                    <div>
                                        <h4 className="font-bold text-white text-lg">{job.propertyName}</h4>
                                        <p className="text-sm text-muted">{formatDate(job.date)}</p>
                                    </div>
                                    <StatusPill status={job.status} />
                                </div>
                                <div className="flex items-center text-sm text-neutral-400 mb-4 pl-2">
                                    <Clock size={14} className="mr-1"/> {formatTime(job.startTimePlanned)} - {formatTime(job.dueTimePlanned)}
                                </div>
                            </div>
                            <Button fullWidth onClick={() => setSelectedJobId(job.id)}>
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