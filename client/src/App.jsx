import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { TicketAnalysisPage } from './pages/TicketAnalysisPage';
import { ReviewQueuePage } from './pages/ReviewQueuePage';
import { AuditLogPage } from './pages/AuditLogPage';
import { TrustMetricsPage } from './pages/TrustMetricsPage';

function ProtectedRoute({ children }) {
  const { user } = useApp();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function AppRoutes() {
  const { user } = useApp();

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to={user.onboardingComplete ? '/dashboard' : '/onboarding'} replace /> : <LoginPage />}
      />
      <Route
        path="/onboarding"
        element={
          <ProtectedRoute>
            <OnboardingPage />
          </ProtectedRoute>
        }
      />
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/analyze" element={<TicketAnalysisPage />} />
        <Route path="/review-queue" element={<ReviewQueuePage />} />
        <Route path="/audit-log" element={<AuditLogPage />} />
        <Route path="/trust-metrics" element={<TrustMetricsPage />} />
      </Route>
      <Route
        path="*"
        element={<Navigate to={user ? (user.onboardingComplete ? '/dashboard' : '/onboarding') : '/login'} replace />}
      />
    </Routes>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}
