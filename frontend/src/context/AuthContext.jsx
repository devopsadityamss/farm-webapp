// src/context/AuthContext.jsx
import React, { createContext, useContext, useState } from "react";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();

  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  });

  const [activeRole, setActiveRole] = useState(() => {
    const stored = localStorage.getItem("activeRole");
    return stored || null;
  });

  // 🔐 FIXED: login now calls backend correctly
  const login = async (email, password) => {
    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) throw new Error("Invalid credentials");

      const data = await res.json();
      const { token: newToken, user: newUser } = data;

      // Save in state + storage
      setToken(newToken);
      setUser(newUser);
      localStorage.setItem("token", newToken);
      localStorage.setItem("user", JSON.stringify(newUser));

      // Setup default role
      const defaultRole =
        newUser.activeRole || (newUser.roles && newUser.roles[0]) || null;

      if (defaultRole) {
        setActiveRole(defaultRole);
        localStorage.setItem("activeRole", defaultRole);
      }

      return true;
    } catch (err) {
      console.error("Login error:", err);
      throw err;
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setActiveRole(null);

    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("activeRole");

    navigate("/login"); // 🔁 Return to login after logout
  };

  // ➕ Optional helper for updating user locally
  const updateUser = (patch) => {
    setUser((prev) => {
      const updated = { ...(prev || {}), ...patch };
      localStorage.setItem("user", JSON.stringify(updated));
      return updated;
    });
  };

  const changeActiveRole = (role) => {
    setActiveRole(role);
    localStorage.setItem("activeRole", role);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        activeRole,
        login,
        logout,
        updateUser,
        setActiveRole: changeActiveRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
