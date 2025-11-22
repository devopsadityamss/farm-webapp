// src/pages/LoginPage.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login as loginApi } from "../api/authApi";
import { useAuth } from "../context/AuthContext";

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/roles"); // <= 👈 FIXED REDIRECT
    } catch (err) {
      console.error(err);
      setError("Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 to-lime-100">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 border border-emerald-100">
        <h1 className="text-xl font-bold text-center text-emerald-800">
          Welcome back
        </h1>
        <p className="text-center text-sm text-emerald-600 mb-6">
          Log in to continue
        </p>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-emerald-700">Email</label>
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full mt-1 rounded-xl border border-emerald-200 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-300 outline-none"
            />
          </div>

          <div>
            <label className="text-xs text-emerald-700">Password</label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full mt-1 rounded-xl border border-emerald-200 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-300 outline-none"
            />
          </div>

          {error && (
            <p className="text-xs text-red-600 font-medium">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-emerald-600 text-white py-2 text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="mt-6 text-sm text-center">
          <p className="text-emerald-700">
            Don&apos;t have an account?{" "}
            <Link
              to="/signup"
              className="font-semibold text-emerald-700 hover:underline"
            >
              Create a free account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
