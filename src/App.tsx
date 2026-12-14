import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/Layout/DashboardLayout';
import Dashboard from './pages/Dashboard';
import Events from './pages/Events';
import CreateEvent from './pages/CreateEvent';
import EditEvent from './pages/EditEvent';
import EventDetails from './pages/EventDetails';
import Users from './pages/Users';
import Tickets from './pages/Tickets';
import TicketPurchase from './pages/TicketPurchase';
import Revenues from './pages/Revenues';
import Notifications from './pages/Notifications';
import Settings from './pages/Settings';
import AuthForm from './components/Auth/AuthForm';
import LandingPage from './pages/LandingPage';
import UserDashboard from './pages/UserDashboard';
import HostDashboard from './pages/HostDashboard';
import TicketConfirmation from './pages/TicketConfirmation';
import { useAuth } from './contexts/AuthContext';

// Role-aware redirect after login
const DashboardRedirect: React.FC = () => {
  const { profile, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
    </div>
  );
  if (!profile) return <Navigate to="/auth" replace />;
  if (profile.role === 'host' || profile.role === 'admin') return <Navigate to="/host" replace />;
  return <Navigate to="/dashboard" replace />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: { background: '#363636', color: '#fff' },
              success: { style: { background: '#10B981' } },
              error: { style: { background: '#EF4444' } },
            }}
          />

          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth" element={<AuthForm />} />
            <Route path="/event/:eventId" element={<EventDetails />} />

            {/* Smart redirect after login */}
            <Route path="/login" element={<DashboardRedirect />} />

            {/* User (Attendee) Dashboard */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={['user', 'admin']}>
                  <UserDashboard />
                </ProtectedRoute>
              }
            />

            {/* Host Dashboard */}
            <Route
              path="/host"
              element={
                <ProtectedRoute allowedRoles={['host', 'admin']}>
                  <HostDashboard />
                </ProtectedRoute>
              }
            />

            {/* Host settings via admin layout */}
            <Route
              path="/host/settings"
              element={
                <ProtectedRoute allowedRoles={['host', 'admin']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Settings />} />
            </Route>

            {/* Ticket Purchase */}
            <Route
              path="/ticket-purchase/:eventId"
              element={
                <ProtectedRoute>
                  <TicketPurchase />
                </ProtectedRoute>
              }
            />

            {/* Ticket Confirmation with QR */}
            <Route
              path="/ticket/:ticketId"
              element={
                <ProtectedRoute>
                  <TicketConfirmation />
                </ProtectedRoute>
              }
            />

            {/* Admin / Host event management routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['host', 'admin']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="events" element={<Events />} />
              <Route path="events/create" element={<CreateEvent />} />
              <Route path="events/edit/:id" element={<EditEvent />} />
              <Route path="users" element={<Users />} />
              <Route path="tickets" element={<Tickets />} />
              <Route path="revenues" element={<Revenues />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="settings" element={<Settings />} />
              <Route path="profile" element={<Settings />} />
            </Route>

            {/* Settings accessible to all logged-in users */}
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Settings />} />
            </Route>

            {/* Legacy redirects */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
