import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { Role } from './types';
import { AdminDashboard } from './pages/AdminDashboard';
import { CleanerPortal } from './pages/CleanerPortal';
import { InspectorPortal } from './pages/InspectorPortal';
import { ClientPortal } from './pages/ClientPortal';
import { 
    SettingsView, TeamView, ScheduleView, HistoryView, ClientPropertiesManagementView, PayoutsView, AvailabilityView, AnalyticsView, ReportsView, WorkerPayoutsView
} from './pages/Views';

const AppContent = () => {
  const { activeRole, currentView } = useApp();

  const renderContent = () => {
      // 1. SETTINGS is common to all
      if (currentView === 'SETTINGS') return <SettingsView />;

      // 2. Role Specific Routing
      switch (activeRole) {
          case Role.ADMIN:
              switch(currentView) {
                  case 'DASHBOARD': return <AdminDashboard />;
                  case 'TEAM': return <TeamView />;
                  case 'CLIENT_PROPERTIES': return <ClientPropertiesManagementView />;
                  case 'PAYOUTS': return <PayoutsView />;
                  case 'HISTORY': return <HistoryView />; 
                  case 'SCHEDULE': return <ScheduleView />; 
                  case 'ANALYTICS': return <AnalyticsView />;
                  case 'REPORTS': return <ReportsView />;
                  default: return <AdminDashboard />;
              }

          case Role.CLEANER:
              switch(currentView) {
                  case 'DASHBOARD': return <CleanerPortal />;
                  case 'SCHEDULE': return <ScheduleView />;
                  case 'AVAILABILITY': return <AvailabilityView />;
                  case 'HISTORY': return <HistoryView />;
                  case 'PAYOUTS': return <WorkerPayoutsView />;
                  default: return <CleanerPortal />;
              }

          case Role.INSPECTOR:
               switch(currentView) {
                  case 'DASHBOARD': return <InspectorPortal />;
                  case 'SCHEDULE': return <ScheduleView />;
                  case 'AVAILABILITY': return <AvailabilityView />;
                  case 'HISTORY': return <HistoryView />;
                  case 'PAYOUTS': return <WorkerPayoutsView />;
                  default: return <InspectorPortal />;
              }

          case Role.CLIENT:
               switch(currentView) {
                  case 'DASHBOARD': return <ClientPortal />;
                  case 'HISTORY': return <HistoryView />;
                  case 'CLIENT_PROPERTIES': return <ClientPropertiesManagementView />; // Mapped 'My Properties' nav item to PropertiesView
                  case 'REPORTS': return <ReportsView />;
                  default: return <ClientPortal />;
              }
          
          default:
              return <div className="p-10 text-center text-muted">Unknown Role</div>;
      }
  };

  return (
    <Layout>
      {renderContent()}
    </Layout>
  );
};

const App = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;