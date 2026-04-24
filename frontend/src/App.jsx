import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';

const LoginPage        = lazy(() => import('./pages/LoginPage'));
const SignupPage        = lazy(() => import('./pages/SignupPage'));
const DashboardPage    = lazy(() => import('./pages/DashboardPage'));
const TasksPage        = lazy(() => import('./pages/TasksPage'));
const ActivityLogsPage = lazy(() => import('./pages/ActivityLogsPage'));
const AppLayout        = lazy(() => import('./components/layout/AppLayout'));
const GoogleSuccess    = lazy(() => import('./pages/GoogleSuccess'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false },
  },
});

function Spinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-50">
      <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

// Guard: redirect to /login if no token in localStorage
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('tf_token');
  if (!token || token === 'null' || token === 'undefined') {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// Guard: redirect to /dashboard if token already exists
const PublicRoute = ({ children }) => {
  const token = localStorage.getItem('tf_token');
  if (token && token !== 'null' && token !== 'undefined') {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Suspense fallback={<Spinner />}>
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />

              {/* Public pages */}
              <Route path="/login"  element={<PublicRoute><LoginPage /></PublicRoute>} />
              <Route path="/signup" element={<PublicRoute><SignupPage /></PublicRoute>} />

              {/* Google OAuth success handler */}
              <Route path="/auth/google/success" element={<GoogleSuccess />} />

              {/* Protected app pages */}
              <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/tasks"     element={<TasksPage />} />
                <Route path="/activity"  element={<ActivityLogsPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </Suspense>

          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: '14px',
                fontWeight: '500',
                borderRadius: '12px',
                padding: '12px 16px',
              },
            }}
          />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
