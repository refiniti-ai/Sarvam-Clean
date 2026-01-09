import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Job, Role, InventoryOverride, JobStatus, ViewType, Issue, Property, Client, ChecklistItem } from '../types';
import { MOCK_USERS, INITIAL_JOBS, MOCK_PROPERTIES, MOCK_CLIENTS } from '../mockData';
import { translations, Language } from '../translations';

interface AppContextType {
  currentUser: User;
  activeRole: Role;
  jobs: Job[];
  users: User[];
  properties: Property[];
  clients: Client[];
  currentView: ViewType;
  language: Language;
  inspectorChecklist: ChecklistItem[]; // Static list for Admin to edit
  
  switchUser: (userId: string) => void;
  switchRole: (role: Role) => void;
  navigate: (view: ViewType) => void;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof translations['en']) => string;

  // Jobs
  updateJob: (jobId: string, updates: Partial<Job>) => void;
  addJob: (job: Job) => void;
  addInventoryOverride: (override: InventoryOverride) => void;
  addIssue: (jobId: string, issue: Issue) => void;
  
  // Data Access
  getProperty: (id: string) => Property | undefined;
  getClient: (id: string) => Client | undefined;
  
  // CRUD
  addClient: (client: Client) => void;
  updateClient: (id: string, updates: Partial<Client>) => void; // Added
  addProperty: (property: Property) => void;
  updateProperty: (id: string, updates: Partial<Property>) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;
  updateUserAvailability: (userId: string, date: string, isUnavailable: boolean) => void;
  updateInspectorChecklist: (items: ChecklistItem[]) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

interface AppProviderProps {
  children: React.ReactNode;
  authenticatedUser?: User | null;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children, authenticatedUser }) => {
  // Use authenticated user if provided, otherwise fall back to mock user
  const initialUser = authenticatedUser || MOCK_USERS[0];
  const [currentUser, setCurrentUser] = useState<User>(initialUser); 
  const [activeRole, setActiveRole] = useState<Role>(initialUser.roles[0] || Role.ADMIN);
  const [currentView, setCurrentView] = useState<ViewType>('DASHBOARD');

  // Sync with authenticated user when it changes
  useEffect(() => {
    if (authenticatedUser) {
      setCurrentUser(authenticatedUser);
      setActiveRole(authenticatedUser.roles[0] || Role.ADMIN);
    }
  }, [authenticatedUser]);
  
  const [jobs, setJobs] = useState<Job[]>(INITIAL_JOBS);
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [properties, setProperties] = useState<Property[]>(MOCK_PROPERTIES);
  const [clients, setClients] = useState<Client[]>(MOCK_CLIENTS);
  
  // Default Static Inspector Checklist
  const [inspectorChecklist, setInspectorChecklist] = useState<ChecklistItem[]>([
      { id: 'i1', text: 'Check HVAC Filters', requiresPhoto: true, requiresVideo: false, isCompleted: false },
      { id: 'i2', text: 'Verify Smoke Detectors', requiresPhoto: false, requiresVideo: true, isCompleted: false },
      { id: 'i3', text: 'Inspect Roof for Damage', requiresPhoto: true, requiresVideo: false, isCompleted: false },
  ]);
  
  const [language, setLanguage] = useState<Language>('en');

  const switchUser = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (user) {
      setCurrentUser(user);
      setActiveRole(user.roles[0]);
      setCurrentView('DASHBOARD');
    }
  };

  const switchRole = (role: Role) => {
    if (currentUser.roles.includes(role)) {
      setActiveRole(role);
      setCurrentView('DASHBOARD');
    }
  };

  const navigate = (view: ViewType) => setCurrentView(view);

  const t = (key: keyof typeof translations['en']) => {
    return translations[language][key] || key;
  };

  const updateJob = (jobId: string, updates: Partial<Job>) => {
    setJobs(prev => prev.map(job => job.id === jobId ? { ...job, ...updates } : job));
  };

  const addJob = (job: Job) => {
    setJobs(prev => [job, ...prev]);
  };

  const addInventoryOverride = (override: InventoryOverride) => {
    setJobs(prev => prev.map(job => {
      if (job.id === override.jobId) {
        return {
            ...job,
            inventoryOverrides: [...job.inventoryOverrides, override]
        };
      }
      return job;
    }));
  };

  const addIssue = (jobId: string, issue: Issue) => {
    setJobs(prev => prev.map(job => {
      if (job.id === jobId) {
        return { ...job, issues: [...job.issues, issue] };
      }
      return job;
    }));
  };

  const getProperty = (id: string) => properties.find(p => p.id === id);
  const getClient = (id: string) => clients.find(c => c.id === id);

  const addClient = (client: Client) => setClients(prev => [...prev, client]);
  const updateClient = (id: string, updates: Partial<Client>) => {
      setClients(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  };
  
  const addProperty = (property: Property) => setProperties(prev => [...prev, property]);
  
  const updateProperty = (id: string, updates: Partial<Property>) => {
      setProperties(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const updateUser = (id: string, updates: Partial<User>) => {
      setUsers(prev => prev.map(u => u.id === id ? { ...u, ...updates } : u));
      if (currentUser.id === id) {
          setCurrentUser(prev => ({ ...prev, ...updates }));
      }
  };

  const deleteUser = (id: string) => {
      setUsers(prev => prev.filter(u => u.id !== id));
  };

  const updateUserAvailability = (userId: string, date: string, isUnavailable: boolean) => {
      setUsers(prev => prev.map(u => {
          if (u.id !== userId) return u;
          const current = u.availability || [];
          let newAvailability;
          if (isUnavailable) {
              if (!current.includes(date)) newAvailability = [...current, date];
              else newAvailability = current;
          } else {
              newAvailability = current.filter(d => d !== date);
          }
          return { ...u, availability: newAvailability };
      }));
       if (currentUser.id === userId) {
            const current = currentUser.availability || [];
            let newAvailability;
            if (isUnavailable) {
                 if (!current.includes(date)) newAvailability = [...current, date];
                 else newAvailability = current;
            } else {
                newAvailability = current.filter(d => d !== date);
            }
            setCurrentUser(prev => ({ ...prev, availability: newAvailability }));
       }
  };

  const updateInspectorChecklist = (items: ChecklistItem[]) => {
      setInspectorChecklist(items);
  };

  return (
    <AppContext.Provider value={{ 
      currentUser, 
      activeRole, 
      jobs,
      users,
      properties,
      clients,
      currentView,
      language,
      inspectorChecklist,
      switchUser, 
      switchRole, 
      navigate,
      setLanguage,
      t,
      updateJob,
      addJob,
      addInventoryOverride,
      addIssue,
      getProperty,
      getClient,
      addClient,
      updateClient,
      addProperty,
      updateProperty,
      updateUser,
      deleteUser,
      updateUserAvailability,
      updateInspectorChecklist
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};