import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Role, ViewType, JobStatus } from '../types';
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
  Briefcase,
  X,
  Menu,
  CheckCircle,
  AlertCircle,
  Info,
  LogOut
} from 'lucide-react';
import { MOCK_USERS } from '../mockData';

// Notification type
interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning';
  time: string;
  read: boolean;
}

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, activeRole, switchRole, switchUser, currentView, navigate, language, setLanguage, t, jobs } = useApp();
  const { logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const handleLogout = async () => {
    setIsSidebarOpen(false);
    await logout();
  };

  // Generate notifications based on jobs
  useEffect(() => {
    const newNotifications: Notification[] = [];
    
    // Get recent jobs for notifications
    const recentJobs = jobs.slice(0, 5);
    
    recentJobs.forEach((job, index) => {
      if (job.status === JobStatus.REQUESTED) {
        newNotifications.push({
          id: `notif-${job.id}`,
          title: 'New Service Request',
          message: `${job.propertyName} has requested a cleaning service`,
          type: 'warning',
          time: 'Just now',
          read: false
        });
      } else if (job.status === JobStatus.COMPLETED) {
        newNotifications.push({
          id: `notif-${job.id}`,
          title: 'Job Completed',
          message: `Cleaning at ${job.propertyName} has been completed`,
          type: 'success',
          time: '1 hour ago',
          read: index > 0
        });
      } else if (job.status === JobStatus.SCHEDULED) {
        newNotifications.push({
          id: `notif-${job.id}`,
          title: 'Upcoming Job',
          message: `${job.propertyName} scheduled for ${job.date}`,
          type: 'info',
          time: '2 hours ago',
          read: true
        });
      }
    });

    setNotifications(newNotifications.slice(0, 5));
  }, [jobs]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle size={16} className="text-green-400" />;
      case 'warning': return <AlertCircle size={16} className="text-amber-400" />;
      default: return <Info size={16} className="text-accent" />;
    }
  };

  // Close sidebar when view changes
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [currentView]);

  // Prevent body scroll when sidebar is open
  useEffect(() => {
    if (isSidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isSidebarOpen]);

  const NavItem = ({ icon: Icon, label, view }: { icon: any, label: string, view: ViewType }) => (
    <div 
        onClick={() => {
          navigate(view);
          setIsSidebarOpen(false);
        }}
        className={`flex items-center space-x-3 px-4 py-3.5 rounded-2xl cursor-pointer transition-all duration-300 border ${
          currentView === view 
            ? 'bg-gradient-to-r from-accent-dark/20 to-accent/20 text-accent border-accent/30 shadow-[0_0_20px_rgba(93,200,239,0.15)]' 
            : 'text-muted-light hover:text-white hover:bg-white/5 border-transparent hover:border-white/10'
        }`}
    >
      <Icon size={20} className={currentView === view ? 'drop-shadow-[0_0_6px_rgba(93,200,239,0.5)]' : ''} />
      <span className="font-semibold text-sm tracking-wide">{label}</span>
    </div>
  );

  const renderNavItems = () => {
    return (
      <>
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
      </>
    );
  };

  return (
    <div className="min-h-screen text-text flex flex-col font-sans bg-background">
      {/* Top Header Bar - Always visible */}
      <header className="h-16 md:h-20 bg-background/95 backdrop-blur-2xl border-b border-white/10 flex items-center justify-between px-4 md:px-6 sticky top-0 z-[90] shadow-[0_4px_30px_rgba(0,0,0,0.3)] w-full">
        <div className="flex items-center gap-3 md:gap-4">
          {/* Hamburger Menu Button */}
          <button 
            className="p-2.5 md:p-3 rounded-xl bg-gradient-to-br from-accent-dark to-accent shadow-lg shadow-accent/25 transition-all duration-300 active:scale-95 flex items-center justify-center hover:shadow-[0_0_25px_rgba(93,200,239,0.4)]"
            onClick={() => setIsSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={22} className="text-white" />
          </button>
          <div className="flex flex-col">
            <h1 className="text-lg md:text-2xl font-bold tracking-tight neon-text font-heading leading-none">
              SARVAM <span className="gradient-text-static">OPS</span>
            </h1>
            <div className="text-[8px] md:text-[10px] text-accent font-bold uppercase tracking-[0.15em] md:tracking-[0.2em] mt-1">{activeRole} PORTAL</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {/* User Avatar - Desktop */}
          <div className="hidden md:flex items-center gap-3 bg-white/5 rounded-2xl px-4 py-2 border border-white/10">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-dark to-accent flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-accent/30">
              {currentUser.name[0]}
            </div>
            <div className="flex flex-col">
              <p className="text-sm font-bold text-white leading-tight">{currentUser.name}</p>
              <p className="text-[9px] text-accent uppercase tracking-wider font-semibold">{activeRole}</p>
            </div>
          </div>
          {/* Notification Bell */}
          <div className="relative">
            <button 
              className="relative p-2.5 rounded-xl bg-white/5 border border-white/10 text-muted-light hover:text-white hover:bg-white/10 hover:border-accent/30 active:scale-90 transition-all duration-300"
              onClick={() => setIsNotificationOpen(!isNotificationOpen)}
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-accent rounded-full border-2 border-background shadow-[0_0_12px_rgba(93,200,239,0.6)] flex items-center justify-center text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notification Dropdown */}
            {isNotificationOpen && (
              <>
                <div className="fixed inset-0 z-[80]" onClick={() => setIsNotificationOpen(false)} />
                <div className="absolute right-0 top-14 w-80 md:w-96 bg-background-light border border-white/10 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.5)] z-[85] overflow-hidden ">
                  <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5">
                    <h3 className="font-bold text-sm text-white uppercase tracking-wider">Notifications</h3>
                    {unreadCount > 0 && (
                      <button 
                        onClick={markAllRead}
                        className="text-[10px] text-accent hover:text-white font-bold uppercase tracking-wider transition-colors"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center text-muted text-sm">No notifications</div>
                    ) : (
                      notifications.map(notif => (
                        <div 
                          key={notif.id} 
                          className={`p-4 border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer ${!notif.read ? 'bg-accent/5' : ''}`}
                          onClick={() => setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, read: true } : n))}
                        >
                          <div className="flex items-start gap-3">
                            <div className="mt-0.5">{getNotificationIcon(notif.type)}</div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-1">
                                <span className={`font-bold text-sm ${!notif.read ? 'text-white' : 'text-muted-light'}`}>{notif.title}</span>
                                {!notif.read && <span className="w-2 h-2 bg-accent rounded-full"></span>}
                              </div>
                              <p className="text-xs text-muted truncate">{notif.message}</p>
                              <span className="text-[10px] text-muted/60 mt-1 block">{notif.time}</span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="p-3 border-t border-white/10 bg-white/5">
                    <button 
                      className="w-full py-2 text-xs text-accent hover:text-white font-bold uppercase tracking-wider transition-colors"
                      onClick={() => {
                        setIsNotificationOpen(false);
                        navigate('SETTINGS');
                      }}
                    >
                      View all notifications
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Sidebar Overlay */}
      <div 
        className={`fixed inset-0 bg-[rgba(2,14,26,0.9)] backdrop-blur-md z-[100] transition-all duration-500 ${isSidebarOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}`}
        onClick={() => setIsSidebarOpen(false)}
      />

      {/* Sidebar Drawer */}
      <aside className={`fixed top-0 left-0 w-[300px] md:w-[320px] max-w-[90vw] h-full glass-panel z-[110] transition-transform duration-500 ease-out border-r border-white/10 shadow-[0_0_80px_rgba(0,0,0,0.6)] flex flex-col overflow-hidden ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {/* Sidebar Header */}
        <div className="p-5 md:p-6 flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-accent/5 to-transparent">
          <div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white neon-text font-heading">
              SARVAM <span className="gradient-text-static">OPS</span>
            </h1>
            <div className="mt-2 text-[9px] md:text-[10px] text-accent tracking-[0.2em] font-bold uppercase bg-accent/10 inline-block px-3 py-1 rounded-full border border-accent/20">
              {t(activeRole.toLowerCase() as any)} Portal
            </div>
          </div>
          <button 
            className="w-10 h-10 md:w-11 md:h-11 flex items-center justify-center bg-white/5 border border-white/10 rounded-full text-white hover:bg-accent/20 hover:border-accent hover:shadow-[0_0_20px_rgba(93,200,239,0.3)] transition-all"
            onClick={() => setIsSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {renderNavItems()}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 md:p-5 border-t border-white/10 space-y-4 bg-black/30 backdrop-blur-sm flex-shrink-0">
          {/* Language Switch */}
          <div className="flex bg-black/40 rounded-full p-1 border border-white/10">
            <button 
                onClick={() => setLanguage('en')} 
                className={`flex-1 text-[10px] md:text-xs py-2 rounded-full transition-all duration-300 font-bold tracking-wider ${language === 'en' ? 'bg-gradient-to-r from-accent-dark to-accent text-white shadow-lg shadow-accent/20' : 'text-muted hover:text-white'}`}
            >ENGLISH</button>
            <button 
                onClick={() => setLanguage('es')} 
                className={`flex-1 text-[10px] md:text-xs py-2 rounded-full transition-all duration-300 font-bold tracking-wider ${language === 'es' ? 'bg-gradient-to-r from-accent-dark to-accent text-white shadow-lg shadow-accent/20' : 'text-muted hover:text-white'}`}
            >ESPAÑOL</button>
          </div>

          {/* User Info */}
          <div className="flex items-center space-x-3 bg-black/30 rounded-2xl p-3 md:p-4 border border-white/10">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-gradient-to-br from-accent-dark to-accent flex items-center justify-center text-white font-bold text-base md:text-lg shadow-xl shadow-accent/30 ring-2 ring-background">
                {currentUser.name[0]}
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm md:text-base font-bold truncate text-white">{currentUser.name}</p>
                <p className="text-[10px] md:text-xs text-accent truncate uppercase tracking-[0.15em] font-bold">{activeRole}</p>
            </div>
          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/40 rounded-xl text-red-400 hover:text-red-300 transition-all duration-300 group"
          >
            <LogOut size={18} className="group-hover:-translate-x-0.5 transition-transform" />
            <span className="text-xs md:text-sm font-bold uppercase tracking-wider">Sign Out</span>
          </button>
          
          {/* Portal Switcher */}
          {currentUser.roles.length > 1 && (
            <div className="space-y-2">
                <label className="text-[9px] md:text-[10px] uppercase text-muted block mb-2 tracking-[0.15em] ml-1 font-bold">Switch Portal</label>
                <div className="grid grid-cols-2 gap-2">
                    {currentUser.roles.map(r => (
                        <button 
                            key={r}
                            onClick={() => {
                              switchRole(r);
                              setIsSidebarOpen(false);
                            }}
                            className={`text-[9px] md:text-[10px] font-bold py-2.5 md:py-3 rounded-xl border transition-all duration-300 ${activeRole === r ? 'border-accent text-accent bg-accent/15 shadow-[0_0_15px_rgba(93,200,239,0.15)]' : 'border-white/10 text-muted hover:border-accent/30 hover:text-accent/70'}`}
                        >
                            {r}
                        </button>
                    ))}
                </div>
            </div>
          )}

          {/* Dev Helper */}
          <div className="pt-1">
            <label className="text-[9px] uppercase text-muted block mb-2 tracking-[0.15em] ml-1 font-bold italic">Dev: Switch User</label>
            <select 
                className="w-full bg-black/40 text-xs md:text-sm p-3 rounded-xl text-white outline-none border border-white/10 focus:border-accent transition-all"
                value={currentUser.id}
                onChange={(e) => {
                  switchUser(e.target.value);
                  setIsSidebarOpen(false);
                }}
            >
                {MOCK_USERS.map(u => (
                    <option key={u.id} value={u.id}>{u.name} ({u.roles.join(',')})</option>
                ))}
            </select>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-[calc(100vh-64px)] md:min-h-[calc(100vh-80px)] relative overflow-x-hidden w-full">
        <div className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};
