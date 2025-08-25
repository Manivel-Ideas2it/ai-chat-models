import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { PrivateRoute } from './components/PrivateRoute';
import { useAuthStore } from './stores/authStore';
import  {DashboardPage}  from './pages/DashboardPage';
import { SettingsPage } from './pages/SettingsPage';
import { ToastProvider } from './contexts/ToastContext';
import { SidebarProvider } from './contexts/SidebarContext';

// const DashboardPage = () => <div>Dashboard (placeholder)</div>;

const App: React.FC = () => {
  const rehydrate = useAuthStore((s) => s.rehydrate);
  useEffect(() => {
    rehydrate();
  }, [rehydrate]);

  return (
    <ToastProvider>
      <SidebarProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/dashboard"
              element={
                // <PrivateRoute>
                  <DashboardPage />
                // </PrivateRoute>
              }
            />
            <Route
              path="/settings"
              element={
                // <PrivateRoute>
                  <SettingsPage />
                // </PrivateRoute>
              }
            />
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </SidebarProvider>
    </ToastProvider>
  );
};

export default App;
