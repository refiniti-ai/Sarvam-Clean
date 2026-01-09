import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Job, JobStatus, Role, Property, Client, User, ChecklistItem } from '../types';
import { Button } from '../components/ui/Button';
import { StatusPill } from '../components/ui/StatusPill';
import { Modal } from '../components/ui/Modal';
import { formatDate, formatTime, TIMEZONES, parseLocalDate } from '../utils';
import { 
    User as UserIcon, Mail, Phone, Bell, Globe, 
    Calendar, Clock, MapPin, Plus, Edit2, 
    XCircle, Home, CheckCircle, BarChart2, TrendingUp, DollarSign,
    Trash, FileText, Download, Briefcase, Star, Users, Building, LifeBuoy, AlertCircle, RefreshCw, Info,
    Lock, Eye, EyeOff, LogOut, Shield, Loader2
} from 'lucide-react';
import { JobExecution } from './JobExecution';

// --- SETTINGS VIEW ---
export const SettingsView: React.FC = () => {
    const { currentUser, t, language, setLanguage, updateUser } = useApp();
    const { logout, updatePassword, isLoading: authLoading } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    
    // Notification preferences state
    const [notificationPrefs, setNotificationPrefs] = useState({
        pushEnabled: true,
        emailEnabled: true,
        jobAssignments: true,
        jobReminders: true,
        jobUpdates: true,
        paymentAlerts: true,
        scheduleChanges: true,
        systemAnnouncements: true,
    });
    
    // Profile state
    const [name, setName] = useState(currentUser.name);
    const [email, setEmail] = useState(currentUser.email);
    const [phone, setPhone] = useState(currentUser.phone);
    const [timezone, setTimezone] = useState(currentUser.timezone || 'America/Phoenix');

    // Password change state
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [passwordError, setPasswordError] = useState<string | null>(null);
    const [passwordSuccess, setPasswordSuccess] = useState(false);
    const [isChangingPassword, setIsChangingPassword] = useState(false);

    const handleSave = () => {
        updateUser(currentUser.id, { name, email, phone, timezone });
        setIsEditing(false);
    };

    const handleLogout = async () => {
        await logout();
    };

    const resetPasswordForm = () => {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setPasswordError(null);
        setPasswordSuccess(false);
        setShowCurrentPassword(false);
        setShowNewPassword(false);
    };

    const handlePasswordChange = async () => {
        setPasswordError(null);
        setPasswordSuccess(false);

        // Validation
        if (!currentPassword) {
            setPasswordError('Please enter your current password.');
            return;
        }
        if (!newPassword) {
            setPasswordError('Please enter a new password.');
            return;
        }
        if (newPassword.length < 6) {
            setPasswordError('New password must be at least 6 characters.');
            return;
        }
        if (newPassword !== confirmPassword) {
            setPasswordError('New passwords do not match.');
            return;
        }
        if (currentPassword === newPassword) {
            setPasswordError('New password must be different from current password.');
            return;
        }

        setIsChangingPassword(true);
        const result = await updatePassword(currentPassword, newPassword);
        setIsChangingPassword(false);

        if (result.success) {
            setPasswordSuccess(true);
            setTimeout(() => {
                setIsPasswordModalOpen(false);
                resetPasswordForm();
            }, 2000);
        } else {
            setPasswordError(result.error || 'Failed to change password.');
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6 pb-20">
            <h2 className="text-2xl sm:text-3xl font-black text-white neon-text mb-6 sm:mb-8">{t('settings')}</h2>
            
            {/* Profile Section */}
            <div className="glass-panel rounded-2xl p-5 sm:p-8 border-white/5 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-accent-dark to-accent"></div>
                <div className="flex justify-between items-center mb-6 sm:mb-8">
                    <h3 className="text-[10px] sm:text-sm font-black flex items-center text-accent uppercase tracking-[0.2em]">
                        <UserIcon className="mr-2 sm:mr-3" size={16}/> {t('profile')}
                    </h3>
                    <Button variant="ghost" size="sm" onClick={() => setIsEditing(!isEditing)} className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest px-3 sm:px-4 rounded-xl h-8 sm:h-9">
                        {isEditing ? t('cancel') : t('edit')}
                    </Button>
                </div>
                
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 mb-8 sm:mb-10 text-center sm:text-left">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-br from-accent-dark to-accent flex items-center justify-center text-3xl sm:text-4xl font-black text-white border-4 border-background shadow-2xl shadow-accent/20 rotate-3 group-hover:rotate-0 transition-transform duration-500">
                        {currentUser.name[0]}
                    </div>
                    <div className="flex-1 min-w-0 pt-1 sm:pt-2">
                        <div className="font-black text-xl sm:text-2xl text-white mb-1 leading-tight">{currentUser.name}</div>
                        <div className="text-[10px] text-accent font-black uppercase tracking-widest bg-accent/5 px-3 py-1 rounded-full border border-accent/10 w-fit mx-auto sm:ml-0">
                            {currentUser.roles.join(' • ')}
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:gap-6">
                    <div>
                        <label className="text-[9px] sm:text-[10px] text-muted font-black uppercase tracking-[0.2em] block mb-1.5 sm:mb-2 ml-1">{t('name')}</label>
                        <input 
                            type="text" 
                            value={name} 
                            onChange={(e) => setName(e.target.value)}
                            disabled={!isEditing} 
                            className={`w-full bg-black/40 border-2 ${isEditing ? 'border-accent shadow-lg shadow-accent/5' : 'border-white/5'} rounded-2xl p-3 sm:p-4 text-white outline-none font-bold text-sm transition-all focus:border-accent disabled:opacity-70`}
                        />
                    </div>
                    <div>
                        <label className="text-[9px] sm:text-[10px] text-muted font-black uppercase tracking-[0.2em] block mb-1.5 sm:mb-2 ml-1">{t('email')}</label>
                        <div className={`flex items-center bg-black/40 rounded-2xl border-2 ${isEditing ? 'border-accent shadow-lg shadow-accent/5' : 'border-white/5'} p-3 sm:p-4 transition-all`}>
                            <Mail size={16} className="mr-3 sm:mr-4 text-accent/60"/>
                            <input 
                                type="text" 
                                value={email} 
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={!isEditing} 
                                className={`bg-transparent text-white w-full outline-none font-bold text-sm disabled:opacity-70`}
                            />
                        </div>
                    </div>
                     <div>
                        <label className="text-[9px] sm:text-[10px] text-muted font-black uppercase tracking-[0.2em] block mb-1.5 sm:mb-2 ml-1">{t('phone')}</label>
                        <div className={`flex items-center bg-black/40 rounded-2xl border-2 ${isEditing ? 'border-accent shadow-lg shadow-accent/5' : 'border-white/5'} p-3 sm:p-4 transition-all`}>
                            <Phone size={16} className="mr-3 sm:mr-4 text-accent/60"/>
                            <input 
                                type="text" 
                                value={phone} 
                                onChange={(e) => setPhone(e.target.value)}
                                disabled={!isEditing} 
                                className={`bg-transparent text-white w-full outline-none font-bold text-sm disabled:opacity-70`}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="text-[9px] sm:text-[10px] text-muted font-black uppercase tracking-[0.2em] block mb-1.5 sm:mb-2 ml-1">Timezone</label>
                        <div className={`flex items-center bg-black/40 rounded-2xl border-2 ${isEditing ? 'border-accent shadow-lg shadow-accent/5' : 'border-white/5'} transition-all overflow-hidden`}>
                            <Globe size={16} className="ml-3 sm:ml-4 mr-3 sm:mr-4 text-accent/60"/>
                            <select 
                                className="w-full bg-transparent p-3 sm:p-4 text-white outline-none font-bold text-sm disabled:opacity-50 appearance-none"
                                value={timezone}
                                onChange={(e) => setTimezone(e.target.value)}
                                disabled={!isEditing}
                            >
                                {TIMEZONES.map(tz => (
                                    <option key={tz} value={tz} className="bg-background-light">{tz}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>
                {isEditing && (
                    <div className="mt-6 sm:mt-8">
                        <Button fullWidth onClick={handleSave} className="h-12 sm:h-14 rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl shadow-accent/20">{t('saveChanges')}</Button>
                    </div>
                )}
            </div>

            {/* Security Section */}
            <div className="glass-panel rounded-2xl p-5 sm:p-8 border-white/5 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-accent-dark to-accent"></div>
                <h3 className="text-[10px] sm:text-sm font-black mb-6 text-accent uppercase tracking-[0.2em] flex items-center">
                    <Shield className="mr-2 sm:mr-3" size={16}/> Security
                </h3>
                
                <div className="space-y-4">
                    {/* Change Password */}
                    <div 
                        onClick={() => {
                            resetPasswordForm();
                            setIsPasswordModalOpen(true);
                        }}
                        className="flex items-center justify-between p-4 sm:p-5 bg-white/5 rounded-2xl border border-white/5 hover:border-accent/30 hover:bg-white/10 cursor-pointer transition-all duration-300 group"
                    >
                        <div className="flex items-center">
                            <div className="p-2.5 sm:p-3 bg-accent/10 rounded-xl mr-4 text-accent group-hover:bg-accent/20 transition-colors">
                                <Lock size={18} />
                            </div>
                            <div>
                                <div className="text-sm sm:text-base font-bold text-white">Change Password</div>
                                <div className="text-[10px] sm:text-xs text-muted mt-0.5">Update your account password</div>
                            </div>
                        </div>
                        <div className="text-accent/50 group-hover:text-accent transition-colors">
                            →
                        </div>
                    </div>

                    {/* Sign Out */}
                    <div 
                        onClick={handleLogout}
                        className="flex items-center justify-between p-4 sm:p-5 bg-red-500/5 rounded-2xl border border-red-500/10 hover:border-red-500/30 hover:bg-red-500/10 cursor-pointer transition-all duration-300 group"
                    >
                        <div className="flex items-center">
                            <div className="p-2.5 sm:p-3 bg-red-500/10 rounded-xl mr-4 text-red-400 group-hover:bg-red-500/20 transition-colors">
                                <LogOut size={18} />
                            </div>
                            <div>
                                <div className="text-sm sm:text-base font-bold text-red-400">Sign Out</div>
                                <div className="text-[10px] sm:text-xs text-red-400/60 mt-0.5">Log out of your account</div>
                            </div>
                        </div>
                        <div className="text-red-400/50 group-hover:text-red-400 transition-colors">
                            →
                        </div>
                    </div>
                </div>
            </div>

            {/* Notification Settings */}
            <div className="glass-panel rounded-2xl p-5 sm:p-8 border-white/5 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-accent-dark to-accent"></div>
                <h3 className="text-[10px] sm:text-sm font-black mb-6 text-accent uppercase tracking-[0.2em] flex items-center">
                    <Bell className="mr-2 sm:mr-3" size={16}/> {t('notifications')}
                </h3>
                
                {/* Notification Channels */}
                <div className="mb-6">
                    <p className="text-[10px] text-muted font-bold uppercase tracking-wider mb-4 ml-1">Notification Channels</p>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 sm:p-4 bg-white/5 rounded-2xl border border-white/5">
                            <div className="flex items-center text-xs sm:text-sm font-bold text-white/90">
                                <div className="p-1.5 sm:p-2 bg-accent/10 rounded-lg mr-3 sm:mr-4 text-accent"><Bell size={16}/></div>
                                Push Notifications
                            </div>
                            <div 
                                onClick={() => setNotificationPrefs(prev => ({ ...prev, pushEnabled: !prev.pushEnabled }))}
                                className={`w-12 sm:w-14 h-7 sm:h-8 rounded-full p-1 cursor-pointer transition-all duration-300 ${notificationPrefs.pushEnabled ? 'bg-gradient-to-r from-accent-dark to-accent shadow-[0_0_15px_rgba(93,200,239,0.5)]' : 'bg-white/10'}`}
                            >
                                <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white shadow-xl transition-transform duration-300 ${notificationPrefs.pushEnabled ? 'translate-x-5 sm:translate-x-6' : ''}`}></div>
                            </div>
                        </div>
                        <div className="flex items-center justify-between p-3 sm:p-4 bg-white/5 rounded-2xl border border-white/5">
                            <div className="flex items-center text-xs sm:text-sm font-bold text-white/90">
                                <div className="p-1.5 sm:p-2 bg-accent/10 rounded-lg mr-3 sm:mr-4 text-accent"><Mail size={16}/></div>
                                Email Notifications
                            </div>
                            <div 
                                onClick={() => setNotificationPrefs(prev => ({ ...prev, emailEnabled: !prev.emailEnabled }))}
                                className={`w-12 sm:w-14 h-7 sm:h-8 rounded-full p-1 cursor-pointer transition-all duration-300 ${notificationPrefs.emailEnabled ? 'bg-gradient-to-r from-accent-dark to-accent shadow-[0_0_15px_rgba(93,200,239,0.5)]' : 'bg-white/10'}`}
                            >
                                <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white shadow-xl transition-transform duration-300 ${notificationPrefs.emailEnabled ? 'translate-x-5 sm:translate-x-6' : ''}`}></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Notification Types */}
                <div>
                    <p className="text-[10px] text-muted font-bold uppercase tracking-wider mb-4 ml-1">Notification Types</p>
                    <div className="space-y-2">
                        {[
                            { key: 'jobAssignments', label: 'Job Assignments', desc: 'When you are assigned to a new job' },
                            { key: 'jobReminders', label: 'Job Reminders', desc: 'Reminders before scheduled jobs' },
                            { key: 'jobUpdates', label: 'Job Updates', desc: 'Status changes and updates on your jobs' },
                            { key: 'paymentAlerts', label: 'Payment Alerts', desc: 'Payment confirmations and payout notifications' },
                            { key: 'scheduleChanges', label: 'Schedule Changes', desc: 'Rescheduling and cancellation notices' },
                            { key: 'systemAnnouncements', label: 'System Announcements', desc: 'Important updates and maintenance alerts' },
                        ].map(item => (
                            <div 
                                key={item.key}
                                onClick={() => setNotificationPrefs(prev => ({ ...prev, [item.key]: !prev[item.key as keyof typeof prev] }))}
                                className={`flex items-center justify-between p-3 sm:p-4 rounded-xl border cursor-pointer transition-all duration-300 ${
                                    notificationPrefs[item.key as keyof typeof notificationPrefs] 
                                        ? 'bg-accent/5 border-accent/20 hover:bg-accent/10' 
                                        : 'bg-white/5 border-white/5 hover:bg-white/10'
                                }`}
                            >
                                <div className="flex-1 min-w-0 mr-4">
                                    <div className={`text-xs sm:text-sm font-bold ${notificationPrefs[item.key as keyof typeof notificationPrefs] ? 'text-white' : 'text-muted'}`}>
                                        {item.label}
                                    </div>
                                    <div className="text-[10px] text-muted/60 mt-0.5 truncate">{item.desc}</div>
                                </div>
                                <div className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center transition-all ${
                                    notificationPrefs[item.key as keyof typeof notificationPrefs]
                                        ? 'bg-accent border-accent'
                                        : 'border-white/20'
                                }`}>
                                    {notificationPrefs[item.key as keyof typeof notificationPrefs] && (
                                        <CheckCircle size={12} className="text-white" />
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Appearance & Language */}
            <div className="glass-panel rounded-2xl p-5 sm:p-8 border-white/5 shadow-2xl">
                <h3 className="text-[10px] sm:text-sm font-black mb-4 sm:mb-6 text-white uppercase tracking-[0.2em]">{t('appearance')}</h3>
                <div className="space-y-4 sm:space-y-6">
                    <div className="flex items-center justify-between p-3 sm:p-4 bg-white/5 rounded-2xl border border-white/5">
                        <div className="flex items-center text-xs sm:text-sm font-bold text-white/90">
                            <div className="p-1.5 sm:p-2 bg-accent/10 rounded-lg mr-3 sm:mr-4 text-accent"><Globe size={16}/></div>
                            {t('language')}
                        </div>
                        <div className="flex space-x-1 bg-black/40 rounded-xl p-1 border border-white/10">
                             <button 
                                onClick={() => setLanguage('en')} 
                                className={`text-[9px] sm:text-[10px] font-black uppercase tracking-widest px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg transition-all ${language === 'en' ? 'bg-gradient-to-r from-accent-dark to-accent text-white shadow-lg' : 'text-muted hover:text-white'}`}
                            >EN</button>
                            <button 
                                onClick={() => setLanguage('es')} 
                                className={`text-[9px] sm:text-[10px] font-black uppercase tracking-widest px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg transition-all ${language === 'es' ? 'bg-gradient-to-r from-accent-dark to-accent text-white shadow-lg' : 'text-muted hover:text-white'}`}
                            >ES</button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Password Change Modal */}
            <Modal 
                isOpen={isPasswordModalOpen} 
                onClose={() => {
                    setIsPasswordModalOpen(false);
                    resetPasswordForm();
                }} 
                title="Change Password"
            >
                <div className="space-y-5">
                    {/* Success Message */}
                    {passwordSuccess && (
                        <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-2xl flex items-center gap-3">
                            <CheckCircle size={20} className="text-green-400" />
                            <div>
                                <p className="text-green-400 font-bold text-sm">Password changed successfully!</p>
                                <p className="text-green-400/70 text-xs mt-0.5">Closing this dialog...</p>
                            </div>
                        </div>
                    )}

                    {/* Error Message */}
                    {passwordError && !passwordSuccess && (
                        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3">
                            <AlertCircle size={20} className="text-red-400" />
                            <p className="text-red-400 font-medium text-sm">{passwordError}</p>
                        </div>
                    )}

                    {!passwordSuccess && (
                        <>
                            {/* Current Password */}
                            <div>
                                <label className="text-[10px] text-muted font-black uppercase tracking-[0.2em] block mb-2 ml-1">
                                    Current Password
                                </label>
                                <div className="relative">
                                    <input 
                                        type={showCurrentPassword ? 'text' : 'password'}
                                        value={currentPassword}
                                        onChange={(e) => setCurrentPassword(e.target.value)}
                                        className="w-full bg-black/40 border-2 border-white/10 rounded-2xl p-4 pr-12 text-white outline-none font-medium transition-all focus:border-accent"
                                        placeholder="Enter current password"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-white transition-colors"
                                    >
                                        {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            {/* New Password */}
                            <div>
                                <label className="text-[10px] text-muted font-black uppercase tracking-[0.2em] block mb-2 ml-1">
                                    New Password
                                </label>
                                <div className="relative">
                                    <input 
                                        type={showNewPassword ? 'text' : 'password'}
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        className="w-full bg-black/40 border-2 border-white/10 rounded-2xl p-4 pr-12 text-white outline-none font-medium transition-all focus:border-accent"
                                        placeholder="Enter new password (min 6 characters)"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-white transition-colors"
                                    >
                                        {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            {/* Confirm New Password */}
                            <div>
                                <label className="text-[10px] text-muted font-black uppercase tracking-[0.2em] block mb-2 ml-1">
                                    Confirm New Password
                                </label>
                                <input 
                                    type={showNewPassword ? 'text' : 'password'}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="w-full bg-black/40 border-2 border-white/10 rounded-2xl p-4 text-white outline-none font-medium transition-all focus:border-accent"
                                    placeholder="Re-enter new password"
                                />
                            </div>

                            {/* Password Requirements */}
                            <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                                <p className="text-[10px] text-muted font-bold uppercase tracking-wider mb-2">Password Requirements:</p>
                                <ul className="text-[11px] text-muted/80 space-y-1">
                                    <li className={`flex items-center gap-2 ${newPassword.length >= 6 ? 'text-green-400' : ''}`}>
                                        {newPassword.length >= 6 ? <CheckCircle size={12} /> : <span className="w-3 h-3 rounded-full border border-muted/30" />}
                                        At least 6 characters
                                    </li>
                                    <li className={`flex items-center gap-2 ${newPassword === confirmPassword && newPassword !== '' ? 'text-green-400' : ''}`}>
                                        {newPassword === confirmPassword && newPassword !== '' ? <CheckCircle size={12} /> : <span className="w-3 h-3 rounded-full border border-muted/30" />}
                                        Passwords match
                                    </li>
                                </ul>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3 pt-2">
                                <Button 
                                    variant="secondary" 
                                    onClick={() => {
                                        setIsPasswordModalOpen(false);
                                        resetPasswordForm();
                                    }}
                                    className="flex-1"
                                >
                                    Cancel
                                </Button>
                                <Button 
                                    onClick={handlePasswordChange}
                                    disabled={isChangingPassword}
                                    className="flex-1"
                                >
                                    {isChangingPassword ? (
                                        <>
                                            <Loader2 size={16} className="animate-spin mr-2" />
                                            Updating...
                                        </>
                                    ) : (
                                        'Update Password'
                                    )}
                                </Button>
                            </div>
                        </>
                    )}
                </div>
            </Modal>
        </div>
    );
};

// --- WORKER PAYOUTS VIEW (Shared for Cleaner/Inspector) ---
export const WorkerPayoutsView: React.FC = () => {
    const { jobs, currentUser, activeRole, t } = useApp();

    // Filter relevant jobs
    const myJobs = jobs.filter(j => {
        if (activeRole === Role.CLEANER) return j.assignedCleanerId === currentUser.id;
        if (activeRole === Role.INSPECTOR) return j.assignedInspectorId === currentUser.id;
        return false;
    });

    const completedJobs = myJobs.filter(j => 
        j.status === JobStatus.COMPLETED || 
        j.status === JobStatus.INSPECTED || 
        j.status === JobStatus.PAYMENT_PENDING
    );

    // Get payout amount based on role
    const getPayoutAmount = (job: Job) => {
        if (activeRole === Role.CLEANER) return job.payoutAmount;
        if (activeRole === Role.INSPECTOR) return job.inspectorPayoutAmount || 0;
        return 0;
    };

    // Check if paid based on role
    const isPaid = (job: Job) => {
        if (activeRole === Role.CLEANER) return job.isCleanerPaid;
        if (activeRole === Role.INSPECTOR) return job.isInspectorPaid;
        return false;
    };

    const totalPaid = completedJobs.reduce((sum, j) => {
        if (isPaid(j)) return sum + getPayoutAmount(j);
        return sum;
    }, 0);

    const totalJobs = completedJobs.length;

    return (
        <div className="space-y-6 ">
            <h2 className="text-2xl font-bold neon-text">{t('payoutsDashboard')}</h2>
            
            <div className="grid grid-cols-2 gap-4">
                <div className="glass-panel p-4 rounded-xl">
                    <div className="text-[10px] text-muted uppercase tracking-wider">{t('totalPaid')}</div>
                    <div className="text-2xl font-bold text-accent">${totalPaid}</div>
                </div>
                <div className="glass-panel p-4 rounded-xl">
                    <div className="text-[10px] text-muted uppercase tracking-wider">{activeRole === Role.CLEANER ? t('cleans') : 'Inspections'}</div>
                    <div className="text-2xl font-bold text-white">{totalJobs}</div>
                </div>
            </div>

            <div className="glass-panel rounded-xl overflow-hidden border border-white/10">
                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left text-sm min-w-[500px]">
                        <thead className="bg-white/5 text-muted uppercase text-[10px] tracking-wider">
                            <tr>
                                <th className="p-4">{t('date')}</th>
                                <th className="p-4">{t('propertyName')}</th>
                                <th className="p-4 text-right">Amount</th>
                                <th className="p-4 text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {completedJobs.map(j => (
                                <tr key={j.id} className="hover:bg-white/5 transition-colors">
                                    <td className="p-4 text-white whitespace-nowrap">{formatDate(j.date)}</td>
                                    <td className="p-4 text-muted">{j.propertyName}</td>
                                    <td className="p-4 text-right font-mono text-white">${getPayoutAmount(j)}</td>
                                    <td className="p-4 text-center">
                                        {isPaid(j) ? (
                                            <span className="text-green-400 text-[10px] font-bold border border-green-500/30 px-2 py-1 rounded bg-green-500/10">PAID</span>
                                        ) : (
                                            <span className="text-orange-400 text-[10px] font-bold border border-orange-500/30 px-2 py-1 rounded bg-orange-500/10">PENDING</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Cards */}
                <div className="md:hidden divide-y divide-white/5">
                    {completedJobs.map(j => (
                        <div key={j.id} className="p-4 space-y-3">
                            <div className="flex justify-between items-start">
                                <div>
                                    <div className="text-white font-bold">{j.propertyName}</div>
                                    <div className="text-xs text-muted">{formatDate(j.date)}</div>
                                </div>
                                <div className="text-right">
                                    <div className="text-lg font-bold text-white">${getPayoutAmount(j)}</div>
                                    {isPaid(j) ? (
                                        <span className="text-green-400 text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-green-500/10 border border-green-500/20">PAID</span>
                                    ) : (
                                        <span className="text-orange-400 text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-orange-500/10 border border-orange-500/20">PENDING</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                {completedJobs.length === 0 && <div className="p-8 text-center text-muted">No payout history available.</div>}
            </div>
        </div>
    );
};

// --- TEAM VIEW (Admin) ---
export const TeamView: React.FC = () => {
    const { t, users, updateUser, addClient, deleteUser } = useApp();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);

    const [formData, setFormData] = useState({ name: '', email: '', phone: '', roles: [] as Role[] });

    const openEdit = (user: User) => {
        setSelectedUser(user);
        setFormData({ name: user.name, email: user.email, phone: user.phone, roles: user.roles });
        setIsModalOpen(true);
    };

    const openAdd = () => {
        setSelectedUser(null);
        setFormData({ name: '', email: '', phone: '', roles: [Role.CLEANER] });
        setIsModalOpen(true);
    };

    const handleSave = () => {
        if (selectedUser) {
            updateUser(selectedUser.id, formData);
        } else {
             // In a real app, we would call addUser here
             console.log("Adding user", formData);
        }
        setIsModalOpen(false);
    };

    const toggleRole = (role: Role) => {
        if (formData.roles.includes(role)) {
            setFormData({ ...formData, roles: formData.roles.filter(r => r !== role) });
        } else {
            setFormData({ ...formData, roles: [...formData.roles, role] });
        }
    };

    return (
        <div className="space-y-6 ">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold neon-text">{t('teamTitle')}</h2>
                <Button onClick={openAdd}><Plus size={16} className="mr-2"/> {t('addMember')}</Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {users.filter(u => !u.roles.includes(Role.CLIENT)).map(user => (
                    <div key={user.id} className="glass-card p-5 rounded-xl flex items-center justify-between group">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center font-bold text-accent text-lg border border-white/10">
                                {user.name[0]}
                            </div>
                            <div>
                                <div className="font-bold text-lg text-white">{user.name}</div>
                                <div className="text-xs text-muted mb-1">{user.email} • {user.phone}</div>
                                <div className="text-sm text-muted flex gap-2">
                                    {user.roles.map(r => (
                                        <span key={r} className="bg-white/10 px-2 py-0.5 rounded text-[10px] border border-white/10 text-white">{r}</span>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <Button variant="ghost" size="sm" onClick={() => openEdit(user)} className="md:opacity-0 group-hover:opacity-100 transition-opacity"><Edit2 size={16}/></Button>
                    </div>
                ))}
            </div>

             <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={selectedUser ? "Edit Member" : "Add Member"} footer={<Button fullWidth onClick={handleSave}>{t('save')}</Button>}>
                <div className="space-y-4">
                     <div>
                        <label className="text-xs text-muted block mb-1">{t('name')}</label>
                        <input className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                    </div>
                    <div>
                        <label className="text-xs text-muted block mb-1">{t('email')}</label>
                        <input className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                    </div>
                    <div>
                        <label className="text-xs text-muted block mb-1">{t('phone')}</label>
                        <input className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                    </div>
                    <div>
                        <label className="text-xs text-muted block mb-1">Roles</label>
                        <div className="flex gap-2">
                            {[Role.CLEANER, Role.INSPECTOR, Role.ADMIN].map(role => (
                                <button
                                    key={role}
                                    onClick={() => toggleRole(role)}
                                    className={`flex-1 py-2 text-xs rounded border transition-colors ${formData.roles.includes(role) ? 'bg-gradient-to-r from-accent-dark to-accent text-white font-bold border-accent' : 'bg-white/5 text-muted border-white/10'}`}
                                >
                                    {role}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
             </Modal>
        </div>
    );
};

// --- CLIENTS VIEW ---
export const ClientsView: React.FC = () => {
    const { t, clients, addClient, updateClient } = useApp();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState<Partial<Client>>({ name: '', email: '', phone: '' });

    const openEdit = (client: Client) => {
        setEditingId(client.id);
        setFormData({ name: client.name, email: client.email, phone: client.phone });
        setIsModalOpen(true);
    };

    const openAdd = () => {
        setEditingId(null);
        setFormData({ name: '', email: '', phone: '' });
        setIsModalOpen(true);
    };

    const handleSave = () => {
        if (editingId) {
            updateClient(editingId, formData);
        } else {
            addClient({ ...formData, id: `c-${Date.now()}` } as Client);
        }
        setIsModalOpen(false);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-white">{t('clientsTitle')}</h2>
                <Button onClick={openAdd}><Plus size={16} className="mr-2"/> {t('addClient')}</Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {clients.map(client => (
                    <div key={client.id} className="glass-card p-5 rounded-xl group relative">
                        <div className="absolute top-4 right-4">
                            <Button variant="ghost" size="sm" onClick={() => openEdit(client)} className="md:opacity-0 group-hover:opacity-100 transition-opacity">
                                <Edit2 size={16} />
                            </Button>
                        </div>
                        <h3 className="font-bold text-lg text-white">{client.name}</h3>
                        <div className="text-sm text-muted">{client.email}</div>
                        <div className="text-sm text-muted">{client.phone}</div>
                    </div>
                ))}
            </div>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? "Edit Client" : t('addClient')} footer={<Button fullWidth onClick={handleSave}>{t('save')}</Button>}>
                <div className="space-y-4">
                     <div>
                        <label className="text-xs text-muted block mb-1">{t('name')}</label>
                        <input className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                    </div>
                    <div>
                        <label className="text-xs text-muted block mb-1">{t('email')}</label>
                        <input className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                    </div>
                    <div>
                        <label className="text-xs text-muted block mb-1">{t('phone')}</label>
                        <input className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                    </div>
                </div>
             </Modal>
        </div>
    );
};

// --- PROPERTIES VIEW (Admin/Client) ---
export const PropertiesView: React.FC = () => {
    const { t, properties, clients, addProperty, updateProperty, activeRole, currentUser } = useApp();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'DETAILS'|'CHECKLIST'|'STOCK'|'PAYOUTS'>('DETAILS');
    
    // Form State
    const [formData, setFormData] = useState<Partial<Property>>({
        name: '', address: '', clientId: '', bedrooms: 0, bathrooms: 0, bedsCount: 0, bedTypes: '',
        isPetFriendly: false, hasPool: false, hasPatio: false, notesForCleaner: '', notesPrivateAdmin: '',
        doorCode: '', wifiName: '', wifiPass: '', instructions: '', listingUrl: '', icalUrl: '', inventoryLocation: '', inventoryAccess: '',
        customChecklist: [], inventoryConfig: [], status: 'ACTIVE', defaultClientPay: 150, defaultCleanerPay: 100, defaultInspectorPay: 50
    });

    const resetForm = () => {
        setFormData({
            name: '', address: '', clientId: activeRole === Role.CLIENT ? currentUser.id : '', bedrooms: 0, bathrooms: 0, bedsCount: 0, bedTypes: '',
            isPetFriendly: false, hasPool: false, hasPatio: false, notesForCleaner: '', notesPrivateAdmin: '',
            doorCode: '', wifiName: '', wifiPass: '', instructions: '', listingUrl: '', icalUrl: '', inventoryLocation: '', inventoryAccess: '',
            customChecklist: [], inventoryConfig: [], status: activeRole === Role.CLIENT ? 'PENDING' : 'ACTIVE', defaultClientPay: 150, defaultCleanerPay: 100, defaultInspectorPay: 50
        });
        setEditingId(null);
        setActiveTab('DETAILS');
    };

    const handleSave = () => {
        if (editingId) {
            updateProperty(editingId, formData);
        } else {
            addProperty({ ...formData, id: `p-${Date.now()}` } as Property);
        }
        setIsModalOpen(false);
        resetForm();
    };

    const handleEdit = (p: Property) => {
        setFormData(p);
        setEditingId(p.id);
        setIsModalOpen(true);
    };

    const handleOpenAdd = () => {
        resetForm();
        setIsModalOpen(true);
    };

    // Helper to add checklist item
    const addChecklistItem = () => {
        const newItem: ChecklistItem = { id: `ci-${Date.now()}`, text: '', requiresPhoto: false, requiresVideo: false, isCompleted: false };
        setFormData({...formData, customChecklist: [...(formData.customChecklist || []), newItem]});
    };

    const updateChecklistItem = (id: string, updates: Partial<ChecklistItem>) => {
        setFormData({
            ...formData, 
            customChecklist: formData.customChecklist?.map(i => i.id === id ? {...i, ...updates} : i)
        });
    };

    // Helper for stock
    const addStockItem = () => {
        const newItem = { itemId: `inv-${Date.now()}`, name: '', unit: '' };
        setFormData({ ...formData, inventoryConfig: [...(formData.inventoryConfig || []), newItem] });
    };

    const updateStockItem = (id: string, field: 'name' | 'unit', val: string) => {
         setFormData({
            ...formData,
            inventoryConfig: formData.inventoryConfig?.map(i => i.itemId === id ? { ...i, [field]: val } : i)
         });
    };

    const removeStockItem = (id: string) => {
        setFormData({
            ...formData,
            inventoryConfig: formData.inventoryConfig?.filter(i => i.itemId !== id)
        });
    };
    
    const handleApprove = (p: Property) => {
        updateProperty(p.id, { status: 'ACTIVE' });
    };

    // Filter properties for Client
    const displayProperties = activeRole === Role.CLIENT 
        ? properties.filter(p => p.clientId === currentUser.id)
        : properties.filter(p => p.status !== 'PENDING');
        
    const pendingProperties = activeRole === Role.ADMIN ? properties.filter(p => p.status === 'PENDING') : [];

    return (
        <div className="space-y-8 pb-20">
             <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                <h2 className="text-3xl font-black text-white neon-text">{t('propertiesTitle')}</h2>
                <Button onClick={handleOpenAdd} className="w-full sm:w-auto h-12 rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl shadow-accent/20"><Plus size={18} className="mr-3"/> {activeRole === Role.CLIENT ? t('requestAddProperty') : t('addProperty')}</Button>
            </div>
            
            {/* Admin: Pending Requests */}
            {activeRole === Role.ADMIN && pendingProperties.length > 0 && (
                 <div className="mb-10">
                    <h3 className="text-xs font-black text-accent mb-4 flex items-center uppercase tracking-[0.2em]">
                        <AlertCircle size={18} className="mr-3"/> {t('pendingPropertyRequests')}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {pendingProperties.map(p => (
                             <div key={p.id} className="bg-accent/5 border-2 border-accent/20 p-6 rounded-3xl flex flex-col sm:flex-row justify-between items-center gap-6 group hover:border-accent/40 transition-all shadow-xl shadow-accent/5">
                                 <div className="text-center sm:text-left min-w-0 flex-1">
                                     <div className="font-black text-xl text-white mb-1 truncate">{p.name}</div>
                                     <div className="text-xs text-muted font-medium mb-3">{p.address}</div>
                                     <div className="text-[10px] text-accent font-black uppercase tracking-widest bg-accent/10 px-3 py-1 rounded-full w-fit mx-auto sm:ml-0">By: {clients.find(c => c.id === p.clientId)?.name}</div>
                                 </div>
                                 <div className="flex gap-3 w-full sm:w-auto">
                                     <Button size="sm" variant="outline" className="flex-1 sm:flex-none h-10 px-5 rounded-xl font-black uppercase text-[10px]" onClick={() => handleEdit(p)}>{t('review')}</Button>
                                     <Button size="sm" variant="primary" className="flex-1 sm:flex-none h-10 px-5 rounded-xl font-black uppercase text-[10px]" onClick={() => handleApprove(p)}>{t('approve')}</Button>
                                 </div>
                             </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {displayProperties.map(p => (
                    <div key={p.id} className="glass-card p-6 rounded-3xl group relative overflow-hidden border-white/5 hover:border-accent/20 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-accent/5">
                        <div className="flex justify-between items-start mb-6 relative z-10">
                            <div className="w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center text-accent border border-accent/20 shadow-inner group-hover:scale-110 transition-transform">
                                <Home size={24} />
                            </div>
                            <Button variant="ghost" size="sm" onClick={() => handleEdit(p)} className="p-2 rounded-xl hover:bg-white/10 active:scale-90 md:opacity-0 group-hover:opacity-100 transition-all border border-white/10"><Edit2 size={18}/></Button>
                        </div>
                        <h3 className="font-black text-xl text-white mb-2 leading-tight truncate">{p.name}</h3>
                        <div className="text-sm text-muted font-medium mb-6 flex items-start leading-snug">
                            <MapPin size={16} className="mr-2 text-accent mt-0.5 flex-shrink-0"/> {p.address}
                        </div>
                        {activeRole === Role.ADMIN && (
                            <div className="text-[10px] text-accent/60 font-black mb-6 uppercase tracking-widest bg-accent/5 px-2 py-1 rounded border border-accent/10 w-fit">Owner: {clients.find(c => c.id === p.clientId)?.name || 'Unknown'}</div>
                        )}
                        <div className="grid grid-cols-3 gap-3">
                             <div className="bg-black/30 p-2 rounded-xl text-center border border-white/5 shadow-inner">
                                 <div className="text-white font-black text-base">{p.bedrooms}</div>
                                 <div className="text-[9px] text-muted uppercase font-black">Bed</div>
                             </div>
                             <div className="bg-black/30 p-2 rounded-xl text-center border border-white/5 shadow-inner">
                                 <div className="text-white font-black text-base">{p.bathrooms}</div>
                                 <div className="text-[9px] text-muted uppercase font-black">Bath</div>
                             </div>
                             <div className="bg-black/30 p-2 rounded-xl text-center border border-white/5 shadow-inner">
                                 <div className="text-white font-black text-base">{p.bedsCount}</div>
                                 <div className="text-[9px] text-muted uppercase font-black">Beds</div>
                             </div>
                        </div>
                    </div>
                ))}
            </div>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? t('editProperty') : t('addProperty')} footer={<Button fullWidth onClick={handleSave}>{t('save')}</Button>}>
                <div className="flex space-x-1 mb-4 bg-white/5 p-1 rounded border border-white/10">
                    <button onClick={() => setActiveTab('DETAILS')} className={`flex-1 py-1 text-xs rounded ${activeTab === 'DETAILS' ? 'bg-gradient-to-r from-accent-dark to-accent text-white font-bold' : 'text-muted'}`}>Details</button>
                    <button onClick={() => setActiveTab('CHECKLIST')} className={`flex-1 py-1 text-xs rounded ${activeTab === 'CHECKLIST' ? 'bg-gradient-to-r from-accent-dark to-accent text-white font-bold' : 'text-muted'}`}>Checklist</button>
                    <button onClick={() => setActiveTab('STOCK')} className={`flex-1 py-1 text-xs rounded ${activeTab === 'STOCK' ? 'bg-gradient-to-r from-accent-dark to-accent text-white font-bold' : 'text-muted'}`}>Stock</button>
                    {activeRole === Role.ADMIN && <button onClick={() => setActiveTab('PAYOUTS')} className={`flex-1 py-1 text-xs rounded ${activeTab === 'PAYOUTS' ? 'bg-gradient-to-r from-accent-dark to-accent text-white font-bold' : 'text-muted'}`}>Payouts</button>}
                </div>

                <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
                     {activeTab === 'DETAILS' && (
                        <>
                         {/* Basic Info */}
                         <div className="grid grid-cols-2 gap-2">
                            <div className="col-span-2">
                                <label className="text-xs text-muted block mb-1">{t('propertyName')}</label>
                                <input className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                            </div>
                            <div className="col-span-2">
                                <label className="text-xs text-muted block mb-1">{t('address')}</label>
                                <input className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
                            </div>
                            {activeRole === Role.ADMIN && (
                                <div className="col-span-2">
                                    <label className="text-xs text-muted block mb-1">{t('clientOwner')}</label>
                                    <select 
                                        className="w-full"
                                        value={formData.clientId}
                                        onChange={e => setFormData({...formData, clientId: e.target.value})}
                                    >
                                        <option value="">Select Owner</option>
                                        {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                </div>
                            )}
                         </div>
                         {/* Specs */}
                         <div className="grid grid-cols-3 gap-2">
                            <div>
                                <label className="text-xs text-muted block mb-1">{t('bedrooms')}</label>
                                <input type="number" className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none" value={formData.bedrooms} onChange={e => setFormData({...formData, bedrooms: +e.target.value})} />
                            </div>
                            <div>
                                <label className="text-xs text-muted block mb-1">{t('bathrooms')}</label>
                                <input type="number" className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none" value={formData.bathrooms} onChange={e => setFormData({...formData, bathrooms: +e.target.value})} />
                            </div>
                            <div>
                                <label className="text-xs text-muted block mb-1">{t('beds')}</label>
                                <input type="number" className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none" value={formData.bedsCount} onChange={e => setFormData({...formData, bedsCount: +e.target.value})} />
                            </div>
                         </div>
                         
                         {/* Toggles */}
                         <div className="flex gap-4">
                            <label className="flex items-center space-x-2 cursor-pointer">
                                <input type="checkbox" checked={formData.isPetFriendly} onChange={e => setFormData({...formData, isPetFriendly: e.target.checked})} className="accent-accent" />
                                <span className="text-xs">{t('petFriendly')}</span>
                            </label>
                            <label className="flex items-center space-x-2 cursor-pointer">
                                <input type="checkbox" checked={formData.hasPool} onChange={e => setFormData({...formData, hasPool: e.target.checked})} className="accent-accent" />
                                <span className="text-xs">{t('pool')}</span>
                            </label>
                             <label className="flex items-center space-x-2 cursor-pointer">
                                <input type="checkbox" checked={formData.hasPatio} onChange={e => setFormData({...formData, hasPatio: e.target.checked})} className="accent-accent" />
                                <span className="text-xs">{t('patio')}</span>
                            </label>
                         </div>
                         {/* Access & Wifi */}
                         <div className="p-3 bg-white/5 rounded border border-white/10">
                             <h4 className="text-xs font-bold text-accent mb-2">{t('accessCodes')}</h4>
                             <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="text-[10px] text-muted block mb-1">{t('wifi')} Name</label>
                                    <input className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none" value={formData.wifiName} onChange={e => setFormData({...formData, wifiName: e.target.value})} />
                                </div>
                                <div>
                                    <label className="text-[10px] text-muted block mb-1">{t('wifi')} Pass</label>
                                    <input className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none" value={formData.wifiPass} onChange={e => setFormData({...formData, wifiPass: e.target.value})} />
                                </div>
                                <div>
                                    <label className="text-[10px] text-muted block mb-1">{t('doorCode')}</label>
                                    <input className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none" value={formData.doorCode} onChange={e => setFormData({...formData, doorCode: e.target.value})} />
                                </div>
                                 <div className="col-span-2">
                                    <label className="text-[10px] text-muted block mb-1">Entry Instructions</label>
                                    <input className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none" value={formData.instructions} onChange={e => setFormData({...formData, instructions: e.target.value})} />
                                </div>
                                <div>
                                    <label className="text-[10px] text-muted block mb-1">{t('inventoryLocation')}</label>
                                    <input className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none" value={formData.inventoryLocation} onChange={e => setFormData({...formData, inventoryLocation: e.target.value})} />
                                </div>
                                 <div>
                                    <label className="text-[10px] text-muted block mb-1">{t('inventoryAccess')}</label>
                                    <input className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none" value={formData.inventoryAccess} onChange={e => setFormData({...formData, inventoryAccess: e.target.value})} />
                                </div>
                             </div>
                         </div>
                        </>
                     )}

                     {activeTab === 'CHECKLIST' && (
                         <div className="space-y-2">
                             {formData.customChecklist?.map((item, idx) => (
                                 <div key={item.id} className="bg-white/5 p-2 rounded border border-white/10">
                                     <input className="w-full bg-transparent border-none text-sm text-white focus:outline-none mb-2" placeholder="Item text..." value={item.text} onChange={(e) => updateChecklistItem(item.id, {text: e.target.value})} />
                                     <div className="flex gap-2 items-center">
                                         <label className="flex items-center space-x-1 cursor-pointer bg-black/20 px-2 py-1 rounded">
                                             <input type="checkbox" checked={item.requiresPhoto} onChange={(e) => updateChecklistItem(item.id, {requiresPhoto: e.target.checked})} />
                                             <span className="text-[10px]">Photo</span>
                                         </label>
                                         <div className="flex-1">
                                             <input 
                                                className="w-full text-[10px] bg-black/40 border border-white/10 rounded px-2 py-1 outline-none focus:border-accent"
                                                placeholder={t('refUrl')}
                                                value={item.referenceImageUrl || ''}
                                                onChange={(e) => updateChecklistItem(item.id, {referenceImageUrl: e.target.value})}
                                             />
                                         </div>
                                     </div>
                                 </div>
                             ))}
                             <Button variant="outline" size="sm" fullWidth onClick={addChecklistItem}>+ Add Item</Button>
                         </div>
                     )}

                     {activeTab === 'STOCK' && (
                         <div className="space-y-3">
                             {formData.inventoryConfig?.map(item => (
                                 <div key={item.itemId} className="flex gap-2 items-center">
                                     <input 
                                        className="flex-[2] bg-black/40 border border-white/10 rounded p-2 text-sm text-text focus:border-accent outline-none"
                                        value={item.name}
                                        placeholder="Item Name"
                                        onChange={(e) => updateStockItem(item.itemId, 'name', e.target.value)}
                                     />
                                     <input 
                                        className="flex-1 bg-black/40 border border-white/10 rounded p-2 text-sm text-text focus:border-accent outline-none"
                                        value={item.unit}
                                        placeholder="Unit (e.g. Rolls)"
                                        onChange={(e) => updateStockItem(item.itemId, 'unit', e.target.value)}
                                     />
                                     <button onClick={() => removeStockItem(item.itemId)} className="text-muted hover:text-danger"><Trash size={16}/></button>
                                 </div>
                             ))}
                             <Button variant="outline" size="sm" fullWidth onClick={addStockItem} className="border-dashed"><Plus size={14} className="mr-2"/> Add Stock Item</Button>
                         </div>
                     )}

                     {activeTab === 'PAYOUTS' && (
                         <div className="space-y-4">
                             <div>
                                 <label className="text-xs text-muted block mb-1">Default Client Charge ($)</label>
                                 <input 
                                    type="number"
                                    className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none"
                                    value={formData.defaultClientPay}
                                    onChange={(e) => setFormData({...formData, defaultClientPay: +e.target.value})}
                                 />
                             </div>
                             <div>
                                 <label className="text-xs text-muted block mb-1">Default Cleaner Payout ($)</label>
                                 <input 
                                    type="number"
                                    className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none"
                                    value={formData.defaultCleanerPay}
                                    onChange={(e) => setFormData({...formData, defaultCleanerPay: +e.target.value})}
                                 />
                             </div>
                             <div>
                                 <label className="text-xs text-muted block mb-1">Default Inspector Payout ($)</label>
                                 <input 
                                    type="number"
                                    className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none"
                                    value={formData.defaultInspectorPay}
                                    onChange={(e) => setFormData({...formData, defaultInspectorPay: +e.target.value})}
                                 />
                             </div>
                             <div className="p-3 bg-white/5 rounded text-xs text-muted">
                                 Note: Changing these values will only affect future jobs created for this property. Existing jobs will retain their current payout values.
                             </div>
                         </div>
                     )}
                </div>
             </Modal>
        </div>
    );
};

// --- SCHEDULE VIEW ---
export const ScheduleView: React.FC = () => {
    const { jobs, currentUser, activeRole, t } = useApp();
    const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

    const myJobs = jobs.filter(j => {
        if (activeRole === Role.ADMIN) return true;
        if (activeRole === Role.CLEANER) return j.assignedCleanerId === currentUser.id;
        if (activeRole === Role.INSPECTOR) return j.assignedInspectorId === currentUser.id;
        if (activeRole === Role.CLIENT) return j.clientName === currentUser.name; 
        return false;
    });

    const sortedJobs = [...myJobs].sort((a,b) => parseLocalDate(a.date).getTime() - parseLocalDate(b.date).getTime());

    if (selectedJobId) {
        return <JobExecution jobId={selectedJobId} onBack={() => setSelectedJobId(null)} />;
    }

    return (
        <div className="space-y-8 pb-20">
            <h2 className="text-3xl font-black text-white neon-text">{t('scheduleTitle')}</h2>
            
            <div className="space-y-4">
                {sortedJobs.map(job => (
                    <div key={job.id} className="glass-card p-5 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between hover:border-accent/20 transition-all duration-300 group">
                        <div className="flex items-start gap-5 mb-4 sm:mb-0">
                            <div className="bg-accent/10 p-4 rounded-2xl text-center min-w-[70px] border border-accent/20 shadow-inner group-hover:scale-105 transition-transform">
                                <div className="text-[10px] text-accent/60 font-black uppercase tracking-widest">{parseLocalDate(job.date).toLocaleDateString('en-US', { month: 'short'})}</div>
                                <div className="text-2xl font-black text-white leading-none mt-1">{parseLocalDate(job.date).getDate()}</div>
                            </div>
                            <div className="min-w-0 flex-1">
                                <h4 className="font-black text-xl text-white mb-2 leading-tight truncate">{job.propertyName}</h4>
                                <div className="flex flex-col gap-2">
                                    <span className="flex items-center text-xs text-accent font-bold bg-accent/5 w-fit px-2 py-1 rounded-lg border border-accent/10"><Clock size={14} className="mr-2"/> {formatTime(job.startTimePlanned)} - {formatTime(job.dueTimePlanned)}</span>
                                    <span className="flex items-center text-xs text-muted font-medium truncate"><MapPin size={14} className="mr-2 opacity-60 flex-shrink-0"/> {job.propertyAddress}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-4 border-t border-white/5 pt-4 sm:border-0 sm:pt-0">
                            <StatusPill status={job.status} />
                            <Button variant="secondary" size="sm" className="h-10 px-6 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10" onClick={() => setSelectedJobId(job.id)}>{t('viewDetails')}</Button>
                        </div>
                    </div>
                ))}
                {sortedJobs.length === 0 && <div className="text-muted font-medium text-center py-16 bg-white/5 rounded-3xl border border-white/5 border-dashed italic">No scheduled jobs found.</div>}
            </div>
        </div>
    );
};

// --- AVAILABILITY VIEW ---
export const AvailabilityView: React.FC = () => {
    const { currentUser, t, updateUserAvailability } = useApp();
    const today = new Date();
    const daysInMonth = Array.from({length: 30}, (_, i) => {
        const d = new Date();
        d.setDate(today.getDate() + i);
        return d;
    });

    const toggleAvailability = (date: Date) => {
        const dateStr = date.toISOString().split('T')[0];
        const isUnavailable = currentUser.availability?.includes(dateStr);
        updateUserAvailability(currentUser.id, dateStr, !isUnavailable);
    };

    return (
        <div className="space-y-8 pb-20">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h2 className="text-3xl font-black text-white neon-text">{t('manageAvailability')}</h2>
                <div className="flex flex-wrap items-center gap-4 bg-white/5 px-4 py-2 rounded-xl border border-white/5">
                    <div className="flex items-center text-[10px] font-black uppercase tracking-widest text-red-400">
                        <span className="w-2.5 h-2.5 bg-red-500/30 border border-red-500/50 rounded-sm mr-2 shadow-[0_0_8px_rgba(239,68,68,0.3)]"></span> 
                        {t('markUnavailable')}
                    </div>
                    <div className="flex items-center text-[10px] font-black uppercase tracking-widest text-white/60">
                        <span className="w-2.5 h-2.5 bg-white/10 border border-white/20 rounded-sm mr-2"></span> 
                        {t('markAvailable')}
                    </div>
                </div>
            </div>
            
            <div className="grid grid-cols-3 xs:grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-7 gap-3">
                {daysInMonth.map(date => {
                    const dateStr = date.toISOString().split('T')[0];
                    const isUnavailable = currentUser.availability?.includes(dateStr);
                    const isToday = date.toDateString() === today.toDateString();
                    
                    return (
                        <div 
                            key={dateStr}
                            onClick={() => toggleAvailability(date)}
                            className={`aspect-square rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all duration-300 border-2 ${isUnavailable 
                                ? 'bg-red-500/10 border-red-500/40 text-red-400 shadow-lg shadow-red-500/5 scale-[0.98]' 
                                : 'bg-white/5 border-white/5 hover:border-accent hover:text-accent shadow-sm'} ${isToday ? 'ring-2 ring-accent ring-offset-4 ring-offset-background' : ''}`}
                        >
                            <div className={`text-[9px] font-black uppercase tracking-tighter mb-1 ${isUnavailable ? 'text-red-400/60' : 'text-muted'}`}>
                                {date.toLocaleDateString('en-US', { weekday: 'short'})}
                            </div>
                            <div className="text-2xl font-black leading-none">{date.getDate()}</div>
                            {isUnavailable ? <XCircle size={14} className="mt-2 opacity-60"/> : <div className="h-3.5 mt-2"></div>}
                            {isToday && <div className="text-[8px] font-black uppercase text-accent mt-0.5 tracking-tighter">TODAY</div>}
                        </div>
                    );
                })}
            </div>
            <div className="bg-accent/5 border border-accent/10 p-4 rounded-2xl flex items-start gap-4 shadow-inner">
                <Info size={20} className="text-accent flex-shrink-0 mt-0.5" />
                <p className="text-xs text-accent/80 leading-relaxed font-medium italic">
                    {t('availabilityTip') || "Tip: Mark days you are unavailable for work. Our system will automatically filter you out from new job assignments on those dates."}
                </p>
            </div>
        </div>
    );
}

// --- PAYOUTS VIEW (Admin) ---
export const PayoutsView: React.FC = () => {
    const { jobs, t, updateJob } = useApp();
    const completedJobs = jobs.filter(j => j.status === JobStatus.COMPLETED || j.status === JobStatus.PAYMENT_PENDING);
    
    const totalRevenue = completedJobs.reduce((acc, job) => acc + (job.clientChargeAmount || 0), 0);
    const totalCleanerPayouts = completedJobs.reduce((acc, job) => acc + job.payoutAmount, 0);
    const totalInspectorPayouts = completedJobs.reduce((acc, job) => acc + (job.inspectorPayoutAmount || 0), 0);
    const totalPayouts = totalCleanerPayouts + totalInspectorPayouts;
    const netMargin = totalRevenue - totalPayouts;

    const markPaid = (jobId: string, type: 'client' | 'cleaner' | 'inspector', isPaid: boolean) => {
        if(type === 'client') updateJob(jobId, { isClientPaid: !isPaid });
        else if(type === 'cleaner') updateJob(jobId, { isCleanerPaid: !isPaid });
        else updateJob(jobId, { isInspectorPaid: !isPaid });
    };

    return (
        <div className="space-y-6 ">
            <h2 className="text-2xl font-bold neon-text">{t('payoutsDashboard')}</h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="glass-panel p-4 rounded-xl relative overflow-hidden">
                    <div className="text-[10px] text-muted uppercase tracking-wider">{t('totalRevenue')}</div>
                    <div className="text-2xl font-bold text-white">${totalRevenue}</div>
                </div>
                <div className="glass-panel p-4 rounded-xl relative overflow-hidden">
                    <div className="text-[10px] text-muted uppercase tracking-wider">{t('totalPayouts')}</div>
                    <div className="text-2xl font-bold text-red-400">-${totalPayouts}</div>
                </div>
                <div className="glass-panel p-4 rounded-xl relative overflow-hidden">
                    <div className="text-[10px] text-muted uppercase tracking-wider">{t('netMargin')}</div>
                    <div className="text-2xl font-bold text-accent">+${netMargin}</div>
                </div>
            </div>

            <div className="glass-panel rounded-xl overflow-hidden border border-white/10">
                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left min-w-[850px]">
                        <thead className="bg-white/5 text-muted text-[10px] uppercase tracking-wider">
                            <tr>
                                <th className="p-4">Job</th>
                                <th className="p-4 text-right">Client Charge</th>
                                <th className="p-4 text-right">Cleaner Pay</th>
                                <th className="p-4 text-right">Inspector Pay</th>
                                <th className="p-4 text-right">Margin</th>
                                <th className="p-4 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-sm">
                            {completedJobs.map(job => (
                                <tr key={job.id} className="hover:bg-white/5 transition-colors">
                                    <td className="p-4 font-medium text-white">
                                        {job.propertyName}
                                        <div className="text-[10px] text-muted whitespace-nowrap">{formatDate(job.date)}</div>
                                    </td>
                                    <td className="p-4 text-right whitespace-nowrap">
                                        <span className={job.isClientPaid ? "text-green-400" : ""}>${job.clientChargeAmount}</span>
                                    </td>
                                    <td className="p-4 text-right whitespace-nowrap">
                                        <span className={job.isCleanerPaid ? "text-green-400" : ""}>${job.payoutAmount}</span>
                                    </td>
                                    <td className="p-4 text-right whitespace-nowrap">
                                        <span className={job.isInspectorPaid ? "text-green-400" : ""}>${job.inspectorPayoutAmount || 0}</span>
                                    </td>
                                    <td className="p-4 text-right font-bold text-accent whitespace-nowrap">+${(job.clientChargeAmount || 0) - job.payoutAmount - (job.inspectorPayoutAmount || 0)}</td>
                                    <td className="p-4">
                                        <div className="flex gap-2 justify-center flex-wrap">
                                            <button onClick={() => markPaid(job.id, 'client', !!job.isClientPaid)} className={`px-2 py-1 rounded text-[10px] border whitespace-nowrap ${job.isClientPaid ? 'bg-green-500/20 text-green-400 border-green-500' : 'bg-white/5 text-muted hover:bg-white/10'}`}>
                                                {job.isClientPaid ? 'Client Paid' : 'Charge Client'}
                                            </button>
                                            <button onClick={() => markPaid(job.id, 'cleaner', !!job.isCleanerPaid)} className={`px-2 py-1 rounded text-[10px] border whitespace-nowrap ${job.isCleanerPaid ? 'bg-green-500/20 text-green-400 border-green-500' : 'bg-white/5 text-muted hover:bg-white/10'}`}>
                                                {job.isCleanerPaid ? 'Cleaner Paid' : 'Pay Cleaner'}
                                            </button>
                                            <button onClick={() => markPaid(job.id, 'inspector', !!job.isInspectorPaid)} className={`px-2 py-1 rounded text-[10px] border whitespace-nowrap ${job.isInspectorPaid ? 'bg-green-500/20 text-green-400 border-green-500' : 'bg-white/5 text-muted hover:bg-white/10'}`}>
                                                {job.isInspectorPaid ? 'Inspector Paid' : 'Pay Inspector'}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Cards */}
                <div className="md:hidden divide-y divide-white/5">
                    {completedJobs.map(job => (
                        <div key={job.id} className="p-4 space-y-4">
                            <div className="flex justify-between items-start">
                                <div>
                                    <div className="text-white font-bold">{job.propertyName}</div>
                                    <div className="text-xs text-muted">{formatDate(job.date)}</div>
                                </div>
                                <div className="text-right">
                                    <div className="text-lg font-bold text-accent">+${(job.clientChargeAmount || 0) - job.payoutAmount - (job.inspectorPayoutAmount || 0)}</div>
                                    <div className="text-[10px] text-muted uppercase tracking-widest">Margin</div>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-3 gap-2 text-xs">
                                <div className="bg-white/5 p-2 rounded border border-white/5">
                                    <div className="text-muted mb-1 text-[10px] uppercase">Client</div>
                                    <div className={`font-mono font-bold ${job.isClientPaid ? 'text-green-400' : 'text-white'}`}>${job.clientChargeAmount}</div>
                                </div>
                                <div className="bg-white/5 p-2 rounded border border-white/5">
                                    <div className="text-muted mb-1 text-[10px] uppercase">Cleaner</div>
                                    <div className={`font-mono font-bold ${job.isCleanerPaid ? 'text-green-400' : 'text-white'}`}>${job.payoutAmount}</div>
                                </div>
                                <div className="bg-white/5 p-2 rounded border border-white/5">
                                    <div className="text-muted mb-1 text-[10px] uppercase">Inspector</div>
                                    <div className={`font-mono font-bold ${job.isInspectorPaid ? 'text-green-400' : 'text-white'}`}>${job.inspectorPayoutAmount || 0}</div>
                                </div>
                            </div>

                            <div className="flex gap-2 flex-wrap">
                                <button 
                                    onClick={() => markPaid(job.id, 'client', !!job.isClientPaid)} 
                                    className={`flex-1 min-w-[80px] py-2 rounded-lg text-[10px] font-bold border transition-all ${job.isClientPaid ? 'bg-green-500/10 text-green-400 border-green-500/30' : 'bg-white/5 text-white border-white/10'}`}
                                >
                                    {job.isClientPaid ? 'Client ✓' : 'Charge'}
                                </button>
                                <button 
                                    onClick={() => markPaid(job.id, 'cleaner', !!job.isCleanerPaid)} 
                                    className={`flex-1 min-w-[80px] py-2 rounded-lg text-[10px] font-bold border transition-all ${job.isCleanerPaid ? 'bg-green-500/10 text-green-400 border-green-500/30' : 'bg-white/5 text-white border-white/10'}`}
                                >
                                    {job.isCleanerPaid ? 'Cleaner ✓' : 'Pay Cleaner'}
                                </button>
                                <button 
                                    onClick={() => markPaid(job.id, 'inspector', !!job.isInspectorPaid)} 
                                    className={`flex-1 min-w-[80px] py-2 rounded-lg text-[10px] font-bold border transition-all ${job.isInspectorPaid ? 'bg-green-500/10 text-green-400 border-green-500/30' : 'bg-white/5 text-white border-white/10'}`}
                                >
                                    {job.isInspectorPaid ? 'Inspector ✓' : 'Pay Inspector'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

// --- ANALYTICS VIEW (Admin) ---
export const AnalyticsView: React.FC = () => {
    const { t, jobs, users, properties, clients } = useApp();

    // Aggregates
    const completedJobs = jobs.filter(j => j.status === JobStatus.COMPLETED);
    const totalRevenue = completedJobs.reduce((sum, j) => sum + (j.clientChargeAmount || 0), 0);
    const totalCleans = completedJobs.length;
    
    // Cleaner Data Table
    const cleaners = users.filter(u => u.roles.includes(Role.CLEANER));
    const cleanerStats = cleaners.map(c => {
        const cJobs = completedJobs.filter(j => j.assignedCleanerId === c.id);
        const totalPayout = cJobs.reduce((sum, j) => sum + j.payoutAmount, 0);
        const issuesCount = cJobs.reduce((sum, j) => sum + j.issues.length, 0);
        const reviewCount = cJobs.filter(j => j.cleanerReview).length;
        const avgStars = reviewCount > 0 
            ? cJobs.reduce((sum, j) => sum + (j.cleanerReview?.stars || 0), 0) / reviewCount 
            : 0;
        
        return { id: c.id, name: c.name, cleans: cJobs.length, payout: totalPayout, rating: avgStars, issues: issuesCount };
    });

    // Property Performance Table
    const propertyStats = properties.map(p => {
        const pJobs = completedJobs.filter(j => j.propertyId === p.id);
        const totalIssues = pJobs.reduce((sum, j) => sum + j.issues.length, 0);
        // Total Payout usually means money paid OUT to the worker
        const totalPayout = pJobs.reduce((sum, j) => sum + j.payoutAmount, 0); 
        return {
            id: p.id,
            name: p.name,
            totalJobs: pJobs.length,
            issues: totalIssues,
            totalPayout: totalPayout
        };
    });

    return (
        <div className="space-y-6 sm:space-y-8 pb-20 ">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white neon-text uppercase tracking-widest">{t('analyticsTitle')}</h2>
                    <p className="text-muted text-sm mt-2 font-medium opacity-80">Performance & business insights</p>
                </div>
            </div>
            
            {/* Top Cards */}
            <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                <div className="glass-panel p-5 rounded-2xl border-white/5 shadow-lg shadow-black/20">
                    <div className="text-[10px] text-accent font-black uppercase tracking-[0.2em] mb-2 opacity-70">{t('totalRevenue')}</div>
                    <div className="text-2xl font-black text-white leading-none">${totalRevenue}</div>
                </div>
                <div className="glass-panel p-5 rounded-2xl border-white/5 shadow-lg shadow-black/20">
                     <div className="text-[10px] text-accent font-black uppercase tracking-[0.2em] mb-2 opacity-70">{t('cleans')}</div>
                    <div className="text-2xl font-black text-white leading-none">{totalCleans}</div>
                </div>
                <div className="glass-panel p-5 rounded-2xl border-white/5 shadow-lg shadow-black/20">
                     <div className="text-[10px] text-accent font-black uppercase tracking-[0.2em] mb-2 opacity-70">{t('clients')}</div>
                    <div className="text-2xl font-black text-white leading-none">{clients.length}</div>
                </div>
                 <div className="glass-panel p-5 rounded-2xl border-white/5 shadow-lg shadow-black/20">
                     <div className="text-[10px] text-accent font-black uppercase tracking-[0.2em] mb-2 opacity-70">{t('properties')}</div>
                    <div className="text-2xl font-black text-white leading-none">{properties.length}</div>
                </div>
                 <div className="glass-panel p-5 rounded-2xl border-white/5 shadow-lg shadow-black/20">
                     <div className="text-[10px] text-accent font-black uppercase tracking-[0.2em] mb-2 opacity-70">{t('employees')}</div>
                    <div className="text-2xl font-black text-white leading-none">{cleaners.length}</div>
                </div>
            </div>

            {/* Cleaner Performance Table */}
            <div className="glass-panel rounded-[2.5rem] overflow-hidden border border-white/10 shadow-2xl shadow-black/20">
                <div className="p-6 sm:p-8 border-b border-white/5 flex items-center justify-between bg-white/5">
                    <div className="flex items-center">
                        <div className="bg-accent/10 p-2.5 rounded-xl mr-4 border border-accent/20">
                            <UserIcon size={20} className="text-accent"/>
                        </div>
                        <h3 className="font-black text-xs sm:text-sm uppercase tracking-[0.2em] text-white">Cleaner Performance</h3>
                    </div>
                </div>
                {/* Desktop Table */}
                <div className="hidden lg:block overflow-x-auto">
                    <table className="w-full text-left min-w-[500px]">
                        <thead className="bg-white/5 text-muted text-[10px] uppercase tracking-wider">
                            <tr>
                                <th className="p-4">Name</th>
                                <th className="p-4 text-center">Rating</th>
                                <th className="p-4 text-right">Cleans</th>
                                <th className="p-4 text-right">Issues</th>
                                <th className="p-4 text-right">Total Payout</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-sm">
                            {cleanerStats.map(stat => (
                                <tr key={stat.id} className="hover:bg-white/5 transition-colors">
                                    <td className="p-4 font-medium text-white whitespace-nowrap">{stat.name}</td>
                                    <td className="p-4 text-center">
                                        <div className="flex items-center justify-center text-yellow-400">
                                            <Star size={12} fill="currentColor" className="mr-1"/>
                                            {stat.rating.toFixed(1)}
                                        </div>
                                    </td>
                                    <td className="p-4 text-right font-mono">{stat.cleans}</td>
                                    <td className="p-4 text-right font-mono text-red-400">{stat.issues}</td>
                                    <td className="p-4 text-right font-mono text-accent">${stat.payout}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Cards */}
                <div className="lg:hidden divide-y divide-white/5">
                    {cleanerStats.map(stat => (
                        <div key={stat.id} className="p-6 space-y-5 bg-black/20 group hover:bg-black/40 transition-all duration-300">
                            <div className="flex justify-between items-center">
                                <div className="font-black text-white text-xl uppercase font-heading tracking-tight">{stat.name}</div>
                                <div className="flex items-center text-yellow-400 bg-yellow-400/10 px-3 py-1.5 rounded-xl text-[10px] font-black border border-yellow-400/20 shadow-lg shadow-yellow-400/5">
                                    <Star size={14} fill="currentColor" className="mr-2"/>
                                    {stat.rating.toFixed(1)}
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                <div className="bg-white/5 p-3 rounded-2xl text-center border border-white/5 shadow-inner">
                                    <div className="text-[8px] text-accent font-black uppercase tracking-widest mb-1 opacity-70">Cleans</div>
                                    <div className="font-black text-white">{stat.cleans}</div>
                                </div>
                                <div className="bg-white/5 p-3 rounded-2xl text-center border border-white/5 shadow-inner">
                                    <div className="text-[8px] text-accent font-black uppercase tracking-widest mb-1 opacity-70">Issues</div>
                                    <div className="font-black text-red-400">{stat.issues}</div>
                                </div>
                                <div className="bg-white/5 p-3 rounded-2xl text-center border border-white/5 shadow-inner">
                                    <div className="text-[8px] text-accent font-black uppercase tracking-widest mb-1 opacity-70">Payout</div>
                                    <div className="font-black text-accent">${stat.payout}</div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

             {/* Property Performance */}
            <div className="glass-panel rounded-[2.5rem] overflow-hidden border border-white/10 shadow-2xl shadow-black/20">
                <div className="p-6 sm:p-8 border-b border-white/5 flex items-center justify-between bg-white/5">
                    <div className="flex items-center">
                        <div className="bg-accent/10 p-2.5 rounded-xl mr-4 border border-accent/20">
                            <Building size={20} className="text-accent"/>
                        </div>
                        <h3 className="font-black text-xs sm:text-sm uppercase tracking-[0.2em] text-white">Property Performance</h3>
                    </div>
                </div>
                {/* Desktop Table */}
                <div className="hidden lg:block overflow-x-auto">
                    <table className="w-full text-left min-w-[450px]">
                        <thead className="bg-white/5 text-muted text-[10px] uppercase tracking-wider">
                            <tr>
                                <th className="p-4">Property</th>
                                <th className="p-4 text-right">Total Cleans</th>
                                <th className="p-4 text-right">Issues</th>
                                <th className="p-4 text-right">Total Payout</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-sm">
                            {propertyStats.map(stat => (
                                <tr key={stat.id} className="hover:bg-white/5 transition-colors">
                                    <td className="p-4 font-medium text-white">{stat.name}</td>
                                    <td className="p-4 text-right font-mono">{stat.totalJobs}</td>
                                    <td className="p-4 text-right font-mono text-red-400">{stat.issues}</td>
                                    <td className="p-4 text-right font-mono text-accent">${stat.totalPayout}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Cards */}
                <div className="lg:hidden divide-y divide-white/5">
                    {propertyStats.map(stat => (
                        <div key={stat.id} className="p-6 space-y-5 bg-black/20 group hover:bg-black/40 transition-all duration-300">
                            <div className="font-black text-white text-xl uppercase font-heading tracking-tight">{stat.name}</div>
                            <div className="grid grid-cols-3 gap-3">
                                <div className="bg-white/5 p-3 rounded-2xl text-center border border-white/5 shadow-inner">
                                    <div className="text-[8px] text-accent font-black uppercase tracking-widest mb-1 opacity-70">Cleans</div>
                                    <div className="font-black text-white">{stat.totalJobs}</div>
                                </div>
                                <div className="bg-white/5 p-3 rounded-2xl text-center border border-white/5 shadow-inner">
                                    <div className="text-[8px] text-accent font-black uppercase tracking-widest mb-1 opacity-70">Issues</div>
                                    <div className="font-black text-red-400">{stat.issues}</div>
                                </div>
                                <div className="bg-white/5 p-3 rounded-2xl text-center border border-white/5 shadow-inner">
                                    <div className="text-[8px] text-accent font-black uppercase tracking-widest mb-1 opacity-70">Payout</div>
                                    <div className="font-black text-accent">${stat.totalPayout}</div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

// --- REPORTS VIEW (Admin/Client) ---
export const ReportsView: React.FC = () => {
    const { jobs, t, currentUser, activeRole } = useApp();
    const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
    const [viewReceiptJob, setViewReceiptJob] = useState<Job | null>(null);

    const reports = jobs.filter(j => 
        (j.status === JobStatus.COMPLETED || j.status === JobStatus.PAYMENT_PENDING) &&
        (activeRole === Role.ADMIN || j.clientId === currentUser.id)
    );

    const handleResendReport = (e: React.MouseEvent, jobId: string) => {
        e.stopPropagation();
        alert(`Report for job ${jobId} resent to client!`);
    };

    if (selectedJobId) {
        return <JobExecution jobId={selectedJobId} onBack={() => setSelectedJobId(null)} viewMode={true} />;
    }
    
    // Client Reports View (Payment History & Support)
    if (activeRole === Role.CLIENT) {
        return (
            <div className="space-y-6 ">
                <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold neon-text">{t('paymentsSupport')}</h2>
                </div>

                {/* Support Card */}
                <div className="glass-panel p-6 rounded-xl border border-white/10 flex justify-between items-center group hover:border-accent transition-colors">
                    <div className="flex items-center">
                        <div className="p-3 bg-accent/10 rounded-full mr-4 text-accent">
                            <LifeBuoy size={24} />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-white">{t('contactSupport')}</h3>
                            <p className="text-sm text-muted">{t('contactSupportDesc')}</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-accent font-bold">support@sarvam.ops</div>
                        <div className="text-sm text-muted">+1 (555) 123-4567</div>
                    </div>
                </div>

                {/* Payouts Table */}
                <div>
                    <h3 className="text-lg font-bold mb-4 flex items-center text-white"><DollarSign size={20} className="mr-2 text-accent"/> {t('paymentHistory')}</h3>
                    <div className="glass-panel rounded-xl overflow-hidden border border-white/10">
                {/* Desktop Table */}
                <div className="hidden lg:block overflow-x-auto">
                    <table className="w-full text-left text-sm min-w-[600px]">
                        <thead className="bg-white/5 text-muted uppercase text-[10px] tracking-wider">
                            <tr>
                                <th className="p-4">{t('date')}</th>
                                <th className="p-4">{t('propertyName')}</th>
                                <th className="p-4 text-right">Amount</th>
                                <th className="p-4 text-center">Status</th>
                                <th className="p-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-sm">
                            {reports.map(job => (
                                <tr key={job.id} className="hover:bg-white/5 transition-colors">
                                    <td className="p-4 text-white whitespace-nowrap">{formatDate(job.date)}</td>
                                    <td className="p-4 text-muted">{job.propertyName}</td>
                                    <td className="p-4 text-right font-mono text-white whitespace-nowrap">${job.clientChargeAmount}</td>
                                    <td className="p-4 text-center">
                                        {job.isClientPaid ? (
                                            <span className="text-green-400 text-xs font-bold uppercase border border-green-500/30 px-2 py-1 rounded bg-green-500/10 whitespace-nowrap">{t('paid')}</span>
                                        ) : (
                                            <span className="text-orange-400 text-xs font-bold uppercase border border-orange-500/30 px-2 py-1 rounded bg-orange-500/10 whitespace-nowrap">{t('pending')}</span>
                                        )}
                                    </td>
                                    <td className="p-4 text-right">
                                        <Button size="sm" variant="ghost" onClick={() => setViewReceiptJob(job)}>{t('receipt')}</Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Cards */}
                <div className="lg:hidden divide-y divide-white/5">
                            {reports.map(job => (
                                <div key={job.id} className="p-4 space-y-4">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <div className="text-white font-bold">{job.propertyName}</div>
                                            <div className="text-xs text-muted">{formatDate(job.date)}</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-lg font-bold text-white">${job.clientChargeAmount}</div>
                                            {job.isClientPaid ? (
                                                <span className="text-green-400 text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-green-500/10 border border-green-500/20">{t('paid')}</span>
                                            ) : (
                                                <span className="text-orange-400 text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-orange-500/10 border border-orange-500/20">{t('pending')}</span>
                                            )}
                                        </div>
                                    </div>
                                    <Button fullWidth size="sm" variant="secondary" onClick={() => setViewReceiptJob(job)}>{t('receipt')}</Button>
                                </div>
                            ))}
                        </div>
                        {reports.length === 0 && <div className="p-8 text-center text-muted">No payment history available.</div>}
                    </div>
                </div>

                <Modal 
                    isOpen={!!viewReceiptJob} 
                    onClose={() => setViewReceiptJob(null)}
                    title={t('receipt')}
                >
                    <div className="p-6 text-center space-y-6">
                        <div className="w-16 h-16 bg-accent/20 rounded-full flex items-center justify-center mx-auto text-accent mb-4">
                            <CheckCircle size={32} />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-white mb-1">Payment Receipt</h3>
                            <p className="text-muted text-sm">{viewReceiptJob?.id?.toUpperCase()}</p>
                        </div>
                        
                        <div className="bg-white/5 rounded-xl p-6 space-y-4 border border-white/10">
                            <div className="flex justify-between items-center border-b border-white/10 pb-4">
                                <span className="text-muted text-sm">{t('propertyName')}</span>
                                <span className="text-white font-medium">{viewReceiptJob?.propertyName}</span>
                            </div>
                            <div className="flex justify-between items-center border-b border-white/10 pb-4">
                                <span className="text-muted text-sm">{t('date')}</span>
                                <span className="text-white font-medium">{viewReceiptJob ? formatDate(viewReceiptJob.date) : ''}</span>
                            </div>
                             <div className="flex justify-between items-center pt-2">
                                <span className="text-muted text-sm">Total Paid</span>
                                <span className="text-2xl font-bold text-accent">${viewReceiptJob?.clientChargeAmount}</span>
                            </div>
                        </div>

                        <Button fullWidth onClick={() => setViewReceiptJob(null)}>Close Receipt</Button>
                    </div>
                </Modal>
            </div>
        );
    }
    
    // Admin Reports View
    return (
        <div className="space-y-6 ">
            <h2 className="text-2xl font-bold neon-text">{t('reportsTitle')}</h2>
            <div className="grid grid-cols-1 gap-3">
                {reports.map(job => (
                    <div key={job.id} className="glass-card p-4 rounded-xl flex items-center justify-between group">
                         <div className="flex items-center space-x-4">
                             <div className="p-2 bg-white/5 rounded border border-white/10">
                                 <FileText size={20} className="text-accent" />
                             </div>
                             <div>
                                 <h4 className="font-bold text-white">{job.propertyName}</h4>
                                 <p className="text-xs text-muted">{formatDate(job.date)}</p>
                             </div>
                         </div>
                         <div className="flex items-center gap-3">
                             <Button size="sm" variant="ghost" onClick={(e) => handleResendReport(e, job.id)} className="text-muted hover:text-white">
                                 <RefreshCw size={14} className="mr-1"/> {t('resendReport')}
                             </Button>
                             <Button size="sm" variant="secondary" onClick={() => setSelectedJobId(job.id)}>{t('viewDetails')}</Button>
                         </div>
                    </div>
                ))}
                {reports.length === 0 && <div className="text-muted text-center py-10">No reports found.</div>}
            </div>
        </div>
    );
};

// --- HISTORY VIEW ---
export const HistoryView: React.FC = () => {
    const { jobs, t, currentUser, activeRole } = useApp();
    const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

    const historyJobs = jobs.filter(j => {
        const isCompleted = j.status === JobStatus.COMPLETED || j.status === JobStatus.INSPECTED || j.status === JobStatus.CANCELLED || j.status === JobStatus.PAYMENT_PENDING;
        
        if (!isCompleted) return false;

        if (activeRole === Role.ADMIN) return true;
        if (activeRole === Role.CLEANER) return j.assignedCleanerId === currentUser.id;
        if (activeRole === Role.INSPECTOR) return j.assignedInspectorId === currentUser.id;
        if (activeRole === Role.CLIENT) return j.clientId === currentUser.id;
        return false;
    });

    if (selectedJobId) {
        return <JobExecution jobId={selectedJobId} onBack={() => setSelectedJobId(null)} viewMode={true} />;
    }

    return (
        <div className="space-y-6 ">
            <h2 className="text-2xl font-bold neon-text">{t('historyTitle')}</h2>
            
            <div className="space-y-3">
                {historyJobs.map(job => (
                    <div key={job.id} className="glass-card p-4 rounded-xl flex items-center justify-between hover:border-white/20 transition-all">
                        <div className="flex items-start space-x-4">
                             <div className="bg-white/5 p-3 rounded-lg text-center min-w-[60px] border border-white/10">
                                <div className="text-[10px] text-muted uppercase">{parseLocalDate(job.date).toLocaleDateString('en-US', { month: 'short'})}</div>
                                <div className="text-xl font-bold text-white">{parseLocalDate(job.date).getDate()}</div>
                            </div>
                            <div>
                                <h4 className="font-bold text-lg text-white">{job.propertyName}</h4>
                                <div className="text-sm text-muted">{job.propertyAddress}</div>
                                <StatusPill status={job.status} className="mt-2 inline-block"/>
                            </div>
                        </div>
                        <Button variant="outline" size="sm" onClick={() => setSelectedJobId(job.id)}>{t('viewDetails')}</Button>
                    </div>
                ))}
                {historyJobs.length === 0 && <div className="text-muted text-center py-10">No history found.</div>}
            </div>
        </div>
    );
};

// --- CLIENTS & PROPERTIES VIEW (Merged) ---
export const ClientPropertiesManagementView: React.FC = () => {
    const { t, activeRole } = useApp();
    const [activeTab, setActiveTab] = useState<'CLIENTS' | 'PROPERTIES'>('PROPERTIES');

    return (
        <div className="space-y-6 ">
             <div className="flex items-center justify-center mb-6">
                 <div className="bg-white/5 p-1 rounded-lg flex border border-white/10">
                     <button 
                        onClick={() => setActiveTab('PROPERTIES')} 
                        className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'PROPERTIES' ? 'bg-gradient-to-r from-accent-dark to-accent text-white shadow-lg shadow-accent/20' : 'text-muted hover:text-white'}`}
                     >
                         {t('properties')}
                     </button>
                     {activeRole !== Role.CLIENT && (
                         <button 
                            onClick={() => setActiveTab('CLIENTS')} 
                            className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'CLIENTS' ? 'bg-gradient-to-r from-accent-dark to-accent text-white shadow-lg shadow-accent/20' : 'text-muted hover:text-white'}`}
                         >
                             {t('clients')}
                         </button>
                     )}
                 </div>
             </div>
             
             {activeTab === 'PROPERTIES' ? <PropertiesView /> : <ClientsView />}
        </div>
    );
}

