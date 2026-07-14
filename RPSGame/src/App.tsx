import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import WelcomeScreen from './screens/WelcomeScreen';
import GameScreen from './screens/GameScreen';
import PlayerWinScreen from './screens/PlayerWinScreen';
import BuddyWinScreen from './screens/BuddyWinScreen';
import GestureLab from './screens/GestureLab';
import LoginPage from './pages/LoginPage';
import AdminPage from './pages/AdminPage';

// Protected Route wrapper for Admin Dashboard
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('adminToken');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Kiosk Route */}
        <Route path="/" element={<WelcomeScreen />} />

        {/* Game Stage Routing */}
        <Route path="/game" element={<GameScreen />} />

        {/* Match Resolutions Routing */}
        <Route path="/win" element={<PlayerWinScreen />} />
        <Route path="/lose" element={<BuddyWinScreen />} />

        {/* Developer Diagnostics Lab */}
        <Route path="/lab" element={<GestureLab />} />

        {/* Admin Login Route */}
        <Route path="/login" element={<LoginPage />} />

        {/* Admin Protected Route */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminPage />
            </ProtectedRoute>
          }
        />

        {/* Fallback Route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

