import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { NotificationProvider } from './context/NotificationContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import { Box, CircularProgress } from '@mui/material';

// Static imports for initial fast render
import Login from './pages/Login';
import Register from './pages/Register';
import Landing from './pages/Landing';

// Lazy-loaded workspace routes
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Tasks = lazy(() => import('./pages/Tasks'));
const Notes = lazy(() => import('./pages/Notes'));
const NoteEditor = lazy(() => import('./pages/NoteEditor'));
const CalendarPage = lazy(() => import('./pages/Calendar'));
const Meetings = lazy(() => import('./pages/Meetings'));
const MeetingRoom = lazy(() => import('./pages/MeetingRoom'));
const Documents = lazy(() => import('./pages/Documents'));
const ChatLayout = lazy(() => import('./components/chat/ChatLayout'));
const Settings = lazy(() => import('./pages/Settings'));
const NotificationsPage = lazy(() => import('./pages/Notifications'));

function SuspenseFallback() {
  return (
    <Box display="flex" alignItems="center" justifyContent="center" height="calc(100vh - 4rem)">
      <CircularProgress sx={{ color: 'var(--color-brand, #FF3E00)' }} />
    </Box>
  );
}

// Root route resolver: Renders Landing for visitors, Dashboard for logged-in users
function RootRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <Box display="flex" alignItems="center" justifyContent="center" height="100vh" bgcolor="var(--color-bg, #0A0E17)">
        <CircularProgress sx={{ color: 'var(--color-brand, #FF3E00)' }} />
      </Box>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Landing />;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<RootRoute />} />
      <Route path="/landing" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
    
      {/* Protected Workspace Pages */}
      <Route element={<ProtectedRoute />}>
        <Route path="/meetings/:roomCode" element={<Suspense fallback={<SuspenseFallback />}><MeetingRoom /></Suspense>} />
        
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Suspense fallback={<SuspenseFallback />}><Dashboard /></Suspense>} />
          <Route path="/tasks" element={<Suspense fallback={<SuspenseFallback />}><Tasks /></Suspense>} />
          <Route path="/notes" element={<Suspense fallback={<SuspenseFallback />}><Notes /></Suspense>} />
          <Route path="/notes/:id" element={<Suspense fallback={<SuspenseFallback />}><NoteEditor /></Suspense>} />
          <Route path="/calendar" element={<Suspense fallback={<SuspenseFallback />}><CalendarPage /></Suspense>} />
          <Route path="/meetings" element={<Suspense fallback={<SuspenseFallback />}><Meetings /></Suspense>} />
          <Route path="/documents" element={<Suspense fallback={<SuspenseFallback />}><Documents /></Suspense>} />
          <Route path="/chat" element={<Suspense fallback={<SuspenseFallback />}><ChatLayout /></Suspense>} />
          <Route path="/chat/:id" element={<Suspense fallback={<SuspenseFallback />}><ChatLayout /></Suspense>} />
          <Route path="/settings" element={<Suspense fallback={<SuspenseFallback />}><Settings /></Suspense>} />
          <Route path="/notifications" element={<Suspense fallback={<SuspenseFallback />}><NotificationsPage /></Suspense>} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <AppRoutes />
          </Router>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
