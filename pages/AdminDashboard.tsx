import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { JobStatus, Job, Role, ChecklistItem } from '../types';
import { StatusPill } from '../components/ui/StatusPill';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { formatTime, formatDate, getCurrentDateInTimezone, parseLocalDate } from '../utils';
import { MoreHorizontal, Clock, User, CheckSquare, Plus, Trash, AlertTriangle, Calendar, UserPlus, RefreshCw, MessageSquare, MapPin } from 'lucide-react';
import { JobExecution } from './JobExecution';

export const AdminDashboard: React.FC = () => {
  const { jobs, t, addJob, updateJob, properties, getProperty, users, clients, inspectorChecklist, updateInspectorChecklist, currentUser, activeRole } = useApp();
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [isNewJobOpen, setIsNewJobOpen] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState(false);
  const [isChecklistModalOpen, setIsChecklistModalOpen] = useState(false);
  
  // Reassign / Action Modal State
  const [actionModalType, setActionModalType] = useState<'REASSIGN' | 'RESCHEDULE' | 'ASSIGN_INSPECTOR' | 'RECLEAN_NOTE' | null>(null);
  const [targetJobId, setTargetJobId] = useState<string | null>(null);
  const [targetJob, setTargetJob] = useState<Job | null>(null);
  const [newCleanerId, setNewCleanerId] = useState('');
  const [newInspectorId, setNewInspectorId] = useState('');
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [recleanNote, setRecleanNote] = useState('');
  
  // Dropdown State
  const [openMenuJobId, setOpenMenuJobId] = useState<string | null>(null);

  // New Job State
  // Use timezone aware current date
  const [newJobPropId, setNewJobPropId] = useState(properties[0]?.id || '');
  const [newJobDate, setNewJobDate] = useState(getCurrentDateInTimezone(currentUser.timezone));
  const [newJobStart, setNewJobStart] = useState('10:00');
  const [newJobDue, setNewJobDue] = useState('14:00');
  const [newJobCleaner, setNewJobCleaner] = useState('');
  
  // Checklist Edit State
  const [tempChecklist, setTempChecklist] = useState<ChecklistItem[]>([]);

  const cleaners = users.filter(u => u.roles.includes(Role.CLEANER));
  const inspectors = users.filter(u => u.roles.includes(Role.INSPECTOR));
  const requestedJobs = jobs.filter(j => j.status === JobStatus.REQUESTED);

  // Helper: Incomplete Check
  const todayStr = new Date().toISOString().split('T')[0];
  const isIncomplete = (j: Job) => {
      const isPast = parseLocalDate(j.date) < parseLocalDate(todayStr);
      const isDone = [JobStatus.COMPLETED, JobStatus.INSPECTED, JobStatus.PAYMENT_PENDING, JobStatus.REPORT_PENDING, JobStatus.REPORT_SENT, JobStatus.CANCELLED].includes(j.status);
      return isPast && !isDone;
  };

  const filteredJobs = jobs.filter(j => {
      if (j.status === JobStatus.REQUESTED) return false;
      if (filterStatus === 'ALL') return true;
      if (filterStatus === 'INCOMPLETE') return isIncomplete(j);
      // 'REPORT_PENDING' filter should also show 'INSPECTED' jobs for review flow
      if (filterStatus === JobStatus.REPORT_PENDING) {
          return j.status === JobStatus.REPORT_PENDING || j.status === JobStatus.INSPECTED;
      }
      // SCHEDULED filter should exclude incomplete jobs (past scheduled)
      if (filterStatus === JobStatus.SCHEDULED) {
          return j.status === JobStatus.SCHEDULED && !isIncomplete(j);
      }
      return j.status === filterStatus;
  }).sort((a, b) => parseLocalDate(a.date).getTime() - parseLocalDate(b.date).getTime());

  const isCleanerAvailable = (cleanerId: string, date: string) => {
      const cleaner = users.find(u => u.id === cleanerId);
      if (!cleaner) return true;
      return !(cleaner.availability || []).includes(date);
  };

  const handleCreateJob = () => {
      const prop = getProperty(newJobPropId)!;
      // Get the client name for display
      const client = clients.find(c => c.id === prop.clientId);
      
      // Build the checklist from property's custom checklist first, then add inspector checklist items
      const propertyChecklist = (prop.customChecklist || []).map(item => ({
          ...item,
          id: `${item.id}-${Date.now()}`, // Ensure unique IDs for each job
          isCompleted: false // Reset completion status for new job
      }));
      
      const inspectorItems = inspectorChecklist.map(item => ({
          ...item,
          id: `insp-${item.id}-${Date.now()}`, // Ensure unique IDs
          role: Role.INSPECTOR,
          isCompleted: false
      }));
      
      const newJob: Job = {
          id: `j-${Date.now()}`,
          propertyId: prop.id,
          propertyName: prop.name,
          propertyAddress: prop.address,
          clientId: prop.clientId,
          clientName: client?.name || 'Client', 
          status: JobStatus.SCHEDULED,
          date: newJobDate,
          startTimePlanned: newJobStart,
          dueTimePlanned: newJobDue,
          payoutAmount: prop.defaultCleanerPay || 100,
          inspectorPayoutAmount: prop.defaultInspectorPay || 50,
          clientChargeAmount: prop.defaultClientPay || 150,
          assignedCleanerId: newJobCleaner,
          inventoryOverrides: [],
          checklist: [
              ...propertyChecklist,  // Property-specific checklist items first
              ...inspectorItems       // Inspector checklist items (shared across customer properties)
          ],
          issues: [],
          media: { issuePhotos: [] },
          isClientPaid: false,
          isCleanerPaid: false,
          isInspectorPaid: false
      };
      addJob(newJob);
      setIsNewJobOpen(false);
  };

  const handleRequestAction = (jobId: string, action: 'ACCEPT' | 'REJECT') => {
      if (action === 'ACCEPT') {
          updateJob(jobId, { status: JobStatus.SCHEDULED });
      } else {
          updateJob(jobId, { status: JobStatus.CANCELLED });
      }
  };

  const handleViewJob = (jobId: string, mode: 'EDIT' | 'VIEW') => {
      setSelectedJobId(jobId);
      setViewMode(mode === 'VIEW');
  };

  // --- MENU ACTIONS ---
  const handleMenuAction = (action: 'RESCHEDULE' | 'REASSIGN' | 'DELETE' | 'ASSIGN_INSPECTOR' | 'RECLEAN_NOTE' | 'ASSIGN_CLEANER', job: Job) => {
      setOpenMenuJobId(null);
      setTargetJobId(job.id);
      setTargetJob(job);

      if (action === 'DELETE') {
          if (confirm("Are you sure you want to delete this job?")) {
              updateJob(job.id, { status: JobStatus.CANCELLED }); 
          }
          return;
      }
      
      if (action === 'REASSIGN' || action === 'ASSIGN_CLEANER') {
          setNewCleanerId(job.assignedCleanerId || '');
          setActionModalType('REASSIGN');
      } else if (action === 'RESCHEDULE') {
          setRescheduleDate(job.date);
          setActionModalType('RESCHEDULE');
      } else if (action === 'ASSIGN_INSPECTOR') {
          setNewInspectorId(job.assignedInspectorId || '');
          setActionModalType('ASSIGN_INSPECTOR');
      } else if (action === 'RECLEAN_NOTE') {
          setRecleanNote('');
          setActionModalType('RECLEAN_NOTE');
      }
  };

  const executeAction = () => {
      if (!targetJobId) return;

      if (actionModalType === 'REASSIGN') {
          updateJob(targetJobId, { assignedCleanerId: newCleanerId });
      } else if (actionModalType === 'RESCHEDULE') {
          // Rescheduling changes status to SCHEDULED
          updateJob(targetJobId, { date: rescheduleDate, status: JobStatus.SCHEDULED });
      } else if (actionModalType === 'ASSIGN_INSPECTOR') {
          updateJob(targetJobId, { assignedInspectorId: newInspectorId });
      } else if (actionModalType === 'RECLEAN_NOTE') {
          const currentNotes = targetJob?.cleanerReview?.notes || "";
          updateJob(targetJobId, { cleanerReview: { stars: 0, notes: currentNotes + " [RECLEAN NOTE: " + recleanNote + "]" } });
      }
      
      setActionModalType(null);
      setTargetJobId(null);
      setTargetJob(null);
  };

  const openChecklistEditor = () => {
      setTempChecklist([...inspectorChecklist]);
      setIsChecklistModalOpen(true);
  };

  const saveChecklist = () => {
      updateInspectorChecklist(tempChecklist);
      setIsChecklistModalOpen(false);
  };

  const addChecklistItem = () => {
      setTempChecklist([...tempChecklist, { id: `ni-${Date.now()}`, text: '', requiresPhoto: false, requiresVideo: false, isCompleted: false }]);
  };

  const updateTempItem = (id: string, field: keyof ChecklistItem, value: any) => {
      setTempChecklist(prev => prev.map(i => i.id === id ? { ...i, [field]: value } : i));
  };
  
  const removeTempItem = (id: string) => {
      setTempChecklist(prev => prev.filter(i => i.id !== id));
  };

  if (selectedJobId) {
      return <JobExecution jobId={selectedJobId} onBack={() => setSelectedJobId(null)} viewMode={viewMode} />;
  }

  // Helper for new job validation
  const newJobCleanerAvailable = !newJobCleaner || isCleanerAvailable(newJobCleaner, newJobDate);

  const getMenuOptions = (job: Job) => {
      const incomplete = isIncomplete(job);
      const isReportPhase = [JobStatus.REPORT_PENDING, JobStatus.COMPLETED, JobStatus.INSPECTED].includes(job.status);
      const isActive = job.status === JobStatus.ACTIVE || job.status === JobStatus.SCHEDULED;
      
      // If payment pending or completed, only delete allowed
      if (job.status === JobStatus.PAYMENT_PENDING || job.status === JobStatus.COMPLETED) {
          return [{ label: 'Delete', action: 'DELETE', icon: Trash, color: 'text-red-400' }];
      }

      // Cancelled jobs should behave like Incomplete jobs
      if (incomplete || job.status === JobStatus.CANCELLED) {
          return [
              { label: t('reschedule'), action: 'RESCHEDULE', icon: Calendar },
              { label: t('reassignCleaner'), action: 'REASSIGN', icon: User },
              { label: t('delete'), action: 'DELETE', icon: Trash, color: 'text-red-400' }
          ];
      }

      if (isReportPhase || job.status === JobStatus.REPORT_SENT) {
          return [
              { label: t('reschedule'), action: 'RESCHEDULE', icon: Calendar },
              { label: t('reclean'), action: 'RECLEAN_NOTE', icon: MessageSquare },
              { label: t('assignCleaner'), action: 'ASSIGN_CLEANER', icon: User },
              { label: t('assignInspector'), action: 'ASSIGN_INSPECTOR', icon: UserPlus },
              { label: t('delete'), action: 'DELETE', icon: Trash, color: 'text-red-400' }
          ];
      }

      if (isActive) {
           return [
              { label: t('assignCleaner'), action: 'ASSIGN_CLEANER', icon: User },
              { label: t('reschedule'), action: 'RESCHEDULE', icon: Calendar },
              { label: t('delete'), action: 'DELETE', icon: Trash, color: 'text-red-400' }
          ];
      }

      return [{ label: t('delete'), action: 'DELETE', icon: Trash, color: 'text-red-400' }];
  };

  return (
    <div className="space-y-6 sm:space-y-10 pb-24" onClick={() => setOpenMenuJobId(null)}>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 sm:gap-8">
        <div className="text-left">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white neon-text leading-tight uppercase tracking-widest">{t('operations')}</h2>
            <p className="text-muted text-xs sm:text-sm mt-2 font-medium opacity-80 uppercase tracking-widest">{t('manageCleans')}</p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            <Button variant="secondary" size="md" onClick={openChecklistEditor} className="flex-1 border-white/10 bg-white/5 text-accent hover:bg-white/10 rounded-2xl h-12 sm:h-14 px-5 shadow-lg shadow-black/20 transition-all active:scale-95">
                <CheckSquare size={18} className="mr-3 flex-shrink-0"/> <span className="text-[10px] font-black uppercase tracking-[0.2em] truncate">{t('editInspectorChecklist')}</span>
            </Button>
            <Button variant="primary" size="md" onClick={() => setIsNewJobOpen(true)} className="flex-1 shadow-2xl shadow-accent/20 rounded-2xl h-12 sm:h-14 text-[10px] font-black uppercase tracking-[0.2em] transition-all active:scale-95">
                <Plus size={20} className="mr-2 flex-shrink-0"/> {t('newJob')}
            </Button>
        </div>
      </div>

      {/* Pending Requests Section */}
      {requestedJobs.length > 0 && (
          <div className="glass-panel border-l-4 border-accent rounded-[2.5rem] p-6 sm:p-8 shadow-2xl shadow-accent/5 overflow-hidden">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-[11px] sm:text-xs font-black text-accent flex items-center uppercase tracking-[0.25em]">
                    <span className="w-2.5 h-2.5 rounded-full bg-accent mr-3 animate-pulse shadow-[0_0_10px_rgba(93,200,239,0.5)]"></span>
                    {t('pendingRequests')}
                </h3>
                <span className="bg-accent/10 text-accent text-[10px] font-black px-3 py-1 rounded-full border border-accent/20">{requestedJobs.length}</span>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                  {requestedJobs.map(job => (
                      <div key={job.id} className="bg-black/30 border border-white/10 p-5 sm:p-6 rounded-[2rem] flex flex-col sm:flex-row sm:items-center justify-between gap-6 group hover:border-accent/40 transition-all duration-500 shadow-inner">
                          <div className="flex items-center gap-5">
                               <div className="bg-accent/10 p-4 rounded-2xl text-center min-w-[70px] border border-accent/20 shadow-lg shadow-accent/5 group-hover:scale-110 transition-transform duration-500">
                                  <div className="text-[10px] text-accent font-black uppercase tracking-[0.2em] opacity-70">{parseLocalDate(job.date).toLocaleDateString('en-US', { month: 'short'})}</div>
                                  <div className="text-2xl font-black text-white leading-none mt-1.5">{parseLocalDate(job.date).getDate()}</div>
                               </div>
                               <div className="min-w-0">
                                   <div className="font-black text-xl text-white truncate leading-tight mb-1.5 uppercase font-heading tracking-tight">{job.propertyName}</div>
                                   <div className="text-xs text-muted font-medium mb-3 flex items-center opacity-80">
                                       <span className="w-1.5 h-1.5 rounded-full bg-white/20 mr-2"></span>
                                       {job.clientName}
                                   </div>
                                   <div className="text-[10px] text-accent font-black uppercase tracking-widest flex items-center bg-accent/10 w-fit px-3 py-1.5 rounded-[0.8rem] border border-accent/20">
                                       <Clock size={14} className="mr-2 opacity-80"/> {formatTime(job.startTimePlanned)}
                                   </div>
                               </div>
                          </div>
                          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto mt-4 sm:mt-0">
                              <Button size="md" variant="danger" className="w-full sm:w-auto h-12 px-6 rounded-[1.2rem] font-black uppercase text-[10px] tracking-widest shadow-lg shadow-red-500/5 hover:bg-red-500/20" onClick={() => handleRequestAction(job.id, 'REJECT')}>{t('reject')}</Button>
                              <Button size="md" variant="primary" className="w-full sm:w-auto h-12 px-6 rounded-[1.2rem] font-black uppercase text-[10px] tracking-widest shadow-xl shadow-accent/20" onClick={() => handleRequestAction(job.id, 'ACCEPT')}>{t('accept')}</Button>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      )}

      {/* Filters */}
      <div className="relative -mx-4 px-4 md:mx-0 md:px-0">
        <div className="overflow-x-auto pb-4 scrollbar-hide">
          <div className="bg-white/5 p-1.5 rounded-[1.5rem] inline-flex space-x-1 border border-white/10 min-w-max shadow-inner backdrop-blur-md">
              {['ALL', 'INCOMPLETE', JobStatus.SCHEDULED, JobStatus.ACTIVE, JobStatus.REPORT_PENDING, JobStatus.INSPECTED, JobStatus.COMPLETED, JobStatus.CANCELLED].map(s => (
                  <button
                      key={s}
                      onClick={() => setFilterStatus(s)}
                      className={`px-6 py-3 rounded-[1.2rem] text-[10px] font-black uppercase tracking-[0.15em] transition-all duration-300 whitespace-nowrap ${filterStatus === s ? 'bg-gradient-to-r from-accent-dark to-accent text-white shadow-xl shadow-accent/20' : 'text-muted hover:text-white hover:bg-white/5'}`}
                  >
                      {s === 'ALL' ? 'All' : t(s.toLowerCase() as any)}
                  </button>
              ))}
          </div>
        </div>
      </div>

      {/* Job Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-5">
        {filteredJobs.length === 0 && <div className="text-muted font-medium text-center col-span-full py-16 bg-white/5 rounded-2xl border border-white/5 border-dashed italic">No jobs matching this filter.</div>}
        {filteredJobs.map(job => (
            <div key={job.id} className="glass-card rounded-2xl p-4 sm:p-5 group relative transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(93,200,239,0.1)] border-white/5 overflow-hidden flex flex-col h-full">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent-dark to-accent opacity-0 group-hover:opacity-100 transition-all duration-500"></div>
                <div className="absolute top-3 right-3 z-20">
                    <button 
                        className="text-muted hover:text-white p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-all active:scale-90 border border-white/5 backdrop-blur-md" 
                        onClick={(e) => { e.stopPropagation(); setOpenMenuJobId(openMenuJobId === job.id ? null : job.id); }}
                    >
                        <MoreHorizontal size={18}/>
                    </button>
                    {openMenuJobId === job.id && (
                        <div className="absolute right-0 top-12 w-52 bg-background-light/95 border border-white/10 rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-2xl py-2 z-30">
                            {getMenuOptions(job).map((opt, idx) => (
                                <button
                                    key={idx}
                                    onClick={(e) => { e.stopPropagation(); handleMenuAction(opt.action as any, job); }}
                                    className={`w-full text-left px-4 py-2.5 text-[10px] font-black uppercase tracking-wider flex items-center hover:bg-white/5 transition-all ${opt.color || 'text-white'}`}
                                >
                                    <opt.icon size={14} className="mr-3 opacity-70 group-hover:opacity-100"/> {opt.label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
                
                <div className="mb-4 pr-10">
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                        <StatusPill status={isIncomplete(job) ? "INCOMPLETE" : job.status} className="px-2 py-0.5 rounded-full text-[8px]" />
                        <span className="text-[9px] text-muted/40 font-black tracking-widest uppercase">#{job.id.substring(2, 8)}</span>
                    </div>
                    <h3 className="font-black text-base text-white mb-2 leading-tight tracking-tight uppercase font-heading group-hover:text-accent transition-colors duration-500 line-clamp-1">{job.propertyName}</h3>
                    <p className="text-xs text-muted font-medium flex items-start leading-snug opacity-80 line-clamp-2"><MapPin size={14} className="mr-2 text-accent flex-shrink-0 mt-0.5 opacity-70"/> {job.propertyAddress}</p>
                </div>

                <div className="space-y-3 mb-4 flex-1">
                    <div className="bg-black/40 rounded-xl p-3 border border-white/5 shadow-inner group-hover:border-accent/20 transition-all duration-500 backdrop-blur-sm">
                        <span className="text-[9px] uppercase text-accent font-black tracking-widest block mb-2 opacity-70">{t('timeline')}</span>
                        <div className="text-sm font-black text-white mb-1 flex items-center"><Calendar size={14} className="mr-2 text-accent"/> {formatDate(job.date)}</div>
                        <div className="text-[10px] text-muted/90 font-bold flex items-center ml-6 tracking-wider">{formatTime(job.startTimePlanned)} - {formatTime(job.dueTimePlanned)}</div>
                    </div>
                    <div className="bg-black/40 rounded-xl p-3 border border-white/5 shadow-inner group-hover:border-accent/20 transition-all duration-500 backdrop-blur-sm">
                        <span className="text-[9px] uppercase text-accent font-black tracking-widest block mb-2 opacity-70">{t('team')}</span>
                        <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center border border-accent/20 shadow-sm group-hover:scale-105 transition-transform duration-500">
                                <User size={16} className="text-accent" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <div className={`text-sm font-black truncate leading-none ${job.assignedCleanerId ? 'text-white' : 'text-red-400 animate-pulse'}`}>
                                    {job.assignedCleanerId ? cleaners.find(c => c.id === job.assignedCleanerId)?.name : 'Unassigned'}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col gap-2 mt-auto pt-3 border-t border-white/5">
                    <Button variant="secondary" size="sm" fullWidth className="h-10 rounded-xl text-[10px] font-black uppercase tracking-wider group-hover:bg-white/10" onClick={() => handleViewJob(job.id, 'EDIT')}>{t('viewDetails')}</Button>
                    {(job.status === JobStatus.REPORT_PENDING || job.status === JobStatus.INSPECTED) && (
                        <Button variant="primary" size="sm" fullWidth className="h-10 rounded-xl text-[10px] font-black uppercase tracking-wider animate-pulse shadow-lg shadow-accent/20" onClick={() => handleViewJob(job.id, 'VIEW')}>{t('reviewReport')}</Button>
                    )}
                </div>
            </div>
        ))}
      </div>

      {/* New Job Modal */}
      <Modal
        isOpen={isNewJobOpen}
        onClose={() => setIsNewJobOpen(false)}
        title={t('createJob')}
        footer={
            <div className="flex gap-4 w-full">
                <Button variant="ghost" fullWidth className="h-14 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] border-white/5" onClick={() => setIsNewJobOpen(false)}>{t('cancel')}</Button>
                <Button variant="primary" fullWidth className="h-14 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-accent/20" onClick={handleCreateJob} disabled={!newJobCleanerAvailable}>{t('save')}</Button>
            </div>
        }
      >
          <div className="space-y-6">
              <div className="space-y-2">
                  <label className="text-[10px] text-accent font-black uppercase tracking-[0.2em] ml-2 block">{t('propertyName')}</label>
                  <select 
                    className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-sm text-white focus:border-accent outline-none shadow-inner transition-colors backdrop-blur-sm"
                    value={newJobPropId}
                    onChange={(e) => setNewJobPropId(e.target.value)}
                  >
                      {properties.map(p => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                  </select>
              </div>
              <div className="space-y-2">
                  <label className="text-[10px] text-accent font-black uppercase tracking-[0.2em] ml-2 block">{t('date')}</label>
                  <input 
                      type="date" 
                      className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-sm text-white focus:border-accent outline-none shadow-inner transition-colors backdrop-blur-sm [color-scheme:dark]"
                      value={newJobDate}
                      onChange={(e) => {
                          setNewJobDate(e.target.value);
                          setNewJobCleaner(''); // Reset cleaner on date change to force re-selection
                      }}
                  />
              </div>
              <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                      <label className="text-[10px] text-accent font-black uppercase tracking-[0.2em] ml-2 block">{t('startTime')}</label>
                      <input 
                          type="time" 
                          className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-sm text-white focus:border-accent outline-none shadow-inner transition-colors backdrop-blur-sm [color-scheme:dark]"
                          value={newJobStart}
                          onChange={(e) => setNewJobStart(e.target.value)}
                      />
                  </div>
                  <div className="space-y-2">
                      <label className="text-[10px] text-accent font-black uppercase tracking-[0.2em] ml-2 block">{t('dueTime')}</label>
                      <input 
                          type="time" 
                          className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-sm text-white focus:border-accent outline-none shadow-inner transition-colors backdrop-blur-sm [color-scheme:dark]"
                          value={newJobDue}
                          onChange={(e) => setNewJobDue(e.target.value)}
                      />
                  </div>
              </div>
              <div className="space-y-2">
                  <label className="text-[10px] text-accent font-black uppercase tracking-[0.2em] ml-2 block">{t('assignCleaner')}</label>
                  <select 
                    className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-sm text-white focus:border-accent outline-none shadow-inner transition-colors backdrop-blur-sm"
                    value={newJobCleaner}
                    onChange={(e) => setNewJobCleaner(e.target.value)}
                  >
                      <option value="">{t('unassigned')}</option>
                      {cleaners.map(c => {
                          const available = isCleanerAvailable(c.id, newJobDate);
                          return (
                            <option key={c.id} value={c.id} disabled={!available}>
                                {c.name} {!available ? '(Unavailable)' : ''}
                            </option>
                          );
                      })}
                  </select>
                  {!newJobCleanerAvailable && (
                      <div className="text-red-400 text-[10px] font-bold mt-2 ml-2 flex items-center bg-red-400/10 p-2 rounded-lg border border-red-400/20">
                          <AlertTriangle size={14} className="mr-2"/> Selected cleaner is unavailable on this date.
                      </div>
                  )}
              </div>
          </div>
      </Modal>

      {/* Action Modal (Dynamic) */}
      <Modal 
        isOpen={!!actionModalType}
        onClose={() => setActionModalType(null)}
        title={actionModalType ? actionModalType.replace('_', ' ') : ''}
        footer={<Button variant="primary" fullWidth className="h-14 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-accent/20" onClick={executeAction}>{t('save')}</Button>}
      >
          {actionModalType === 'REASSIGN' && (
              <div className="space-y-2">
                  <label className="text-[10px] text-accent font-black uppercase tracking-[0.2em] ml-2 block">{t('assignCleaner')}</label>
                  <select 
                    className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-sm text-white focus:border-accent outline-none shadow-inner transition-colors backdrop-blur-sm"
                    value={newCleanerId}
                    onChange={(e) => setNewCleanerId(e.target.value)}
                  >
                      <option value="">{t('unassigned')}</option>
                      {cleaners.map(c => (
                         <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                  </select>
              </div>
          )}
          {actionModalType === 'ASSIGN_INSPECTOR' && (
              <div className="space-y-2">
                  <label className="text-[10px] text-accent font-black uppercase tracking-[0.2em] ml-2 block">{t('assignInspector')}</label>
                  <select 
                    className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-sm text-white focus:border-accent outline-none shadow-inner transition-colors backdrop-blur-sm"
                    value={newInspectorId}
                    onChange={(e) => setNewInspectorId(e.target.value)}
                  >
                      <option value="">{t('unassigned')}</option>
                      {inspectors.map(c => (
                         <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                  </select>
              </div>
          )}
          {actionModalType === 'RESCHEDULE' && (
               <div className="space-y-2">
                  <label className="text-[10px] text-accent font-black uppercase tracking-[0.2em] ml-2 block">{t('date')}</label>
                  <input 
                      type="date" 
                      className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-sm text-white focus:border-accent outline-none shadow-inner transition-colors backdrop-blur-sm [color-scheme:dark]"
                      value={rescheduleDate}
                      onChange={(e) => setRescheduleDate(e.target.value)}
                  />
              </div>
          )}
          {actionModalType === 'RECLEAN_NOTE' && (
              <div className="space-y-2">
                  <label className="text-[10px] text-accent font-black uppercase tracking-[0.2em] ml-2 block">Reclean Note</label>
                  <textarea 
                    className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-sm text-white focus:border-accent outline-none shadow-inner transition-colors backdrop-blur-sm"
                    rows={4}
                    value={recleanNote}
                    onChange={(e) => setRecleanNote(e.target.value)}
                    placeholder="Enter instructions for reclean..."
                  />
              </div>
          )}
      </Modal>

      {/* Checklist Editor Modal */}
       <Modal 
        isOpen={isChecklistModalOpen}
        onClose={() => setIsChecklistModalOpen(false)}
        title={t('editInspectorChecklist')}
        footer={<Button variant="primary" fullWidth className="h-14 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-accent/20" onClick={saveChecklist}>{t('save')}</Button>}
      >
          <div className="space-y-4">
              {tempChecklist.map((item, idx) => (
                  <div key={item.id} className="flex gap-3 items-center group">
                      <div className="flex-1 bg-black/40 border border-white/10 rounded-2xl p-1.5 flex flex-col sm:flex-row sm:items-center focus-within:border-accent transition-colors shadow-inner backdrop-blur-sm gap-3">
                        <input 
                            className="flex-1 bg-transparent border-none p-3 text-sm text-white outline-none placeholder:text-muted/40"
                            value={item.text}
                            onChange={(e) => updateTempItem(item.id, 'text', e.target.value)}
                            placeholder="Checklist Item..."
                        />
                        <div className="flex items-center justify-end gap-2 pr-2 pb-2 sm:pb-0">
                            <label className="flex items-center space-x-2 cursor-pointer bg-white/5 hover:bg-white/10 p-2.5 rounded-xl transition-colors border border-white/5 min-w-[80px] justify-center">
                                <input type="checkbox" checked={item.requiresPhoto} onChange={(e) => updateTempItem(item.id, 'requiresPhoto', e.target.checked)} className="accent-accent w-4 h-4 rounded" />
                                <span className="text-[10px] font-black uppercase tracking-wider text-muted group-hover:text-white transition-colors">Photo</span>
                            </label>
                            <button onClick={() => removeTempItem(item.id)} className="w-11 h-11 flex items-center justify-center text-muted hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all border border-white/5">
                                <Trash size={18}/>
                            </button>
                        </div>
                      </div>
                  </div>
              ))}
              <Button variant="secondary" size="md" fullWidth onClick={addChecklistItem} className="border-dashed border-2 h-14 rounded-2xl border-white/10 text-muted hover:text-white hover:border-accent/40 bg-white/5">
                <Plus size={20} className="mr-3"/> <span className="text-[10px] font-black uppercase tracking-[0.2em]">Add Item</span>
              </Button>
          </div>
      </Modal>
    </div>
  );
};