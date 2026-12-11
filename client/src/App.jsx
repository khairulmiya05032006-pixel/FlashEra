import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import { Box, CircularProgress } from '@mui/material';

// Static imports for initial fast render
import Login from './pages/Login';
import Register from './pages/Register';

// Lazy-loaded routes
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Tasks = lazy(() => import('./pages/Tasks'));
const Notes = lazy(() => import('./pages/Notes'));
const NoteEditor = lazy(() => import('./pages/NoteEditor'));
const CalendarPage = lazy(() => import('./pages/Calendar'));
const Meetings = lazy(() => import('./pages/Meetings'));
const MeetingRoom = lazy(() => import('./pages/MeetingRoom'));
const Documents = lazy(() => import('./pages/Documents'));
const ChatLayout = lazy(() => import('./components/chat/ChatLayout'));

function SuspenseFallback() {
  return (
    <Box display="flex" alignItems="center" justifyContent="center" height="calc(100vh - 4rem)">
      <CircularProgress />
    </Box>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Suspense fallback={<SuspenseFallback />}><Dashboard /></Suspense>} />
              <Route path="/tasks" element={<Suspense fallback={<SuspenseFallback />}><Tasks /></Suspense>} />
              <Route path="/notes" element={<Suspense fallback={<SuspenseFallback />}><Notes /></Suspense>} />
              <Route path="/notes/:id" element={<Suspense fallback={<SuspenseFallback />}><NoteEditor /></Suspense>} />
              <Route path="/calendar" element={<Suspense fallback={<SuspenseFallback />}><CalendarPage /></Suspense>} />
              <Route path="/meetings" element={<Suspense fallback={<SuspenseFallback />}><Meetings /></Suspense>} />
              <Route path="/meetings/:roomCode" element={<Suspense fallback={<SuspenseFallback />}><MeetingRoom /></Suspense>} />
              <Route path="/documents" element={<Suspense fallback={<SuspenseFallback />}><Documents /></Suspense>} />
              <Route path="/chat" element={<Suspense fallback={<SuspenseFallback />}><ChatLayout /></Suspense>} />
              <Route path="/chat/:id" element={<Suspense fallback={<SuspenseFallback />}><ChatLayout /></Suspense>} />
              <Route path="/settings" element={<Suspense fallback={<SuspenseFallback />}><div>Settings</div></Suspense>} />
            </Route>
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;

