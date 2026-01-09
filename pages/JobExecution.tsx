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
    <div className="flex flex-col space-y-4 ">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 sticky top-20 lg:top-0 z-40 bg-background/80 backdrop-blur-md py-2 -mx-4 px-4 lg:mx-0 lg:px-0">
        <Button variant="ghost" size="sm" onClick={onBack} className="hover:bg-white/10">
          <span className="flex items-center">← <span className="ml-1 hidden xs:inline">{t('back')}</span></span>
        </Button>
        <div className="flex items-center gap-2">
            {viewMode && <span className="text-[9px] bg-accent/20 text-accent border border-accent/30 px-2 py-1 rounded-full font-bold tracking-widest shadow-[0_0_10px_rgba(93,200,239,0.2)]">REPORT VIEW</span>}
            <StatusPill status={job.status} />
        </div>
      </div>

      <div className="glass-card rounded-2xl p-5 border-accent/10">
        <h2 className="text-2xl font-bold text-white neon-text leading-tight">{job.propertyName}</h2>
        <div className="flex flex-col gap-2 text-muted text-sm mt-3">
            <a 
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(job.propertyAddress)}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-start hover:text-accent transition-colors group"
            >
                <MapPin size={16} className="mr-2 mt-0.5 text-accent flex-shrink-0"/> 
                <span className="underline underline-offset-4 decoration-white/10 group-hover:decoration-accent/40">{job.propertyAddress}</span>
                <ExternalLink size={12} className="ml-2 mt-1 opacity-40"/>
            </a>
            <div className="flex items-center bg-white/5 rounded-lg px-3 py-2 w-fit border border-white/5">
                <Clock size={16} className="mr-2 text-accent"/> 
                <span className="font-medium text-white/90">{formatTime(job.startTimePlanned)} - {formatTime(job.dueTimePlanned)}</span>
            </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="relative -mx-4 px-4 lg:mx-0 lg:px-0 sticky top-[8.75rem] lg:top-[3.75rem] z-30 bg-background/50 backdrop-blur-sm py-2">
        <div className="overflow-x-auto scrollbar-hide">
          <div className="flex space-x-1 bg-white/5 p-1.5 rounded-xl border border-white/10 min-w-max shadow-inner">
              {TABS.map(tab => (
                  <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`flex-1 py-2.5 px-5 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${activeTab === tab ? 'bg-gradient-to-r from-accent-dark to-accent text-white shadow-lg shadow-accent/20' : 'text-muted hover:text-white hover:bg-white/5'}`}
                  >
                      {t(tab.toLowerCase() as any) || tab}
                  </button>
              ))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 pb-32">
        {activeTab === 'Info' && (
            <div className="space-y-4 ">
                <div className="glass-panel rounded-2xl p-6 border-white/5 shadow-xl">
                    <h3 className="text-sm font-bold mb-4 text-accent uppercase tracking-widest flex items-center">
                        <Info size={16} className="mr-2"/> {t('info')}
                    </h3>
                    <div className="grid grid-cols-1 xs:grid-cols-2 gap-4 mb-6">
                        <div className="p-4 bg-white/5 rounded-2xl border border-white/10 shadow-sm group hover:border-accent/30 transition-colors">
                            <div className="text-[10px] text-muted uppercase font-bold tracking-widest flex items-center mb-2">
                                <Lock size={12} className="mr-2 text-accent"/> {t('doorCode')}
                            </div>
                            <div className="text-2xl font-mono tracking-[0.2em] font-black text-white">{property?.doorCode || '----'}</div>
                        </div>
                         <div className="p-4 bg-white/5 rounded-2xl border border-white/10 shadow-sm group hover:border-accent/30 transition-colors">
                            <div className="text-[10px] text-muted uppercase font-bold tracking-widest flex items-center mb-2">
                                <Wifi size={12} className="mr-2 text-accent"/> {t('wifi')}
                            </div>
                            <div className="text-sm font-bold text-white truncate mb-0.5">{property?.wifiName || 'N/A'}</div>
                            <div className="text-[11px] font-mono text-muted/80 bg-black/30 px-2 py-0.5 rounded w-fit">{property?.wifiPass}</div>
                        </div>
                         {/* Instructions & Inventory */}
                         <div className="p-4 bg-white/5 rounded-2xl border border-white/10 shadow-sm col-span-1 xs:col-span-2">
                            <div className="text-[10px] text-muted uppercase font-bold tracking-widest flex items-center mb-2">
                                <FileText size={12} className="mr-2 text-accent"/> Instructions
                            </div>
                            <div className="text-sm text-white/90 leading-relaxed italic bg-accent/5 p-3 rounded-xl border border-accent/10">
                                "{t_dynamic(property?.instructions || 'No entry instructions.', language)}"
                            </div>
                        </div>
                        <div className="p-4 bg-white/5 rounded-2xl border border-white/10 shadow-sm col-span-1 xs:col-span-2">
                            <div className="text-[10px] text-muted uppercase font-bold tracking-widest flex items-center mb-2">
                                <Key size={12} className="mr-2 text-accent"/> {t('inventoryLocation')}
                            </div>
                            <div className="text-sm text-white font-bold mb-1">{t_dynamic(property?.inventoryLocation || 'Not specified', language)}</div>
                            <div className="text-xs text-muted/80 flex items-start leading-tight">
                                <Info size={12} className="mr-2 mt-0.5 flex-shrink-0"/> {property?.inventoryAccess || 'No specific access info'}
                            </div>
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
            <div className="space-y-4 ">
                 {activeRole === Role.INSPECTOR && (
                    <div className="flex items-center space-x-2 px-1 mb-2">
                        <div className="h-4 w-1 bg-accent rounded-full"></div>
                        <div className="text-xs text-accent uppercase font-black tracking-widest">{t('inspectorChecklist')}</div>
                    </div>
                 )}
                 {displayChecklist.map(item => (
                     <div key={item.id} 
                        className={`flex flex-col space-y-3 p-5 rounded-2xl border transition-all ${!viewMode && 'cursor-pointer select-none active:scale-[0.98]'} ${item.isCompleted ? 'bg-accent/10 border-accent/40 shadow-lg shadow-accent/5' : 'bg-white/5 border-white/10'} ${item.role === Role.INSPECTOR ? 'border-purple-500/40 bg-purple-500/10' : ''}`}
                        onClick={() => toggleChecklist(item.id)}
                     >
                        <div className="flex items-start space-x-4">
                            <div className={`mt-0.5 w-7 h-7 rounded-xl border-2 flex items-center justify-center transition-all flex-shrink-0 ${item.isCompleted ? 'bg-gradient-to-r from-accent-dark to-accent border-transparent text-white scale-110 shadow-lg shadow-accent/20' : 'border-white/10 bg-black/40'}`}>
                                {item.isCompleted && <CheckCircle size={18} strokeWidth={3} />}
                            </div>
                            <div className="flex-1">
                                <p className={`text-base font-bold leading-snug ${item.isCompleted ? 'text-white/60 line-through decoration-white/30' : 'text-white'}`}>
                                    {t_dynamic(item.text, language)} 
                                </p>
                                {item.role === Role.INSPECTOR && <span className="mt-2 inline-block text-[9px] bg-purple-500/30 text-purple-200 border border-purple-500/30 px-2 py-0.5 rounded-full font-black tracking-widest uppercase">INSPECTOR ITEM</span>}
                            </div>
                        </div>

                        {/* Action Row */}
                        <div className="flex gap-2 pl-11">
                            {item.referenceImageUrl && (
                                <button 
                                    onClick={(e) => { e.stopPropagation(); setViewRefImage(item.referenceImageUrl!); }} 
                                    className="text-[11px] font-bold bg-white/10 px-3 py-1.5 rounded-lg text-white flex items-center hover:bg-white/20 border border-white/5 transition-colors"
                                >
                                    <Image size={14} className="mr-2 text-accent"/> {t('viewRef')}
                                </button>
                            )}
                            <button 
                                onClick={(e) => uploadChecklistPhoto(e, item.id)} 
                                className={`text-[11px] font-bold px-3 py-1.5 rounded-lg flex items-center border transition-all ${item.uploadedPhotoUrl ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-white/10 text-white hover:bg-white/20 border-white/5'}`}
                            >
                                <Camera size={14} className="mr-2"/> {item.uploadedPhotoUrl ? 'Photo Added' : t('uploadPhoto')}
                            </button>
                        </div>
                     </div>
                 ))}
                 {displayChecklist.length === 0 && <div className="text-muted text-center py-12 bg-white/5 rounded-2xl border border-white/5 border-dashed">No checklist items.</div>}
            </div>
        )}

        {activeTab === 'Stock' && (
            <div className="space-y-4 ">
                <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-2xl text-xs text-blue-200 mb-2 flex items-center shadow-inner">
                    <Info size={16} className="mr-3 text-blue-400 flex-shrink-0" />
                    <p className="leading-tight">{t('rolePriority')}</p>
                </div>
                {property?.inventoryConfig.length === 0 && <div className="text-center text-muted py-12 bg-white/5 rounded-2xl border border-white/5 border-dashed">No stock items configured.</div>}
                {property?.inventoryConfig.map(item => {
                    const value = getEffectiveInventoryValue(job.inventoryOverrides, item.itemId) || 0;
                    return (
                        <div key={item.itemId} className="glass-panel p-5 rounded-2xl flex items-center justify-between border-white/10 shadow-lg">
                            <div className="flex-1 pr-4">
                                <div className="font-bold text-base text-white mb-0.5">{t_dynamic(item.name, language)}</div>
                                <div className="text-[10px] text-accent uppercase font-black tracking-widest bg-accent/5 w-fit px-2 py-0.5 rounded border border-accent/10">{item.unit}</div>
                            </div>
                            <div className="flex items-center space-x-5 bg-black/40 p-2 rounded-2xl border border-white/5">
                                {!viewMode && (
                                    <button 
                                        onClick={() => handleInventoryChange(item.itemId, -1)}
                                        className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 active:scale-90 flex items-center justify-center text-accent transition-all border border-white/10 shadow-sm"
                                    >
                                        <Minus size={18} strokeWidth={3} />
                                    </button>
                                )}
                                <span className="text-2xl font-mono font-black w-10 text-center text-white neon-text">{value}</span>
                                {!viewMode && (
                                    <button 
                                        onClick={() => handleInventoryChange(item.itemId, 1)}
                                        className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-dark to-accent hover:shadow-lg hover:shadow-accent/20 active:scale-90 flex items-center justify-center text-white transition-all shadow-sm"
                                    >
                                        <Plus size={18} strokeWidth={3} />
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        )}
        
        {activeTab === 'Media' && (
             <div className="space-y-4 ">
                <div className="grid grid-cols-1 xs:grid-cols-2 gap-4">
                    <div 
                        onClick={() => handleMockUpload('beforeVideo')}
                        className={`aspect-video bg-black/40 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center text-muted ${!viewMode && 'hover:border-accent hover:text-accent cursor-pointer active:scale-95'} transition-all group ${job.media.beforeVideo ? 'border-accent text-accent bg-accent/5' : ''} shadow-lg shadow-black/20`}
                    >
                        {uploading === 'beforeVideo' ? <Loader2 className="animate-spin text-accent" size={32} /> : (
                            job.media.beforeVideo ? <CheckCircle size={32} className="text-accent drop-shadow-[0_0_10px_rgba(93,200,239,0.5)]" /> : <Upload size={32} className="mb-2 group-hover:scale-110 transition-transform"/>
                        )}
                        <span className="text-sm font-bold mt-2 uppercase tracking-widest">{t('beforeVideo')}</span>
                        {job.media.beforeVideo && <span className="text-[10px] text-accent/60 font-mono mt-1">UPLOADED</span>}
                    </div>
                    <div 
                        onClick={() => handleMockUpload('afterVideo')}
                        className={`aspect-video bg-black/40 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center text-muted ${!viewMode && 'hover:border-accent hover:text-accent cursor-pointer active:scale-95'} transition-all group ${job.media.afterVideo ? 'border-accent text-accent bg-accent/5' : ''} shadow-lg shadow-black/20`}
                    >
                         {uploading === 'afterVideo' ? <Loader2 className="animate-spin text-accent" size={32} /> : (
                            job.media.afterVideo ? <CheckCircle size={32} className="text-accent drop-shadow-[0_0_10px_rgba(93,200,239,0.5)]" /> : <Upload size={32} className="mb-2 group-hover:scale-110 transition-transform"/>
                        )}
                        <span className="text-sm font-bold mt-2 uppercase tracking-widest">{t('afterVideo')}</span>
                        {job.media.afterVideo && <span className="text-[10px] text-accent/60 font-mono mt-1">UPLOADED</span>}
                    </div>
                </div>
             </div>
        )}

         {activeTab === 'Issues' && (
             <div className="space-y-4 ">
                {!viewMode && (
                    <Button variant="outline" fullWidth className="border-dashed h-16 rounded-2xl bg-white/5 border-white/20 hover:border-accent group" onClick={() => setIsIssueModalOpen(true)}>
                        <AlertTriangle size={20} className="mr-3 text-red-400 group-hover:scale-110 transition-transform"/> {t('reportIssue')}
                    </Button>
                )}
                
                {job.issues.length === 0 ? (
                    <div className="text-center text-muted text-sm py-16 bg-white/5 rounded-2xl border border-white/5 border-dashed">
                        {t('noIssues')}
                    </div>
                ) : (
                    <div className="space-y-3">
                        {job.issues.map(issue => (
                            <div key={issue.id} className="p-5 bg-white/5 border border-white/10 rounded-2xl flex justify-between items-start shadow-lg group hover:border-red-500/30 transition-colors">
                                <div className="flex-1 pr-4">
                                    <div className="flex items-center mb-1">
                                        <div className={`w-2 h-2 rounded-full mr-2 ${issue.severity === 'HIGH' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-muted'}`}></div>
                                        <p className="text-base font-bold text-white/90 leading-snug">{t_dynamic(issue.text, language)}</p>
                                    </div>
                                    <span className="text-[10px] text-muted font-mono ml-4 uppercase tracking-widest">{new Date(issue.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} • REPORTEE</span>
                                </div>
                                <span className={`text-[9px] px-2 py-1 rounded-full font-black uppercase tracking-widest flex-shrink-0 ${issue.severity === 'HIGH' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-white/10 text-muted border border-white/10'}`}>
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
      <div className="fixed bottom-0 left-0 right-0 p-6 pb-8 bg-gradient-to-t from-background via-background to-transparent z-40 ">
          {!viewMode ? (
               // Active Job Mode (Cleaner/Inspector working)
               activeRole === Role.INSPECTOR && isInspected ? (
                   <Button variant="primary" fullWidth size="lg" onClick={handleSendReportClient} className="shadow-[0_0_30px_rgba(93,200,239,0.4)] h-14 rounded-2xl text-base font-black tracking-widest uppercase">
                        <Send size={20} className="mr-3"/> {t('sendReportToClient')}
                   </Button>
               ) : (
                    !isStarted && !inspectorOverride ? (
                        <Button 
                            variant="primary" 
                            fullWidth 
                            size="lg" 
                            className="h-14 rounded-2xl text-base font-black tracking-widest uppercase shadow-[0_0_30px_rgba(93,200,239,0.4)]" 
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
                            className={`h-14 rounded-2xl text-base font-black tracking-widest uppercase transition-all duration-500 ${canComplete ? 'shadow-[0_0_30px_rgba(93,200,239,0.4)]' : 'opacity-80'}`}
                            onClick={handleEndJob}
                            disabled={!canComplete && !isCleanerEditing} // Allow Update if pending
                        >
                            {isCleanerEditing 
                                ? t('updateMission') 
                                : (canComplete 
                                    ? (activeRole === Role.INSPECTOR ? t('completeInspection') : t('completeMission')) 
                                    : "Finish Checklist & Media")
                            }
                        </Button>
                    )
               )
          ) : (
             // Review Mode Action: Submit to Client (Admin or Inspector if reviewing)
             (isPending || isInspected) && (activeRole === Role.ADMIN || activeRole === Role.INSPECTOR) && (
                 <Button variant="primary" fullWidth size="lg" onClick={handleSubmitReport} className="shadow-[0_0_30px_rgba(93,200,239,0.4)] h-14 rounded-2xl text-base font-black tracking-widest uppercase">
                     <Send size={20} className="mr-3"/> {t('submitReport')}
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