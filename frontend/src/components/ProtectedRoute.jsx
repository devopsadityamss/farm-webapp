// src/components/ProtectedRoute.jsx
import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const ProtectedRoute = ({ children, requiredRole }) => {
  const { token, activeRole } = useAuth();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && activeRole !== requiredRole) {
    return <Navigate to="/roles" replace />;
  }

  return children;
};

export default ProtectedRoute;
