import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { JobStatus, Job, Property } from '../types';
import { StatusPill } from '../components/ui/StatusPill';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { formatDate, getCurrentDateInTimezone, formatTime } from '../utils';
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
      const isPast = new Date(job.date) < new Date(todayStr);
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
    <div className="space-y-6">
       {/* Dashboard Stats Section (Top of Dashboard Tab) */}
       <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-surface border border-surface2 p-4 rounded-xl">
                <div className="text-muted text-xs uppercase mb-1">{t('active')}</div>
                <div className="text-2xl font-bold text-white">{activeJobs.length}</div>
            </div>
            <div className="bg-surface border border-surface2 p-4 rounded-xl">
                <div className="text-muted text-xs uppercase mb-1">{t('scheduledCleans')}</div>
                <div className="text-2xl font-bold text-white flex items-center">
                    <Calendar size={18} className="mr-2 text-muted"/> {scheduledJobs.length}
                </div>
            </div>
            <div className="bg-surface border border-surface2 p-4 rounded-xl">
                <div className="text-muted text-xs uppercase mb-1">{t('cleansCompleted')}</div>
                <div className="text-2xl font-bold text-blue-400 flex items-center">
                    <CheckCircle size={18} className="mr-2"/> {completedJobs.length}
                </div>
            </div>
            <div className="bg-surface border border-surface2 p-4 rounded-xl">
                <div className="text-muted text-xs uppercase mb-1">{t('spendHistory')}</div>
                <div className="text-2xl font-bold text-accent flex items-center">
                    <TrendingUp size={18} className="mr-2"/> ${totalSpend.toLocaleString()}
                </div>
            </div>
      </div>

      <div className="flex flex-col space-y-4">
          <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">{t('jobs')}</h3>
              <Button size="sm" variant="outline" onClick={() => {
                  if (myProperties.length > 0) setRequestPropId(myProperties[0].id);
                  setIsRequestOpen(true);
              }}><Plus size={14} className="mr-1"/> {t('requestService')}</Button>
          </div>

          {/* Status Toggle */}
          <div className="overflow-x-auto pb-2">
              <div className="flex space-x-2 bg-white/5 p-1 rounded-lg border border-white/10">
                  {filterOptions.map(s => (
                    <button
                        key={s}
                        onClick={() => setStatusFilter(s)}
                        className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all duration-300 ${statusFilter === s ? 'bg-accent text-black shadow-[0_0_10px_rgba(163,230,53,0.3)]' : 'text-muted hover:text-white'}`}
                    >
                        {s === 'ALL' ? 'All' : (typeof s === 'string' ? s : s)}
                    </button>
                  ))}
              </div>
          </div>

          <div className="space-y-3">
              {filteredJobs.length === 0 && <div className="text-muted text-center py-10">No jobs found.</div>}
              {filteredJobs.map(job => (
                  <div key={job.id} className="glass-card p-4 rounded-xl flex items-center justify-between hover:border-white/20 transition-all">
                      <div className="flex items-start space-x-4">
                           <div className="bg-white/5 p-3 rounded-lg text-center min-w-[60px] border border-white/10">
                              <div className="text-[10px] text-muted uppercase">{new Date(job.date).toLocaleDateString('en-US', { month: 'short'})}</div>
                              <div className="text-xl font-bold text-white">{new Date(job.date).getDate()}</div>
                          </div>
                          <div>
                              <h4 className="font-bold text-lg text-white">{job.propertyName}</h4>
                              <div className="text-sm text-muted">{job.propertyAddress}</div>
                              <div className="flex items-center gap-2 mt-1">
                                <StatusPill status={isIncomplete(job) ? "INCOMPLETE" : job.status} />
                                <span className="text-xs text-muted"><Clock size={10} className="inline mr-1"/>{formatTime(job.startTimePlanned)}</span>
                              </div>
                          </div>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => setSelectedJobId(job.id)}>{t('viewDetails')}</Button>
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
                      className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none"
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