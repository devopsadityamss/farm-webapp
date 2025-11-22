// src/api/authApi.js
import api from "./axiosClient";

// Register
export async function register(email, password, displayName) {
  const res = await api.post("/auth/register", {
    email,
    password,
    displayName,
  });
  return res.data; // { token, user }
}

// Login
export async function login(email, password) {
  const res = await api.post("/auth/login", { email, password });
  return res.data; // { token, user }
}

// Update roles: ['farmer','worker',...]
export async function updateRoles(roles) {
  const res = await api.put("/auth/roles", { roles });
  return res.data; // { user }
}

// Update activeRole: 'farmer' | 'worker' | 'trader'
export async function setActiveRole(role) {
  const res = await api.put("/auth/active-role", { role });
  return res.data; // { user }
}
