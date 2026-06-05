import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import AppLayout, { PageKey } from './components/AppLayout';
import LoginPage from './components/LoginPage';
import DashboardPage from './pages/DashboardPage';
import CamerasPage from './pages/CamerasPage';
import ViolationsPage from './pages/ViolationsPage';
import FinesPage from './pages/FinesPage';
import AppealsPage from './pages/AppealsPage';
import VehiclesPage from './pages/VehiclesPage';
import UsersPage from './pages/UsersPage';
import NotificationsPage from './pages/NotificationsPage';
import ProfilePage from './pages/ProfilePage';

const PAGE_MAP: Record<PageKey, React.ReactNode> = {
  dashboard: <DashboardPage />,
  cameras: <CamerasPage />,
  violations: <ViolationsPage />,
  fines: <FinesPage />,
  appeals: <AppealsPage />,
  vehicles: <VehiclesPage />,
  users: <UsersPage />,
  notifications: <NotificationsPage />,
  profile: <ProfilePage />,
};

function AppContent() {
  const { user } = useAuth();
  const [currentPage, setCurrentPage] = useState<PageKey>('dashboard');

  if (!user) return <LoginPage />;

  return (
    <AppLayout currentPage={currentPage} onNavigate={setCurrentPage}>
      {PAGE_MAP[currentPage]}
    </AppLayout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
