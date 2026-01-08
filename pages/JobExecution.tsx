import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { JobStatus, Role, InventoryOverride } from '../types';
import { Button } from '../components/ui/Button';
import { StatusPill } from '../components/ui/StatusPill';
import { Modal } from '../components/ui/Modal';
import { getEffectiveInventoryValue, formatTime, t_dynamic, t_cleaner_note } from '../utils';
import { 
    MapPin, Clock, Camera, CheckCircle, AlertTriangle, 
    Upload, Play, Minus, Plus, Loader2, Wifi, Lock, ExternalLink,
    Send, Info, Key, FileText, CheckSquare, DollarSign, Image
} from 'lucide-react';

interface Props {
  jobId: string;
  onBack: () => void;
  viewMode?: boolean; // If true, report/read-only mode
}

const TABS = ['Info', 'Checklist', 'Media', 'Stock', 'Issues'];

export const JobExecution: React.FC<Props> = ({ jobId, onBack, viewMode = false }) => {
  const { jobs, updateJob, addInventoryOverride, addIssue, getProperty, currentUser, activeRole, t, language } = useApp();
  const [activeTab, setActiveTab] = useState('Info');
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [viewRefImage, setViewRefImage] = useState<string | null>(null);
  
  // Fetch latest job state
  const job = jobs.find(j => j.id === jobId);

  // Issue Form State
  const [issueText, setIssueText] = useState('');
  const [issueSeverity, setIssueSeverity] = useState<'LOW'|'MEDIUM'|'HIGH'>('LOW');

  // Media Mock State
  const [uploading, setUploading] = useState<string | null>(null);

  if (!job) return <div>Job not found</div>;

  const property = getProperty(job.propertyId);
  const isStarted = !!job.startedAt;
  const isEnded = !!job.endedAt;
  
  const handleStartJob = () => {
    updateJob(job.id, { startedAt: new Date().toISOString(), status: JobStatus.ACTIVE });
  };

  const handleEndJob = () => {
    updateJob(job.id, { 
      // If inspector is overriding, we keep the original endedAt or update it, but status changes
      endedAt: new Date().toISOString(), 
      status: activeRole === Role.INSPECTOR ? JobStatus.INSPECTED : JobStatus.REPORT_PENDING
    });
    onBack();
  };

  const handleSendReportClient = () => {
      updateJob(job.id, { status: JobStatus.REPORT_SENT });
      // In a real app this would email the client
      alert("Report sent to client!");
      onBack();
  };

  const handleSubmitReport = () => {
      updateJob(job.id, { status: JobStatus.PAYMENT_PENDING });
      onBack();
  };

  const toggleChecklist = (itemId: string) => {
    if (viewMode) return;
    const updatedChecklist = job.checklist.map(item => 
      item.id === itemId ? { ...item, isCompleted: !item.isCompleted } : item
    );
    updateJob(job.id, { checklist: updatedChecklist });
  };

  const uploadChecklistPhoto = (e: React.MouseEvent, itemId: string) => {
      e.stopPropagation();
      if(viewMode) return;
      // Mock upload
      const updatedChecklist = job.checklist.map(item => 
          item.id === itemId ? { ...item, uploadedPhotoUrl: 'mock_uploaded_url' } : item
      );
      updateJob(job.id, { checklist: updatedChecklist });
  };

  const handleInventoryChange = (itemId: string, delta: number) => {
    if (viewMode) return;
    const currentVal = getEffectiveInventoryValue(job.inventoryOverrides, itemId) || 0;
    const newVal = Math.max(0, currentVal + delta);
    const override: InventoryOverride = {
        id: Math.random().toString(36).substr(2, 9),
        jobId: job.id,
        itemId,
        value: newVal,
        role: activeRole,
        userId: currentUser.id,
        createdAt: new Date().toISOString()
    };
    addInventoryOverride(override);
  };

  const handleSaveIssue = () => {
      if(!issueText) return;
      addIssue(job.id, {
          id: Math.random().toString(36).substr(2, 9),
          text: issueText,
          severity: issueSeverity,
          createdAt: new Date().toISOString(),
          createdBy: currentUser.id
      });
      setIsIssueModalOpen(false);
      setIssueText('');
      setIssueSeverity('LOW');
  };

  const handleMockUpload = (field: 'beforeVideo' | 'afterVideo') => {
      if (viewMode) return;
      setUploading(field);
      setTimeout(() => {
          updateJob(job.id, {
              media: {
                  ...job.media,
                  [field]: `mock_url_${Date.now()}`
              }
          });
          setUploading(null);
      }, 1000);
  };

  // Checklist Filter Logic
  const displayChecklist = job.checklist.filter(item => {
      // Inspector jobs should show EVERYTHING (Cleaner + Inspector items)
      // If active role is Inspector OR if job status is INSPECTED/REPORT_PENDING/COMPLETED/etc we likely want to see all context
      if (activeRole === Role.INSPECTOR || job.status === JobStatus.INSPECTED) return true;
      // Cleaner sees only their items (where role is NOT Inspector)
      if (item.role === Role.INSPECTOR) return false;
      return true;
  });

  // Completion Logic
  const allChecklistDone = displayChecklist.every(i => i.isCompleted);
  // Inspector can complete if they have override power (REPORT_PENDING or ACTIVE) or if they started the job themselves
  const inspectorOverride = activeRole === Role.INSPECTOR && (job.status === JobStatus.REPORT_PENDING || job.status === JobStatus.ACTIVE);
  
  // Can complete if: (Started AND Not Ended AND Done) OR (Inspector Override AND Done)
  // For Cleaners: Allow updates if REPORT_PENDING (don't disable actions, just change button text)
  const canComplete = allChecklistDone && ((isStarted && !isEnded) || inspectorOverride);

  // Inspector "Send Report" button state
  const isInspected = job.status === JobStatus.INSPECTED;
  const isPending = job.status === JobStatus.REPORT_PENDING;

  // Allow Cleaner to edit even if REPORT_PENDING (viewMode is usually passed false from portal for active tasks)
  // If status is REPORT_PENDING and role is Cleaner, we effectively treat it as active for edits
  const isCleanerEditing = activeRole === Role.CLEANER && job.status === JobStatus.REPORT_PENDING && !viewMode;

  // Start Job Logic
  const todayStr = new Date().toISOString().split('T')[0];
  const isFutureJob = activeRole === Role.CLEANER && job.date > todayStr;
  const canStart = !isFutureJob;

  return (
    <div className="flex flex-col h-full space-y-4 animate-in slide-in-from-right duration-300">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <Button variant="ghost" size="sm" onClick={onBack}>← {t('back')}</Button>
        <div className="flex items-center gap-2">
            {viewMode && <span className="text-[10px] bg-accent/10 text-accent border border-accent/20 px-2 py-0.5 rounded font-mono tracking-widest">REPORT VIEW</span>}
            <StatusPill status={job.status} />
        </div>
      </div>

      <div className="glass-card rounded-xl p-4">
        <h2 className="text-xl font-bold text-white neon-text">{job.propertyName}</h2>
        <div className="flex flex-col md:flex-row md:items-center text-muted text-sm mt-2 space-y-1 md:space-y-0 md:space-x-4">
            <a 
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(job.propertyAddress)}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center hover:text-accent transition-colors"
            >
                <MapPin size={14} className="mr-1"/> {job.propertyAddress} <ExternalLink size={10} className="ml-1 opacity-50"/>
            </a>
            <span className="flex items-center"><Clock size={14} className="mr-1"/> {formatTime(job.startTimePlanned)} - {formatTime(job.dueTimePlanned)}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-white/5 p-1 rounded-lg overflow-x-auto border border-white/5">
        {TABS.map(tab => (
            <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all whitespace-nowrap ${activeTab === tab ? 'bg-accent text-black shadow-[0_0_15px_rgba(163,230,53,0.3)]' : 'text-muted hover:text-white hover:bg-white/5'}`}
            >
                {t(tab.toLowerCase() as any) || tab}
            </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto pb-24">
        {activeTab === 'Info' && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="glass-panel rounded-xl p-5">
                    <h3 className="text-lg font-semibold mb-3 text-accent">{t('info')}</h3>
                    <div className="grid grid-cols-2 gap-3 mb-4">
                        <div className="p-3 bg-white/5 rounded border border-white/10">
                            <div className="text-[10px] text-muted uppercase flex items-center mb-1"><Lock size={10} className="mr-1"/> {t('doorCode')}</div>
                            <div className="text-xl font-mono tracking-widest text-white">{property?.doorCode || 'N/A'}</div>
                        </div>
                         <div className="p-3 bg-white/5 rounded border border-white/10">
                            <div className="text-[10px] text-muted uppercase flex items-center mb-1"><Wifi size={10} className="mr-1"/> {t('wifi')}</div>
                            <div className="text-sm font-bold text-white truncate">{property?.wifiName || 'N/A'}</div>
                            <div className="text-xs font-mono text-muted">{property?.wifiPass}</div>
                        </div>
                         {/* Instructions & Inventory Side-by-Side */}
                         <div className="p-3 bg-white/5 rounded border border-white/10">
                            <div className="text-[10px] text-muted uppercase flex items-center mb-1"><FileText size={10} className="mr-1"/> Instructions</div>
                            <div className="text-sm text-white">{t_dynamic(property?.instructions || 'No entry instructions.', language)}</div>
                        </div>
                        <div className="p-3 bg-white/5 rounded border border-white/10">
                            <div className="text-[10px] text-muted uppercase flex items-center mb-1"><Key size={10} className="mr-1"/> {t('inventoryLocation')}</div>
                            <div className="text-sm text-white font-medium">{t_dynamic(property?.inventoryLocation || 'Not specified', language)}</div>
                            <div className="text-xs text-muted mt-1 flex items-center"><Info size={10} className="mr-1"/> {property?.inventoryAccess || 'No specific access info'}</div>
                        </div>
                    </div>
                    {/* Notes */}
                    <div className="space-y-2">
                        {property?.notesForCleaner && (
                            <div className="text-sm p-3 bg-blue-500/10 border border-blue-500/20 rounded text-blue-200">
                                <span className="font-bold block text-[10px] uppercase mb-1 tracking-wider">{t('cleanerNotes')}</span>
                                {t_cleaner_note(property.notesForCleaner)}
                            </div>
                        )}
                         {!viewMode && activeRole === Role.ADMIN && property?.notesPrivateAdmin && (
                            <div className="text-sm p-3 bg-red-500/10 border border-red-500/20 rounded text-red-200">
                                <span className="font-bold block text-[10px] uppercase mb-1 tracking-wider">{t('privateNotes')}</span>
                                {property.notesPrivateAdmin}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        )}

        {activeTab === 'Checklist' && (
            <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
                 {activeRole === Role.INSPECTOR && <div className="text-xs text-accent uppercase font-bold tracking-wider mb-2">{t('inspectorChecklist')}</div>}
                 {displayChecklist.map(item => (
                     <div key={item.id} 
                        className={`flex flex-col space-y-2 p-4 rounded-xl border transition-all ${!viewMode && 'cursor-pointer select-none'} ${item.isCompleted ? 'bg-accent/5 border-accent/30 shadow-[0_0_10px_rgba(163,230,53,0.05)]' : 'bg-white/5 border-white/10'} ${item.role === Role.INSPECTOR ? 'border-purple-500/30 bg-purple-500/5' : ''}`}
                        onClick={() => toggleChecklist(item.id)}
                     >
                        <div className="flex items-start space-x-3">
                            <div className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center transition-all ${item.isCompleted ? 'bg-accent border-accent text-black scale-110' : 'border-neutral-600 bg-black/50'}`}>
                                {item.isCompleted && <CheckCircle size={14} />}
                            </div>
                            <div className="flex-1">
                                <p className={`text-sm font-medium ${item.isCompleted ? 'text-neutral-400' : 'text-white'}`}>
                                    {t_dynamic(item.text, language)} 
                                    {item.role === Role.INSPECTOR && <span className="ml-2 text-[9px] bg-purple-500/20 text-purple-300 border border-purple-500/30 px-1 rounded uppercase tracking-wider">INSPECTOR</span>}
                                </p>
                            </div>
                        </div>

                        {/* Action Row */}
                        <div className="flex gap-2 pl-8">
                            {item.referenceImageUrl && (
                                <button onClick={(e) => { e.stopPropagation(); setViewRefImage(item.referenceImageUrl!); }} className="text-[10px] bg-white/10 px-2 py-1 rounded text-white flex items-center hover:bg-white/20">
                                    <Image size={12} className="mr-1"/> {t('viewRef')}
                                </button>
                            )}
                            <button onClick={(e) => uploadChecklistPhoto(e, item.id)} className={`text-[10px] px-2 py-1 rounded flex items-center ${item.uploadedPhotoUrl ? 'bg-green-500/20 text-green-400' : 'bg-white/10 text-white hover:bg-white/20'}`}>
                                <Camera size={12} className="mr-1"/> {item.uploadedPhotoUrl ? 'Photo Added' : t('uploadPhoto')}
                            </button>
                        </div>
                     </div>
                 ))}
                 {displayChecklist.length === 0 && <div className="text-muted text-center py-4">No checklist items.</div>}
            </div>
        )}

        {activeTab === 'Stock' && (
            <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="bg-blue-500/10 border border-blue-500/20 p-3 rounded-lg text-xs text-blue-300 mb-4 flex items-center">
                    <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mr-2 animate-pulse"></span>
                    {t('rolePriority')}
                </div>
                {property?.inventoryConfig.length === 0 && <div className="text-center text-muted py-4">No stock items configured for this property.</div>}
                {property?.inventoryConfig.map(item => {
                    const value = getEffectiveInventoryValue(job.inventoryOverrides, item.itemId) || 0;
                    return (
                        <div key={item.itemId} className="glass-panel p-4 rounded-xl flex items-center justify-between">
                            <div>
                                <div className="font-medium text-sm text-white">{t_dynamic(item.name, language)}</div>
                                <div className="text-xs text-muted">{item.unit}</div>
                            </div>
                            <div className="flex items-center space-x-4">
                                {!viewMode && (
                                    <button 
                                        onClick={() => handleInventoryChange(item.itemId, -1)}
                                        className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 active:bg-white/20 flex items-center justify-center text-accent transition-colors border border-white/10"
                                    >
                                        <Minus size={14} />
                                    </button>
                                )}
                                <span className="text-2xl font-mono font-bold w-8 text-center text-white">{value}</span>
                                {!viewMode && (
                                    <button 
                                        onClick={() => handleInventoryChange(item.itemId, 1)}
                                        className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 active:bg-white/20 flex items-center justify-center text-accent transition-colors border border-white/10"
                                    >
                                        <Plus size={14} />
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        )}
        
        {activeTab === 'Media' && (
             <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="grid grid-cols-2 gap-4">
                    <div 
                        onClick={() => handleMockUpload('beforeVideo')}
                        className={`aspect-video bg-black/20 border-2 border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center text-muted ${!viewMode && 'hover:border-accent hover:text-accent cursor-pointer active:scale-95'} transition-all group ${job.media.beforeVideo ? 'border-accent text-accent bg-accent/5' : ''}`}
                    >
                        {uploading === 'beforeVideo' ? <Loader2 className="animate-spin text-accent" size={32} /> : (
                            job.media.beforeVideo ? <CheckCircle size={32} /> : <Upload size={32} className="mb-2 group-hover:scale-110 transition-transform"/>
                        )}
                        <span className="text-xs font-medium mt-2">{t('beforeVideo')}</span>
                    </div>
                    <div 
                        onClick={() => handleMockUpload('afterVideo')}
                        className={`aspect-video bg-black/20 border-2 border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center text-muted ${!viewMode && 'hover:border-accent hover:text-accent cursor-pointer active:scale-95'} transition-all group ${job.media.afterVideo ? 'border-accent text-accent bg-accent/5' : ''}`}
                    >
                         {uploading === 'afterVideo' ? <Loader2 className="animate-spin text-accent" size={32} /> : (
                            job.media.afterVideo ? <CheckCircle size={32} /> : <Upload size={32} className="mb-2 group-hover:scale-110 transition-transform"/>
                        )}
                        <span className="text-xs font-medium mt-2">{t('afterVideo')}</span>
                    </div>
                </div>
             </div>
        )}

         {activeTab === 'Issues' && (
             <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                {!viewMode && (
                    <Button variant="outline" fullWidth className="border-dashed h-12" onClick={() => setIsIssueModalOpen(true)}>
                        <AlertTriangle size={16} className="mr-2"/> {t('reportIssue')}
                    </Button>
                )}
                
                {job.issues.length === 0 ? (
                    <div className="text-center text-muted text-sm py-10">
                        {t('noIssues')}
                    </div>
                ) : (
                    <div className="space-y-2">
                        {job.issues.map(issue => (
                            <div key={issue.id} className="p-3 bg-white/5 border border-white/10 rounded-lg flex justify-between items-start">
                                <div>
                                    <p className="text-sm text-white">{t_dynamic(issue.text, language)}</p>
                                    <span className="text-[10px] text-muted">{new Date(issue.createdAt).toLocaleTimeString()}</span>
                                </div>
                                <span className={`text-[9px] px-2 py-0.5 rounded font-bold uppercase ${issue.severity === 'HIGH' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-white/10 text-muted border border-white/10'}`}>
                                    {issue.severity}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
             </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="fixed bottom-4 left-4 right-4 md:left-[17rem] md:right-8 z-30">
          {!viewMode ? (
               // Active Job Mode (Cleaner/Inspector working)
               activeRole === Role.INSPECTOR && isInspected ? (
                   <Button variant="primary" fullWidth size="lg" onClick={handleSendReportClient} className="shadow-[0_0_30px_rgba(163,230,53,0.3)]">
                        <Send size={18} className="mr-2"/> {t('sendReportToClient')}
                   </Button>
               ) : (
                    !isStarted && !inspectorOverride ? (
                        <Button 
                            variant="primary" 
                            fullWidth 
                            size="lg" 
                            className="animate-in slide-in-from-bottom-5" 
                            onClick={handleStartJob}
                            disabled={!canStart}
                        >
                            {isFutureJob ? "Scheduled (Future)" : t('startJob')}
                        </Button>
                    ) : (
                        <Button 
                            variant={canComplete ? "primary" : "secondary"} 
                            fullWidth 
                            size="lg" 
                            onClick={handleEndJob}
                            disabled={!canComplete && !isCleanerEditing} // Allow Update if pending
                        >
                            {isCleanerEditing 
                                ? t('updateMission') 
                                : (canComplete 
                                    ? (activeRole === Role.INSPECTOR ? t('completeInspection') : t('completeMission')) 
                                    : "Complete Checklist & Media")
                            }
                        </Button>
                    )
               )
          ) : (
             // Review Mode Action: Submit to Client (Admin or Inspector if reviewing)
             (isPending || isInspected) && (activeRole === Role.ADMIN || activeRole === Role.INSPECTOR) && (
                 <Button variant="primary" fullWidth size="lg" onClick={handleSubmitReport} className="shadow-[0_0_30px_rgba(163,230,53,0.3)]">
                     <Send size={18} className="mr-2"/> {t('submitReport')}
                 </Button>
             )
          )}
      </div>

      {/* Issue Modal */}
      <Modal 
        isOpen={isIssueModalOpen} 
        onClose={() => setIsIssueModalOpen(false)} 
        title={t('addIssue')}
        footer={
            <>
                <Button variant="ghost" onClick={() => setIsIssueModalOpen(false)}>{t('cancel')}</Button>
                <Button onClick={handleSaveIssue}>{t('save')}</Button>
            </>
        }
      >
          <div className="space-y-4">
              <div>
                  <label className="text-xs text-muted block mb-1">{t('description')}</label>
                  <textarea 
                    className="w-full bg-black/40 border border-white/10 rounded p-2 text-sm text-white focus:border-accent outline-none" 
                    rows={3}
                    value={issueText}
                    onChange={(e) => setIssueText(e.target.value)}
                  />
              </div>
              <div>
                  <label className="text-xs text-muted block mb-1">{t('severity')}</label>
                  <div className="flex gap-2">
                      {(['LOW', 'MEDIUM', 'HIGH'] as const).map(sev => (
                          <button 
                            key={sev}
                            onClick={() => setIssueSeverity(sev)}
                            className={`flex-1 py-2 text-xs rounded border transition-colors ${issueSeverity === sev ? 'border-accent text-accent bg-accent/10' : 'border-white/10 text-muted'}`}
                          >
                              {t(sev.toLowerCase() as any)}
                          </button>
                      ))}
                  </div>
              </div>
          </div>
      </Modal>

      {/* Ref Image Modal */}
      <Modal isOpen={!!viewRefImage} onClose={() => setViewRefImage(null)} title="Reference Image">
          <div className="flex items-center justify-center p-4">
               {/* Mock image content */}
               <div className="w-full aspect-video bg-neutral-800 rounded flex items-center justify-center text-muted">
                   <Image size={48} />
                   <span className="ml-2">Reference Photo Content</span>
               </div>
          </div>
      </Modal>
    </div>
  );
};