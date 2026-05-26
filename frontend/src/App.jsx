import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/layout/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ResidentsPage from './pages/ResidentsPage';
import HouseholdsPage from './pages/HouseholdsPage';
import OfficialsPage from './pages/OfficialsPage';
import DocumentsPage from './pages/DocumentsPage';
import IncidentsPage from './pages/IncidentsPage';
import ComplaintsPage from './pages/ComplaintsPage';
import ReportsPage from './pages/ReportsPage';
import ActivityLogsPage from './pages/ActivityLogsPage';


function PrivateRoute({ children }) {
  const { user, authReady } = useAuth();
  if (!authReady) return null;               
  return user ? children : <Navigate to="/login" replace />;
}

function PublicRoute({ children }) {
  const { user, authReady } = useAuth();
  if (!authReady) return null;               
  return !user ? children : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
            <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
              <Route index element={<DashboardPage />} />
              <Route path="residents" element={<ResidentsPage />} />
              <Route path="households" element={<HouseholdsPage />} />
              <Route path="officials" element={<OfficialsPage />} />
              <Route path="documents" element={<DocumentsPage />} />
              <Route path="incidents" element={<IncidentsPage />} />
              <Route path="complaints" element={<ComplaintsPage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="logs" element={<ActivityLogsPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}