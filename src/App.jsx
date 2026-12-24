
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router";

import { AuthProvider, useAuth } from "./context/AuthContext";

import Settings from "./pages/Settings";
import Login from "./pages/Login";
import MainLayout from "./layouts/MainLayout";
import Dashboard from "./pages/Dashboard";
import IncidentCenter from "./pages/IncidentCenter";
import CreateIncident from "./pages/CreateIncident";
import IncidentDetails from "./pages/IncidentDetails";
import TeamDirectory from "./pages/TeamDirectory";
import TeamMembers from "./pages/TeamMembers";
import TeamAnalytics from "./pages/TeamAnalytics";
import AuditCenter from "./pages/AuditCenter";

function ProtectedRoute() {
  const { isAuthenticated } = useAuth();

  return isAuthenticated
    ? <Outlet />
    : <Navigate to="/login" replace />;
}

function PublicRoute() {
  const { isAuthenticated } = useAuth();

  return isAuthenticated
    ? <Navigate to="/dashboard" replace />
    : <Login />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<PublicRoute />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route
            path="/"
            element={<Navigate to="/dashboard" replace />}
          />

          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/incidents" element={<IncidentCenter />} />
          <Route path="/incidents/new" element={<CreateIncident />} />
          <Route path="/incidents/:id" element={<IncidentDetails />} />
          <Route path="/audit" element={<AuditCenter />} />
          <Route path="/teams" element={<TeamDirectory />} />
          <Route path="/teams/:teamId/members" element={<TeamMembers />} />
          <Route path="/analytics" element={<TeamAnalytics />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
