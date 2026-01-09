import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { JobStatus, Job, Property } from '../types';
import { StatusPill } from '../components/ui/StatusPill';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { formatDate, getCurrentDateInTimezone, formatTime, parseLocalDate } from '../utils';
import { Home, TrendingUp, Plus, Clock, CheckCircle, Calendar, XCircle, AlertCircle } from 'lucide-react';
import { JobExecution } from './JobExecution';

export const ClientPortal: React.FC = () => {
  const { jobs, t, currentUser, addJob, properties, getProperty } = useApp();
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [isRequestOpen, setIsRequestOpen] = useState(false);
  const [requestPropId, setRequestPropId] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  
  // Request Form State
  const [requestDate, setRequestDate] = useState(getCurrentDateInTimezone(currentUser.timezone));
  const [requestStartTime, setRequestStartTime] = useState('11:00');
  
  const todayStr = new Date().toISOString().split('T')[0];

  // Client Jobs
  const clientJobs = jobs.filter(j => j.clientId === currentUser.id); 
  
  // Helper for Incomplete
  const isIncomplete = (job: Job) => {
      const isPast = parseLocalDate(job.date) < parseLocalDate(todayStr);
      const isDone = [JobStatus.COMPLETED, JobStatus.INSPECTED, JobStatus.PAYMENT_PENDING, JobStatus.REPORT_PENDING, JobStatus.REPORT_SENT, JobStatus.CANCELLED].includes(job.status);
      return isPast && !isDone;
  };

  // Filtered List
  const filteredJobs = clientJobs.filter(j => {
      if (statusFilter === 'ALL') return true;
      if (statusFilter === 'INCOMPLETE') return isIncomplete(j);
      return j.status === statusFilter;
  });

  // Stats Calculations
  const activeJobs = clientJobs.filter(j => j.status === JobStatus.ACTIVE);
  const scheduledJobs = clientJobs.filter(j => j.status === JobStatus.SCHEDULED);
  const completedJobs = clientJobs.filter(j => j.status === JobStatus.COMPLETED);
  const totalSpend = clientJobs
    .filter(j => j.isClientPaid)
    .reduce((sum, j) => sum + (j.clientChargeAmount || 0), 0);

  // Get client properties
  const myProperties = properties.filter(p => p.clientId === currentUser.id);

  const handleRequestService = () => {
      const prop = getProperty(requestPropId);
      if (prop) {
          addJob({
             id: `j-${Date.now()}`,
             propertyId: prop.id,
             propertyName: prop.name,
             propertyAddress: prop.address,
             clientId: currentUser.id,
             clientName: currentUser.name,
             status: JobStatus.REQUESTED,
             date: requestDate, 
             startTimePlanned: requestStartTime,
             dueTimePlanned: '15:00',
             payoutAmount: 100,
             clientChargeAmount: 150,
             inventoryOverrides: [],
             checklist: [],
             media: { issuePhotos: [] },
             issues: []
          });
          setIsRequestOpen(false);
      }
  };

  if (selectedJobId) {
      return <JobExecution jobId={selectedJobId} onBack={() => setSelectedJobId(null)} viewMode={true} />;
  }

  const filterOptions = [
      'ALL', JobStatus.ACTIVE, JobStatus.SCHEDULED, JobStatus.COMPLETED, JobStatus.REPORT_PENDING, JobStatus.INSPECTED, 'INCOMPLETE', JobStatus.CANCELLED
  ];

  return (
    <div className="space-y-6 pb-24">
       {/* Dashboard Stats Section (Top of Dashboard Tab) */}
       <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
            <div className="bg-surface border border-surface2 p-4 rounded-2xl group hover:border-accent/30 transition-all shadow-lg">
                <div className="text-muted text-[10px] sm:text-xs uppercase font-black tracking-widest mb-1.5 opacity-70">{t('active')}</div>
                <div className="text-2xl sm:text-3xl font-black text-white neon-text">{activeJobs.length}</div>
            </div>
            <div className="bg-surface border border-surface2 p-4 rounded-2xl group hover:border-accent/30 transition-all shadow-lg">
                <div className="text-muted text-[10px] sm:text-xs uppercase font-black tracking-widest mb-1.5 opacity-70">{t('scheduledCleans')}</div>
                <div className="text-2xl sm:text-3xl font-black text-white flex items-center neon-text">
                    <Calendar size={20} className="mr-2 text-accent/60 sm:w-6 sm:h-6"/> {scheduledJobs.length}
                </div>
            </div>
            <div className="bg-surface border border-surface2 p-4 rounded-2xl group hover:border-accent/30 transition-all shadow-lg">
                <div className="text-muted text-[10px] sm:text-xs uppercase font-black tracking-widest mb-1.5 opacity-70">{t('cleansCompleted')}</div>
                <div className="text-2xl sm:text-3xl font-black text-blue-400 flex items-center neon-text">
                    <CheckCircle size={20} className="mr-2 text-blue-400/60 sm:w-6 sm:h-6"/> {completedJobs.length}
                </div>
            </div>
            <div className="bg-surface border border-surface2 p-4 rounded-2xl group hover:border-accent/30 transition-all shadow-lg">
                <div className="text-muted text-[10px] sm:text-xs uppercase font-black tracking-widest mb-1.5 opacity-70">{t('spendHistory')}</div>
                <div className="text-2xl sm:text-3xl font-black text-accent flex items-center neon-text">
                    <TrendingUp size={20} className="mr-2 text-accent/60 sm:w-6 sm:h-6"/> ${totalSpend.toLocaleString()}
                </div>
            </div>
      </div>

      <div className="flex flex-col space-y-4">
          <div className="flex flex-col xs:flex-row items-start xs:items-center justify-between gap-3">
              <h3 className="text-lg sm:text-xl font-black text-white uppercase tracking-widest">{t('jobs')}</h3>
              <Button size="sm" variant="outline" className="w-full xs:w-auto h-10 sm:h-11 text-[10px] sm:text-xs px-4 rounded-xl font-black uppercase tracking-widest shadow-xl shadow-accent/5" onClick={() => {
                  if (myProperties.length > 0) setRequestPropId(myProperties[0].id);
                  // Reset date to current date when opening modal
                  setRequestDate(getCurrentDateInTimezone(currentUser.timezone));
                  setIsRequestOpen(true);
              }}><Plus size={16} className="mr-2 flex-shrink-0"/> {t('requestService')}</Button>
          </div>

          {/* Status Toggle */}
          <div className="relative -mx-4 px-4 md:mx-0 md:px-0">
              <div className="overflow-x-auto pb-3 scrollbar-hide">
                  <div className="inline-flex space-x-1 sm:space-x-2 bg-white/5 p-1 rounded-xl border border-white/10 min-w-max shadow-inner">
                      {filterOptions.map(s => (
                        <button
                            key={s}
                            onClick={() => setStatusFilter(s)}
                            className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg text-[9px] sm:text-[10px] font-bold uppercase tracking-wider transition-all duration-300 whitespace-nowrap ${statusFilter === s ? 'bg-gradient-to-r from-accent-dark to-accent text-white shadow-lg' : 'text-muted hover:text-white hover:bg-white/5'}`}
                        >
                            {s === 'ALL' ? 'All' : (typeof s === 'string' ? s : s)}
                        </button>
                      ))}
                  </div>
              </div>
          </div>

          <div className="space-y-3">
              {filteredJobs.length === 0 && <div className="text-muted text-center py-12 sm:py-16 bg-white/5 rounded-2xl border border-white/5 border-dashed italic text-sm sm:text-base">No jobs found.</div>}
              {filteredJobs.map(job => (
                  <div key={job.id} className="glass-card p-4 sm:p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 group hover:border-accent/20 transition-all duration-300 shadow-xl border-white/5">
                      <div className="flex items-start gap-4">
                           <div className="bg-accent/10 p-2.5 sm:p-3 rounded-2xl text-center min-w-[55px] sm:min-w-[60px] border border-accent/20 shadow-inner group-hover:scale-105 transition-transform">
                              <div className="text-[8px] sm:text-[10px] text-accent/60 font-black uppercase tracking-widest">{parseLocalDate(job.date).toLocaleDateString('en-US', { month: 'short'})}</div>
                              <div className="text-lg sm:text-xl font-black text-white">{parseLocalDate(job.date).getDate()}</div>
                          </div>
                          <div className="min-w-0">
                              <h4 className="font-bold text-base sm:text-lg text-white leading-tight mb-1 truncate">{job.propertyName}</h4>
                              <div className="text-[11px] sm:text-sm text-muted font-medium mb-2 truncate opacity-80">{job.propertyAddress}</div>
                              <div className="flex flex-wrap items-center gap-2">
                                <StatusPill status={isIncomplete(job) ? "INCOMPLETE" : job.status} />
                                <span className="text-[10px] sm:text-xs text-accent font-bold bg-accent/5 px-2 py-0.5 rounded-lg border border-accent/10 flex items-center">
                                    <Clock size={10} className="mr-1.5 sm:w-3 sm:h-3"/>{formatTime(job.startTimePlanned)}
                                </span>
                              </div>
                          </div>
                      </div>
                      <Button variant="secondary" size="sm" className="h-10 sm:h-11 px-5 sm:px-6 rounded-xl text-[10px] sm:text-xs font-black uppercase tracking-widest hover:bg-white/10" onClick={() => setSelectedJobId(job.id)}>{t('viewDetails')}</Button>
                  </div>
              ))}
          </div>
      </div>
      
      <Modal isOpen={isRequestOpen} onClose={() => setIsRequestOpen(false)} title={t('requestService')} footer={<Button fullWidth onClick={handleRequestService}>Submit Request</Button>}>
          <div className="space-y-4">
              <div>
                  <label className="text-xs text-muted block mb-1">{t('propertyName')}</label>
                  <select 
                    className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none"
                    value={requestPropId}
                    onChange={(e) => setRequestPropId(e.target.value)}
                  >
                      {myProperties.map(p => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                  </select>
              </div>
               <div>
                  <label className="text-xs text-muted block mb-1">{t('date')}</label>
                  <input 
                      type="date" 
                      className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none [color-scheme:dark]"
                      value={requestDate}
                      onChange={(e) => setRequestDate(e.target.value)}
                  />
              </div>
              <div>
                  <label className="text-xs text-muted block mb-1">{t('startTime')}</label>
                  <input 
                      type="time" 
                      className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none"
                      value={requestStartTime}
                      onChange={(e) => setRequestStartTime(e.target.value)}
                  />
              </div>
          </div>
      </Modal>
    </div>
  );
};