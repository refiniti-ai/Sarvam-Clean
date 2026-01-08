import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { JobStatus, Job, Role, ChecklistItem } from '../types';
import { StatusPill } from '../components/ui/StatusPill';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { formatTime, formatDate, getCurrentDateInTimezone } from '../utils';
import { Calendar as CalendarIcon, MoreHorizontal, Clock, User, CheckSquare, Plus, Trash, AlertTriangle, Calendar, UserPlus, RefreshCw, MessageSquare } from 'lucide-react';
import { JobExecution } from './JobExecution';

export const AdminDashboard: React.FC = () => {
  const { jobs, t, addJob, updateJob, properties, getProperty, users, inspectorChecklist, updateInspectorChecklist, currentUser } = useApp();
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
      const isPast = new Date(j.date) < new Date(todayStr);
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
  }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const isCleanerAvailable = (cleanerId: string, date: string) => {
      const cleaner = users.find(u => u.id === cleanerId);
      if (!cleaner) return true;
      return !(cleaner.availability || []).includes(date);
  };

  const handleCreateJob = () => {
      const prop = getProperty(newJobPropId)!;
      const newJob: Job = {
          id: `j-${Date.now()}`,
          propertyId: prop.id,
          propertyName: prop.name,
          propertyAddress: prop.address,
          clientId: prop.clientId,
          clientName: 'Client', 
          status: JobStatus.SCHEDULED,
          date: newJobDate,
          startTimePlanned: newJobStart,
          dueTimePlanned: newJobDue,
          payoutAmount: prop.defaultCleanerPay || 100,
          clientChargeAmount: prop.defaultClientPay || 150,
          assignedCleanerId: newJobCleaner,
          inventoryOverrides: [],
          checklist: [
              { id: 'c1', text: 'General Clean', isCompleted: false, requiresPhoto: false, requiresVideo: false },
              ...inspectorChecklist.map(i => ({...i, role: Role.INSPECTOR})),
              ...(prop.customChecklist || [])
          ],
          issues: [],
          media: { issuePhotos: [] },
          isClientPaid: false,
          isCleanerPaid: false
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
    <div className="space-y-6" onClick={() => setOpenMenuJobId(null)}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <h2 className="text-3xl font-bold tracking-tight text-white neon-text">{t('operations')}</h2>
            <p className="text-muted text-sm mt-1">{t('manageCleans')}</p>
        </div>
        <div className="flex items-center space-x-2">
            <Button variant="secondary" size="sm" onClick={openChecklistEditor} className="border-accent/20 text-accent hover:bg-accent/10">
                <CheckSquare size={16} className="mr-2"/> {t('editInspectorChecklist')}
            </Button>
            <Button variant="primary" size="sm" onClick={() => setIsNewJobOpen(true)}>{t('newJob')}</Button>
        </div>
      </div>

      {/* Pending Requests Section */}
      {requestedJobs.length > 0 && (
          <div className="glass-panel border-l-4 border-pink-500 rounded-r-xl p-4 animate-in slide-in-from-top-2">
              <h3 className="text-sm font-bold text-pink-400 mb-3 flex items-center uppercase tracking-wide">
                  <span className="w-2 h-2 rounded-full bg-pink-500 mr-2 animate-pulse"></span>
                  {t('pendingRequests')}
              </h3>
              <div className="space-y-3">
                  {requestedJobs.map(job => (
                      <div key={job.id} className="bg-black/20 border border-white/10 p-3 rounded-lg flex flex-col md:flex-row md:items-center justify-between gap-3">
                          <div className="flex items-start gap-3">
                               <div className="bg-white/5 p-2 rounded text-center min-w-[50px] border border-white/10">
                                  <div className="text-[10px] text-muted uppercase">{new Date(job.date).toLocaleDateString('en-US', { month: 'short'})}</div>
                                  <div className="text-lg font-bold">{new Date(job.date).getDate()}</div>
                               </div>
                               <div>
                                   <div className="font-bold text-white">{job.propertyName}</div>
                                   <div className="text-xs text-muted">Requested by {job.clientName}</div>
                                   <div className="text-xs text-muted flex items-center mt-1"><Clock size={10} className="mr-1"/> {formatTime(job.startTimePlanned)}</div>
                               </div>
                          </div>
                          <div className="flex items-center gap-2">
                              <Button size="sm" variant="danger" onClick={() => handleRequestAction(job.id, 'REJECT')}>{t('reject')}</Button>
                              <Button size="sm" variant="primary" onClick={() => handleRequestAction(job.id, 'ACCEPT')}>{t('accept')}</Button>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      )}

      {/* Filters */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2">
        <div className="bg-white/5 p-1 rounded-lg flex space-x-1 border border-white/10">
            {['ALL', 'INCOMPLETE', JobStatus.SCHEDULED, JobStatus.ACTIVE, JobStatus.REPORT_PENDING, JobStatus.INSPECTED, JobStatus.COMPLETED, JobStatus.CANCELLED].map(s => (
                <button
                    key={s}
                    onClick={() => setFilterStatus(s)}
                    className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all duration-300 ${filterStatus === s ? 'bg-accent text-black shadow-[0_0_10px_rgba(163,230,53,0.3)]' : 'text-muted hover:text-white'}`}
                >
                    {s === 'ALL' ? 'All' : t(s.toLowerCase() as any)}
                </button>
            ))}
        </div>
      </div>

      {/* Job Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredJobs.length === 0 && <div className="text-muted text-center col-span-2 py-10">No jobs found.</div>}
        {filteredJobs.map(job => (
            <div key={job.id} className="glass-card rounded-xl p-5 group relative transition-all duration-300 hover:-translate-y-1">
                <div className="absolute top-5 right-5 z-20">
                    <button 
                        className="text-muted hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors" 
                        onClick={(e) => { e.stopPropagation(); setOpenMenuJobId(openMenuJobId === job.id ? null : job.id); }}
                    >
                        <MoreHorizontal size={20}/>
                    </button>
                    {openMenuJobId === job.id && (
                        <div className="absolute right-0 top-8 w-48 bg-surface border border-surface2 rounded-lg shadow-xl backdrop-blur-xl py-1 z-30">
                            {getMenuOptions(job).map((opt, idx) => (
                                <button
                                    key={idx}
                                    onClick={(e) => { e.stopPropagation(); handleMenuAction(opt.action as any, job); }}
                                    className={`w-full text-left px-4 py-2 text-xs flex items-center hover:bg-white/10 ${opt.color || 'text-white'}`}
                                >
                                    <opt.icon size={14} className="mr-2"/> {opt.label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
                <div className="flex items-start justify-between mb-4 pr-8">
                    <div>
                        <div className="flex items-center space-x-2 mb-1">
                            <h3 className="font-semibold text-lg text-white">{job.propertyName}</h3>
                            <StatusPill status={isIncomplete(job) ? "INCOMPLETE" : job.status} />
                        </div>
                        <p className="text-sm text-muted">{job.propertyAddress}</p>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="bg-black/20 rounded p-3 border border-white/5">
                        <span className="text-[10px] uppercase text-muted block mb-1 tracking-wider">{t('timeline')}</span>
                        <div className="text-sm font-medium text-white">{formatDate(job.date)}</div>
                        <div className="text-xs text-muted flex items-center mt-1"><Clock size={10} className="mr-1"/>{formatTime(job.startTimePlanned)} - {formatTime(job.dueTimePlanned)}</div>
                    </div>
                     <div className="bg-black/20 rounded p-3 border border-white/5">
                        <span className="text-[10px] uppercase text-muted block mb-1 tracking-wider">{t('team')}</span>
                        <div className="flex items-center space-x-2 mt-1">
                            <div className="flex items-center text-xs">
                                <span className={`w-2 h-2 rounded-full mr-2 ${job.assignedCleanerId ? 'bg-blue-500' : 'bg-red-500'}`}></span>
                                {job.assignedCleanerId ? cleaners.find(c => c.id === job.assignedCleanerId)?.name : 'Unassigned'}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Button variant="secondary" size="sm" fullWidth className="group-hover:bg-white/20" onClick={() => handleViewJob(job.id, 'EDIT')}>{t('viewDetails')}</Button>
                    {(job.status === JobStatus.REPORT_PENDING || job.status === JobStatus.INSPECTED) && (
                        <Button variant="primary" size="sm" fullWidth className="animate-pulse shadow-[0_0_15px_rgba(163,230,53,0.3)]" onClick={() => handleViewJob(job.id, 'VIEW')}>{t('reviewReport')}</Button>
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
            <>
                <Button variant="ghost" onClick={() => setIsNewJobOpen(false)}>{t('cancel')}</Button>
                <Button onClick={handleCreateJob} disabled={!newJobCleanerAvailable}>{t('save')}</Button>
            </>
        }
      >
          <div className="space-y-4">
              <div>
                  <label className="text-xs text-muted block mb-1">{t('propertyName')}</label>
                  <select 
                    className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none"
                    value={newJobPropId}
                    onChange={(e) => setNewJobPropId(e.target.value)}
                  >
                      {properties.map(p => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                  </select>
              </div>
              <div>
                  <label className="text-xs text-muted block mb-1">{t('date')}</label>
                  <input 
                      type="date" 
                      className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none"
                      value={newJobDate}
                      onChange={(e) => {
                          setNewJobDate(e.target.value);
                          setNewJobCleaner(''); // Reset cleaner on date change to force re-selection
                      }}
                  />
              </div>
              <div className="grid grid-cols-2 gap-4">
                  <div>
                      <label className="text-xs text-muted block mb-1">{t('startTime')}</label>
                      <input 
                          type="time" 
                          className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none"
                          value={newJobStart}
                          onChange={(e) => setNewJobStart(e.target.value)}
                      />
                  </div>
                  <div>
                      <label className="text-xs text-muted block mb-1">{t('dueTime')}</label>
                      <input 
                          type="time" 
                          className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none"
                          value={newJobDue}
                          onChange={(e) => setNewJobDue(e.target.value)}
                      />
                  </div>
              </div>
              <div>
                  <label className="text-xs text-muted block mb-1">{t('assignCleaner')}</label>
                  <select 
                    className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none"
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
                      <div className="text-red-400 text-xs mt-1 flex items-center">
                          <AlertTriangle size={12} className="mr-1"/> Selected cleaner is unavailable on this date.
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
        footer={<Button onClick={executeAction}>{t('save')}</Button>}
      >
          {actionModalType === 'REASSIGN' && (
              <div>
                  <label className="text-xs text-muted block mb-1">{t('assignCleaner')}</label>
                  <select 
                    className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none"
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
              <div>
                  <label className="text-xs text-muted block mb-1">{t('assignInspector')}</label>
                  <select 
                    className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none"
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
               <div>
                  <label className="text-xs text-muted block mb-1">{t('date')}</label>
                  <input 
                      type="date" 
                      className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none"
                      value={rescheduleDate}
                      onChange={(e) => setRescheduleDate(e.target.value)}
                  />
              </div>
          )}
          {actionModalType === 'RECLEAN_NOTE' && (
              <div>
                  <label className="text-xs text-muted block mb-1">Reclean Note</label>
                  <textarea 
                    className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none"
                    rows={3}
                    value={recleanNote}
                    onChange={(e) => setRecleanNote(e.target.value)}
                  />
              </div>
          )}
      </Modal>

      {/* Checklist Editor Modal */}
       <Modal 
        isOpen={isChecklistModalOpen}
        onClose={() => setIsChecklistModalOpen(false)}
        title={t('editInspectorChecklist')}
        footer={<Button onClick={saveChecklist}>{t('save')}</Button>}
      >
          <div className="space-y-3">
              {tempChecklist.map((item, idx) => (
                  <div key={item.id} className="flex gap-2 items-center">
                      <input 
                        className="flex-1 bg-black/40 border border-white/10 rounded p-2 text-sm text-text focus:border-accent outline-none"
                        value={item.text}
                        onChange={(e) => updateTempItem(item.id, 'text', e.target.value)}
                        placeholder="Checklist Item..."
                      />
                      <label className="flex items-center space-x-1 cursor-pointer bg-white/5 p-2 rounded">
                          <input type="checkbox" checked={item.requiresPhoto} onChange={(e) => updateTempItem(item.id, 'requiresPhoto', e.target.checked)} className="accent-accent" />
                          <span className="text-[10px]">Photo</span>
                      </label>
                      <button onClick={() => removeTempItem(item.id)} className="text-muted hover:text-danger"><Trash size={16}/></button>
                  </div>
              ))}
              <Button variant="outline" size="sm" fullWidth onClick={addChecklistItem} className="border-dashed"><Plus size={14} className="mr-2"/> Add Item</Button>
          </div>
      </Modal>
    </div>
  );
};