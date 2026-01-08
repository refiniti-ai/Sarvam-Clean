import React from 'react';
import { useApp } from '../context/AppContext';
import { Role, ViewType } from '../types';
import { 
  LayoutDashboard, 
  Calendar, 
  Settings,
  Bell,
  Users,
  History,
  DollarSign,
  Clock,
  PieChart,
  FileText,
  Briefcase
} from 'lucide-react';
import { MOCK_USERS } from '../mockData';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, activeRole, switchRole, switchUser, currentView, navigate, language, setLanguage, t } = useApp();
  const [isProfileOpen, setIsProfileOpen] = React.useState(false);

  const NavItem = ({ icon: Icon, label, view }: { icon: any, label: string, view: ViewType }) => (
    <div 
        onClick={() => navigate(view)}
        className={`flex items-center space-x-3 px-4 py-3 rounded-lg cursor-pointer transition-all duration-200 border border-transparent ${
          currentView === view 
            ? 'bg-accent/10 text-accent border-accent/20 shadow-[0_0_15px_rgba(163,230,53,0.1)]' 
            : 'text-muted hover:text-white hover:bg-white/5'
        }`}
    >
      <Icon size={18} />
      <span className="font-medium text-sm">{label}</span>
    </div>
  );

  return (
    <div className="min-h-screen text-text flex font-sans">
      {/* Sidebar - Desktop */}
      <aside className="w-64 glass-panel hidden md:flex flex-col fixed h-full z-10 transition-all duration-300 border-r border-white/5">
        <div className="p-6">
          <h1 className="text-2xl font-bold tracking-tighter text-white neon-text">
            SARVAM <span className="text-accent">OPS</span>
          </h1>
          <div className="mt-2 text-[10px] text-accent tracking-widest font-mono uppercase bg-accent/10 inline-block px-2 py-0.5 rounded border border-accent/20">
            {t(activeRole.toLowerCase() as any)} Portal
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          <NavItem icon={LayoutDashboard} label={t('dashboard')} view="DASHBOARD" />
          
          {activeRole === Role.ADMIN && (
            <>
                <NavItem icon={PieChart} label={t('analytics')} view="ANALYTICS" />
                <NavItem icon={Users} label={t('team')} view="TEAM" />
                <NavItem icon={Briefcase} label={t('clientsProperties')} view="CLIENT_PROPERTIES" />
                <NavItem icon={FileText} label={t('reports')} view="REPORTS" />
                <NavItem icon={DollarSign} label={t('payouts')} view="PAYOUTS" />
            </>
          )}

          {activeRole === Role.CLIENT && (
             <>
                 <NavItem icon={DollarSign} label={t('paymentsSupport')} view="REPORTS" />
                 <NavItem icon={Briefcase} label={t('myProperties')} view="CLIENT_PROPERTIES" />
                 <NavItem icon={History} label={t('history')} view="HISTORY" />
             </>
          )}

          {(activeRole === Role.CLEANER || activeRole === Role.INSPECTOR) && (
            <>
              <NavItem icon={Calendar} label={t('schedule')} view="SCHEDULE" />
              <NavItem icon={Clock} label={t('availability')} view="AVAILABILITY" />
              <NavItem icon={DollarSign} label={t('payouts')} view="PAYOUTS" />
              <NavItem icon={History} label={t('history')} view="HISTORY" />
            </>
          )}
          <NavItem icon={Settings} label={t('settings')} view="SETTINGS" />
        </nav>

        <div className="p-4 border-t border-white/10 space-y-4 bg-black/20">
             {/* Language Switch */}
             <div className="flex bg-black/40 rounded p-1 border border-white/5">
                <button 
                    onClick={() => setLanguage('en')} 
                    className={`flex-1 text-[10px] py-1 rounded transition-colors ${language === 'en' ? 'bg-accent text-black font-bold shadow-[0_0_10px_rgba(163,230,53,0.3)]' : 'text-muted'}`}
                >EN</button>
                <button 
                    onClick={() => setLanguage('es')} 
                    className={`flex-1 text-[10px] py-1 rounded transition-colors ${language === 'es' ? 'bg-accent text-black font-bold shadow-[0_0_10px_rgba(163,230,53,0.3)]' : 'text-muted'}`}
                >ES</button>
             </div>

            {/* Dev Helper */}
            <div>
                <label className="text-[9px] uppercase text-muted block mb-1 tracking-wider">Dev: Switch User</label>
                <select 
                    className="w-full bg-black/40 text-xs p-2 rounded text-muted outline-none border border-white/10 focus:border-accent"
                    value={currentUser.id}
                    onChange={(e) => switchUser(e.target.value)}
                >
                    {MOCK_USERS.map(u => (
                        <option key={u.id} value={u.id}>{u.name} ({u.roles.join(',')})</option>
                    ))}
                </select>
            </div>

            <div className="flex items-center space-x-3 pt-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent to-green-600 flex items-center justify-center text-black font-bold text-xs ring-2 ring-black">
                    {currentUser.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate text-white">{currentUser.name}</p>
                    <p className="text-[10px] text-muted truncate uppercase tracking-wider">{activeRole}</p>
                </div>
            </div>
             
             {/* Portal Switcher */}
             {currentUser.roles.length > 1 && (
                <div className="flex gap-2 pt-1">
                    {currentUser.roles.map(r => (
                        <button 
                            key={r}
                            onClick={() => switchRole(r)}
                            className={`flex-1 text-[9px] py-1.5 rounded border transition-all ${activeRole === r ? 'border-accent text-accent bg-accent/10 shadow-[0_0_8px_rgba(163,230,53,0.2)]' : 'border-white/10 text-muted hover:border-white/30'}`}
                        >
                            {r.substring(0,3)}
                        </button>
                    ))}
                </div>
            )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 flex flex-col min-h-screen relative z-0">
        {/* Mobile Header */}
        <header className="md:hidden h-16 glass-panel border-b border-white/10 flex items-center justify-between px-4 sticky top-0 z-20">
             <h1 className="text-xl font-bold tracking-tighter neon-text">
                <span className="text-accent">OPS</span>
             </h1>
             <div className="flex items-center gap-2">
                <div className="text-[10px] px-2 py-1 rounded bg-accent/10 text-accent border border-accent/20">{activeRole}</div>
                <Bell className="text-muted" size={20} />
             </div>
        </header>

        <div className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto animate-in fade-in duration-500">
            {children}
        </div>
      </main>
    </div>
  );
};