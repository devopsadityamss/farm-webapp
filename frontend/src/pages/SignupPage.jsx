// src/pages/SignupPage.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register as registerApi } from "../api/authApi";
import { useAuth } from "../context/AuthContext";

const SignupPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { token, user } = await registerApi(email, password, displayName);
      login(token, user);
      navigate("/role");
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-green-100 to-sky-100">
      <div className="max-w-4xl w-full mx-4 grid md:grid-cols-2 gap-8 items-center">
        {/* Left hero */}
        <div className="hidden md:block">
          <h1 className="text-4xl font-extrabold text-emerald-800 mb-4">
            Create your farm workspace 🌾
          </h1>
          <p className="text-emerald-900/70 mb-6">
            Start by creating an account, then choose whether you manage farms
            or work on them.
          </p>
        </div>

        {/* Right card */}
        <div className="bg-white/90 backdrop-blur-xl shadow-xl rounded-2xl p-8 border border-emerald-50">
          <h2 className="text-2xl font-bold text-emerald-900 mb-2 text-center">
            Create account
          </h2>
          <p className="text-sm text-emerald-700/80 mb-6 text-center">
            It takes less than a minute.
          </p>

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-emerald-900 mb-1">
                Name
              </label>
              <input
                type="text"
                className="w-full rounded-xl border border-emerald-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Farmer Rahul"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-emerald-900 mb-1">
                Email
              </label>
              <input
                type="email"
                className="w-full rounded-xl border border-emerald-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-emerald-900 mb-1">
                Password
              </label>
              <input
                type="password"
                className="w-full rounded-xl border border-emerald-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-emerald-700 transition disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="mt-4 text-xs text-center text-emerald-800/80">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-emerald-700 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
