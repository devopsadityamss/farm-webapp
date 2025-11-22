// src/App.jsx
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage.jsx";
import SignupPage from "./pages/SignupPage.jsx";
import RoleSelectionPage from "./pages/RoleSelectionPage.jsx";
import FarmListPage from "./pages/FarmListPage.jsx";
import AddFarmPage from "./pages/AddFarmPage.jsx";
import WorkerHomePage from "./pages/WorkerHomePage.jsx";
import FarmerDashboardPage from "./pages/FarmerDashboardPage.jsx";
import FarmDetailPage from "./pages/FarmDetailPage.jsx";
import TraderDashboardPage from "./pages/TraderDashboardPage.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

const App = () => {
  return (
    <Routes>
      {/* Redirect root to roles selection always */}
      <Route path="/" element={<Navigate to="/roles" replace />} />

      {/* Auth */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/roles" element={<RoleSelectionPage />} />

      {/* Farmer views */}
      <Route
        path="/farmer"
        element={
          <ProtectedRoute requiredRole="farmer">
            <FarmerDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/farms"
        element={
          <ProtectedRoute requiredRole="farmer">
            <FarmListPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/farms/add"
        element={
          <ProtectedRoute requiredRole="farmer">
            <AddFarmPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/farms/:farmId"
        element={
          <ProtectedRoute requiredRole="farmer">
            <FarmDetailPage />
          </ProtectedRoute>
        }
      />

      {/* Worker dashboard */}
      <Route
        path="/worker"
        element={
          <ProtectedRoute requiredRole="worker">
            <WorkerHomePage />
          </ProtectedRoute>
        }
      />

      {/* Trader dashboard */}
      <Route
        path="/trader"
        element={
          <ProtectedRoute requiredRole="trader">
            <TraderDashboardPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<div className="p-4">Not found</div>} />
    </Routes>
  );
};

export default App;
