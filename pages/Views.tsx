import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Job, JobStatus, Role, Property, Client, User, ChecklistItem } from '../types';
import { Button } from '../components/ui/Button';
import { StatusPill } from '../components/ui/StatusPill';
import { Modal } from '../components/ui/Modal';
import { formatDate, formatTime, TIMEZONES } from '../utils';
import { 
    User as UserIcon, Mail, Phone, Bell, Globe, 
    Calendar as CalendarIcon, Clock, MapPin, Plus, Edit2, 
    XCircle, Home, CheckCircle, BarChart2, TrendingUp, DollarSign,
    Trash, FileText, Download, Briefcase, Star, Users, Building, LifeBuoy, AlertCircle, RefreshCw
} from 'lucide-react';
import { JobExecution } from './JobExecution';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

// --- SETTINGS VIEW ---
export const SettingsView: React.FC = () => {
    const { currentUser, t, language, setLanguage, updateUser } = useApp();
    const [notifications, setNotifications] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    
    const [name, setName] = useState(currentUser.name);
    const [email, setEmail] = useState(currentUser.email);
    const [phone, setPhone] = useState(currentUser.phone);
    const [timezone, setTimezone] = useState(currentUser.timezone || 'America/Phoenix');

    const handleSave = () => {
        updateUser(currentUser.id, { name, email, phone, timezone });
        setIsEditing(false);
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-300">
            <h2 className="text-2xl font-bold mb-6 neon-text">{t('settings')}</h2>
            
            {/* Profile Section */}
            <div className="glass-panel rounded-xl p-6">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold flex items-center text-white"><UserIcon className="mr-2 text-accent" size={20}/> {t('profile')}</h3>
                    <Button variant="ghost" size="sm" onClick={() => setIsEditing(!isEditing)}>{isEditing ? t('cancel') : t('edit')}</Button>
                </div>
                
                <div className="flex items-center space-x-4 mb-6">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-accent to-green-600 flex items-center justify-center text-2xl font-bold text-black border-2 border-white/20 shadow-lg">
                        {currentUser.name[0]}
                    </div>
                    <div>
                        <div className="font-bold text-lg text-white">{currentUser.name}</div>
                        <div className="text-muted text-sm">{currentUser.roles.join(', ')}</div>
                    </div>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="text-xs text-muted block mb-1">{t('name')}</label>
                        <input 
                            type="text" 
                            value={name} 
                            onChange={(e) => setName(e.target.value)}
                            disabled={!isEditing} 
                            className={`w-full bg-black/40 border ${isEditing ? 'border-accent' : 'border-white/10'} rounded p-2 text-text outline-none text-sm transition-colors`}
                        />
                    </div>
                    <div>
                        <label className="text-xs text-muted block mb-1">{t('email')}</label>
                        <div className="flex items-center bg-black/40 rounded border border-white/10 p-2">
                            <Mail size={16} className="mr-2 text-muted"/>
                            <input 
                                type="text" 
                                value={email} 
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={!isEditing} 
                                className={`bg-transparent text-text w-full outline-none text-sm`}
                            />
                        </div>
                    </div>
                     <div>
                        <label className="text-xs text-muted block mb-1">{t('phone')}</label>
                        <div className="flex items-center bg-black/40 rounded border border-white/10 p-2">
                            <Phone size={16} className="mr-2 text-muted"/>
                            <input 
                                type="text" 
                                value={phone} 
                                onChange={(e) => setPhone(e.target.value)}
                                disabled={!isEditing} 
                                className={`bg-transparent text-text w-full outline-none text-sm`}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="text-xs text-muted block mb-1">Timezone</label>
                        <select 
                            className="w-full bg-black/40 border border-white/10 rounded p-2 text-text focus:border-accent outline-none text-sm disabled:opacity-50"
                            value={timezone}
                            onChange={(e) => setTimezone(e.target.value)}
                            disabled={!isEditing}
                        >
                            {TIMEZONES.map(tz => (
                                <option key={tz} value={tz}>{tz}</option>
                            ))}
                        </select>
                    </div>
                </div>
                {isEditing && (
                    <div className="mt-4 flex justify-end">
                        <Button onClick={handleSave}>{t('saveChanges')}</Button>
                    </div>
                )}
            </div>

            {/* Preferences */}
            <div className="glass-panel rounded-xl p-6">
                <h3 className="text-lg font-semibold mb-4 text-white">{t('appearance')} & {t('notifications')}</h3>
                <div className="space-y-4">
                     <div className="flex items-center justify-between">
                        <div className="flex items-center"><Bell className="mr-3 text-muted" size={18}/> {t('notifications')}</div>
                        <div 
                            onClick={() => setNotifications(!notifications)}
                            className={`w-10 h-6 rounded-full p-1 cursor-pointer transition-colors ${notifications ? 'bg-accent shadow-[0_0_10px_rgba(163,230,53,0.5)]' : 'bg-white/10'}`}
                        >
                            <div className={`w-4 h-4 rounded-full bg-black shadow-sm transition-transform ${notifications ? 'translate-x-4' : ''}`}></div>
                        </div>
                    </div>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center"><Globe className="mr-3 text-muted" size={18}/> {t('language')}</div>
                        <div className="flex space-x-1 bg-white/5 rounded p-1 border border-white/10">
                             <button 
                                onClick={() => setLanguage('en')} 
                                className={`text-[10px] px-3 py-1 rounded transition-colors ${language === 'en' ? 'bg-accent text-black font-bold' : 'text-muted'}`}
                            >EN</button>
                            <button 
                                onClick={() => setLanguage('es')} 
                                className={`text-[10px] px-3 py-1 rounded transition-colors ${language === 'es' ? 'bg-accent text-black font-bold' : 'text-muted'}`}
                            >ES</button>
                        </div>
                    </div>
                </div>
            </div>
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

    const totalPaid = completedJobs.reduce((sum, j) => {
        if (activeRole === Role.CLEANER && j.isCleanerPaid) return sum + j.payoutAmount;
        // Mock Inspector Pay logic if different, currently assuming payoutAmount is shared or simplified
        return sum + (j.isCleanerPaid ? j.payoutAmount : 0); 
    }, 0);

    const totalJobs = completedJobs.length;

    return (
        <div className="space-y-6 animate-in fade-in duration-300">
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
                <table className="w-full text-left text-sm">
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
                                <td className="p-4 text-white">{formatDate(j.date)}</td>
                                <td className="p-4 text-muted">{j.propertyName}</td>
                                <td className="p-4 text-right font-mono text-white">${j.payoutAmount}</td>
                                <td className="p-4 text-center">
                                    {j.isCleanerPaid ? (
                                        <span className="text-green-400 text-[10px] font-bold border border-green-500/30 px-2 py-1 rounded bg-green-500/10">PAID</span>
                                    ) : (
                                        <span className="text-orange-400 text-[10px] font-bold border border-orange-500/30 px-2 py-1 rounded bg-orange-500/10">PENDING</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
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
        <div className="space-y-6 animate-in fade-in duration-300">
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
                        <Button variant="ghost" size="sm" onClick={() => openEdit(user)} className="opacity-0 group-hover:opacity-100"><Edit2 size={16}/></Button>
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
                                    className={`flex-1 py-2 text-xs rounded border transition-colors ${formData.roles.includes(role) ? 'bg-accent text-black font-bold border-accent' : 'bg-white/5 text-muted border-white/10'}`}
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
                            <Button variant="ghost" size="sm" onClick={() => openEdit(client)} className="opacity-0 group-hover:opacity-100 transition-opacity">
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
        <div className="space-y-6">
             <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold neon-text">{t('propertiesTitle')}</h2>
                <Button onClick={handleOpenAdd}><Plus size={16} className="mr-2"/> {activeRole === Role.CLIENT ? t('requestAddProperty') : t('addProperty')}</Button>
            </div>
            
            {/* Admin: Pending Requests */}
            {activeRole === Role.ADMIN && pendingProperties.length > 0 && (
                 <div className="mb-6">
                    <h3 className="text-sm font-bold text-pink-400 mb-3 flex items-center uppercase tracking-wide">
                        <AlertCircle size={16} className="mr-2"/> {t('pendingPropertyRequests')}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {pendingProperties.map(p => (
                             <div key={p.id} className="bg-pink-500/10 border border-pink-500/30 p-4 rounded-xl flex justify-between items-center">
                                 <div>
                                     <div className="font-bold text-white">{p.name}</div>
                                     <div className="text-xs text-muted">{p.address}</div>
                                     <div className="text-xs text-pink-300 mt-1">Request by: {clients.find(c => c.id === p.clientId)?.name}</div>
                                 </div>
                                 <div className="flex gap-2">
                                     <Button size="sm" variant="outline" onClick={() => handleEdit(p)}>{t('review')}</Button>
                                     <Button size="sm" variant="primary" onClick={() => handleApprove(p)}>{t('approve')}</Button>
                                 </div>
                             </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {displayProperties.map(p => (
                    <div key={p.id} className="glass-card p-5 rounded-xl group relative overflow-hidden">
                        <div className="flex justify-between items-start mb-4 relative z-10">
                            <div className="w-10 h-10 rounded bg-white/5 flex items-center justify-center text-accent border border-white/10">
                                <Home size={20} />
                            </div>
                            <Button variant="ghost" size="sm" onClick={() => handleEdit(p)} className="opacity-0 group-hover:opacity-100"><Edit2 size={16}/></Button>
                        </div>
                        <h3 className="font-bold text-lg text-white">{p.name}</h3>
                        <div className="text-sm text-muted mb-2 flex items-center">
                            <MapPin size={12} className="mr-1"/> {p.address}
                        </div>
                        {activeRole === Role.ADMIN && (
                            <div className="text-[10px] text-accent mb-4 uppercase tracking-wider">Owner: {clients.find(c => c.id === p.clientId)?.name || 'Unknown'}</div>
                        )}
                        <div className="grid grid-cols-3 gap-2 text-xs text-muted">
                             <div className="bg-white/5 p-1 rounded text-center border border-white/10">{p.bedrooms} Bed</div>
                             <div className="bg-white/5 p-1 rounded text-center border border-white/10">{p.bathrooms} Bath</div>
                             <div className="bg-white/5 p-1 rounded text-center border border-white/10">{p.bedsCount} Beds</div>
                        </div>
                    </div>
                ))}
            </div>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? t('editProperty') : t('addProperty')} footer={<Button fullWidth onClick={handleSave}>{t('save')}</Button>}>
                <div className="flex space-x-1 mb-4 bg-white/5 p-1 rounded border border-white/10">
                    <button onClick={() => setActiveTab('DETAILS')} className={`flex-1 py-1 text-xs rounded ${activeTab === 'DETAILS' ? 'bg-accent text-black font-bold' : 'text-muted'}`}>Details</button>
                    <button onClick={() => setActiveTab('CHECKLIST')} className={`flex-1 py-1 text-xs rounded ${activeTab === 'CHECKLIST' ? 'bg-accent text-black font-bold' : 'text-muted'}`}>Checklist</button>
                    <button onClick={() => setActiveTab('STOCK')} className={`flex-1 py-1 text-xs rounded ${activeTab === 'STOCK' ? 'bg-accent text-black font-bold' : 'text-muted'}`}>Stock</button>
                    {activeRole === Role.ADMIN && <button onClick={() => setActiveTab('PAYOUTS')} className={`flex-1 py-1 text-xs rounded ${activeTab === 'PAYOUTS' ? 'bg-accent text-black font-bold' : 'text-muted'}`}>Payouts</button>}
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

    const sortedJobs = [...myJobs].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    if (selectedJobId) {
        return <JobExecution jobId={selectedJobId} onBack={() => setSelectedJobId(null)} />;
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-300">
            <h2 className="text-2xl font-bold neon-text">{t('scheduleTitle')}</h2>
            
            <div className="space-y-3">
                {sortedJobs.map(job => (
                    <div key={job.id} className="glass-card p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between hover:border-white/20 transition-all">
                        <div className="flex items-start space-x-4 mb-3 md:mb-0">
                            <div className="bg-white/5 p-3 rounded-lg text-center min-w-[60px] border border-white/10">
                                <div className="text-[10px] text-muted uppercase">{new Date(job.date).toLocaleDateString('en-US', { month: 'short'})}</div>
                                <div className="text-xl font-bold text-white">{new Date(job.date).getDate()}</div>
                            </div>
                            <div>
                                <h4 className="font-bold text-lg text-white">{job.propertyName}</h4>
                                <div className="flex items-center text-sm text-muted space-x-3">
                                    <span className="flex items-center"><Clock size={14} className="mr-1"/> {formatTime(job.startTimePlanned)} - {formatTime(job.dueTimePlanned)}</span>
                                    <span className="flex items-center"><MapPin size={14} className="mr-1"/> {job.propertyAddress}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center justify-between md:justify-end gap-4">
                            <StatusPill status={job.status} />
                            <Button variant="outline" size="sm" onClick={() => setSelectedJobId(job.id)}>{t('viewDetails')}</Button>
                        </div>
                    </div>
                ))}
                {sortedJobs.length === 0 && <div className="text-muted text-center py-10">No scheduled jobs.</div>}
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
        <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold neon-text">{t('manageAvailability')}</h2>
                <div className="flex items-center space-x-4 text-sm">
                    <div className="flex items-center"><span className="w-3 h-3 bg-red-500/20 border border-red-500/50 rounded mr-2"></span> {t('markUnavailable')}</div>
                    <div className="flex items-center"><span className="w-3 h-3 bg-white/10 border border-white/20 rounded mr-2"></span> {t('markAvailable')}</div>
                </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
                {daysInMonth.map(date => {
                    const dateStr = date.toISOString().split('T')[0];
                    const isUnavailable = currentUser.availability?.includes(dateStr);
                    return (
                        <div 
                            key={dateStr}
                            onClick={() => toggleAvailability(date)}
                            className={`aspect-square rounded-lg flex flex-col items-center justify-center cursor-pointer transition-all border ${isUnavailable ? 'bg-red-500/10 border-red-500/50 text-red-400' : 'bg-white/5 border-white/10 hover:border-accent hover:text-white'}`}
                        >
                            <div className="text-[10px] text-muted uppercase">{date.toLocaleDateString('en-US', { weekday: 'short'})}</div>
                            <div className="text-2xl font-bold">{date.getDate()}</div>
                            {isUnavailable && <XCircle size={16} className="mt-2"/>}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

// --- PAYOUTS VIEW (Admin) ---
export const PayoutsView: React.FC = () => {
    const { jobs, t, updateJob } = useApp();
    const completedJobs = jobs.filter(j => j.status === JobStatus.COMPLETED || j.status === JobStatus.PAYMENT_PENDING);
    
    const totalRevenue = completedJobs.reduce((acc, job) => acc + (job.clientChargeAmount || 0), 0);
    const totalPayouts = completedJobs.reduce((acc, job) => acc + job.payoutAmount, 0);
    const netMargin = totalRevenue - totalPayouts;

    const markPaid = (jobId: string, type: 'client' | 'cleaner', isPaid: boolean) => {
        if(type === 'client') updateJob(jobId, { isClientPaid: !isPaid });
        else updateJob(jobId, { isCleanerPaid: !isPaid });
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-300">
            <h2 className="text-2xl font-bold neon-text">{t('payoutsDashboard')}</h2>
            
            <div className="grid grid-cols-3 gap-4">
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
                <table className="w-full text-left">
                    <thead className="bg-white/5 text-muted text-[10px] uppercase tracking-wider">
                        <tr>
                            <th className="p-4">Job</th>
                            <th className="p-4 text-right">Client Charge</th>
                            <th className="p-4 text-right">Cleaner Pay</th>
                            <th className="p-4 text-right">Margin</th>
                            <th className="p-4 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-sm">
                        {completedJobs.map(job => (
                            <tr key={job.id} className="hover:bg-white/5 transition-colors">
                                <td className="p-4 font-medium text-white">
                                    {job.propertyName}
                                    <div className="text-[10px] text-muted">{formatDate(job.date)}</div>
                                </td>
                                <td className="p-4 text-right">
                                    <span className={job.isClientPaid ? "text-green-400" : ""}>${job.clientChargeAmount}</span>
                                </td>
                                <td className="p-4 text-right">
                                    <span className={job.isCleanerPaid ? "text-green-400" : ""}>${job.payoutAmount}</span>
                                </td>
                                <td className="p-4 text-right font-bold text-accent">+${(job.clientChargeAmount || 0) - job.payoutAmount}</td>
                                <td className="p-4 flex gap-2 justify-center">
                                    <button onClick={() => markPaid(job.id, 'client', !!job.isClientPaid)} className={`px-2 py-1 rounded text-[10px] border ${job.isClientPaid ? 'bg-green-500/20 text-green-400 border-green-500' : 'bg-white/5 text-muted hover:bg-white/10'}`}>
                                        {job.isClientPaid ? 'Client Paid' : 'Charge Client'}
                                    </button>
                                    <button onClick={() => markPaid(job.id, 'cleaner', !!job.isCleanerPaid)} className={`px-2 py-1 rounded text-[10px] border ${job.isCleanerPaid ? 'bg-green-500/20 text-green-400 border-green-500' : 'bg-white/5 text-muted hover:bg-white/10'}`}>
                                        {job.isCleanerPaid ? 'Cleaner Paid' : 'Pay Cleaner'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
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
        <div className="space-y-6 animate-in fade-in duration-300">
            <h2 className="text-2xl font-bold neon-text">{t('analyticsTitle')}</h2>
            
            {/* Top Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="glass-panel p-5 rounded-xl">
                    <div className="text-[10px] text-muted uppercase tracking-wider mb-1">{t('totalRevenue')}</div>
                    <div className="text-2xl font-bold text-accent">${totalRevenue}</div>
                </div>
                <div className="glass-panel p-5 rounded-xl">
                     <div className="text-[10px] text-muted uppercase tracking-wider mb-1">{t('cleans')}</div>
                    <div className="text-2xl font-bold text-white">{totalCleans}</div>
                </div>
                <div className="glass-panel p-5 rounded-xl">
                     <div className="text-[10px] text-muted uppercase tracking-wider mb-1">{t('clients')}</div>
                    <div className="text-2xl font-bold text-white">{clients.length}</div>
                </div>
                 <div className="glass-panel p-5 rounded-xl">
                     <div className="text-[10px] text-muted uppercase tracking-wider mb-1">{t('properties')}</div>
                    <div className="text-2xl font-bold text-white">{properties.length}</div>
                </div>
                 <div className="glass-panel p-5 rounded-xl">
                     <div className="text-[10px] text-muted uppercase tracking-wider mb-1">{t('employees')}</div>
                    <div className="text-2xl font-bold text-white">{cleaners.length}</div>
                </div>
            </div>

            {/* Cleaner Performance Table */}
            <div className="glass-panel rounded-xl overflow-hidden border border-white/10">
                <div className="p-4 border-b border-white/10 flex items-center">
                    <UserIcon size={16} className="mr-2 text-accent"/>
                    <h3 className="font-bold text-sm uppercase tracking-wide">Cleaner Performance</h3>
                </div>
                <table className="w-full text-left">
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
                                <td className="p-4 font-medium text-white">{stat.name}</td>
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

             {/* Property Performance Table */}
            <div className="glass-panel rounded-xl overflow-hidden border border-white/10">
                <div className="p-4 border-b border-white/10 flex items-center">
                    <Building size={16} className="mr-2 text-accent"/>
                    <h3 className="font-bold text-sm uppercase tracking-wide">Property Performance</h3>
                </div>
                <table className="w-full text-left">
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
            <div className="space-y-6 animate-in fade-in duration-300">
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
                        <table className="w-full text-left text-sm">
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
                                {reports.length === 0 && (
                                    <tr><td colSpan={5} className="p-4 text-center text-muted">No payment history.</td></tr>
                                )}
                                {reports.map(job => (
                                    <tr key={job.id} className="hover:bg-white/5 transition-colors">
                                        <td className="p-4 text-white">{formatDate(job.date)}</td>
                                        <td className="p-4 text-muted">{job.propertyName}</td>
                                        <td className="p-4 text-right font-mono text-white">${job.clientChargeAmount}</td>
                                        <td className="p-4 text-center">
                                            {job.isClientPaid ? (
                                                <span className="text-green-400 text-xs font-bold uppercase border border-green-500/30 px-2 py-1 rounded bg-green-500/10">{t('paid')}</span>
                                            ) : (
                                                <span className="text-orange-400 text-xs font-bold uppercase border border-orange-500/30 px-2 py-1 rounded bg-orange-500/10">{t('pending')}</span>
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
                            <p className="text-muted text-sm">{viewReceiptJob?.id.toUpperCase()}</p>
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
        <div className="space-y-6 animate-in fade-in duration-300">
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
        <div className="space-y-6 animate-in fade-in duration-300">
            <h2 className="text-2xl font-bold neon-text">{t('historyTitle')}</h2>
            
            <div className="space-y-3">
                {historyJobs.map(job => (
                    <div key={job.id} className="glass-card p-4 rounded-xl flex items-center justify-between hover:border-white/20 transition-all">
                        <div className="flex items-start space-x-4">
                             <div className="bg-white/5 p-3 rounded-lg text-center min-w-[60px] border border-white/10">
                                <div className="text-[10px] text-muted uppercase">{new Date(job.date).toLocaleDateString('en-US', { month: 'short'})}</div>
                                <div className="text-xl font-bold text-white">{new Date(job.date).getDate()}</div>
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
        <div className="space-y-6 animate-in fade-in duration-300">
             <div className="flex items-center justify-center mb-6">
                 <div className="bg-white/5 p-1 rounded-lg flex border border-white/10">
                     <button 
                        onClick={() => setActiveTab('PROPERTIES')} 
                        className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'PROPERTIES' ? 'bg-accent text-black shadow-lg shadow-accent/20' : 'text-muted hover:text-white'}`}
                     >
                         {t('properties')}
                     </button>
                     {activeRole !== Role.CLIENT && (
                         <button 
                            onClick={() => setActiveTab('CLIENTS')} 
                            className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'CLIENTS' ? 'bg-accent text-black shadow-lg shadow-accent/20' : 'text-muted hover:text-white'}`}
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
