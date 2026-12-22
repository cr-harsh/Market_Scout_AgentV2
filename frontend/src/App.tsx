import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ResearchStoreProvider } from './hooks/useResearchStore';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { NewResearchPage } from './pages/NewResearchPage';
import { WorkflowPage } from './pages/WorkflowPage';
import { ReportPage } from './pages/ReportPage';
import { ReportsIndexPage } from './pages/ReportsIndexPage';
import { HistoryPage } from './pages/HistoryPage';
import { HITLSandboxPage } from './pages/HITLSandboxPage';

const HomeRoute: React.FC = () => {
  const { user, isLoading } = useAuth();
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#070A10] flex items-center justify-center text-zinc-400 text-xs font-mono">
        Loading Market Scout...
      </div>
    );
  }
  if (!user) {
    return <LandingPage />;
  }
  return (
    <AppLayout>
      <DashboardPage />
    </AppLayout>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ResearchStoreProvider>
          <Routes>
            {/* Public Editorial Landing & Auth Routes */}
            <Route path="/landing" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />

            {/* Smart Root: Landing when signed out, Command Center when signed in */}
            <Route path="/" element={<HomeRoute />} />
            <Route
              path="/research/new"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <NewResearchPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/workflow"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <WorkflowPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/report/:id"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ReportPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/reports"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ReportsIndexPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/history"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <HistoryPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/hitl-sandbox"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <HITLSandboxPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ResearchStoreProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
