import { Routes, Route, Navigate } from "react-router-dom";

import AuthPage from "../pages/authPage";
import Dashboard from "../pages/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import Reports from "../pages/Reports";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route path="/login" element={<AuthPage key="login" />} />

      <Route
        path="/register"
        element={<AuthPage key="register" isRegister />}
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedRoute>
            <Reports />
          </ProtectedRoute>
        }
      />
    </Routes>

  );
}

export default App;