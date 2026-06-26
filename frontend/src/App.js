import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Navbar from './components/Layout/Navbar';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import MatchesPage from './pages/MatchesPage';
import SkillsPage from './pages/SkillsPage';
import ChatPage from './pages/ChatPage';
import SessionsPage from './pages/SessionsPage';
import LeaderboardPage from './pages/LeaderboardPage';
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import VerifyOtpPage from "./pages/VerifyOtpPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";

// Protected layout wrapper
const ProtectedLayout = () => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div className="spinner" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
};

// Public route (redirect to dashboard if already logged in)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
};

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: 'var(--bg-card)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border)',
                fontFamily: 'var(--font-body)',
                fontSize: '14px',
              },
              success: { iconTheme: { primary: '#00D4A4', secondary: '#0A0B14' } },
              error: { iconTheme: { primary: '#FF6B6B', secondary: '#0A0B14' } },
            }}
          />
          <Routes>
           {/* Public */}
<Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />

<Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

<Route
  path="/forgot-password"
  element={
    <PublicRoute>
      <ForgotPasswordPage />
    </PublicRoute>
  }
/>

<Route
  path="/verify-otp"
  element={
    <PublicRoute>
      <VerifyOtpPage />
    </PublicRoute>
  }
/>

<Route
  path="/reset-password"
  element={
    <PublicRoute>
      <ResetPasswordPage />
    </PublicRoute>
  }
/>
            {/* Protected */}
            <Route element={<ProtectedLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/matches" element={<MatchesPage />} />
              <Route path="/skills" element={<SkillsPage />} />
              <Route path="/chat" element={<ChatPage />} />
              <Route path="/sessions" element={<SessionsPage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
            </Route>

            {/* Fallback */}
            <Route path="/" element={<Navigate to="/login" replace />} />
<Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
