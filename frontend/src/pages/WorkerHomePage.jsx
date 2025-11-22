// src/pages/WorkerHomePage.jsx
import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const WorkerHomePage = () => {
  const { user, logout, activeRole } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-emerald-50">
      <header className="flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-sky-900">Worker dashboard</h1>
          <p className="text-xs text-sky-800/70">
            {user?.displayName || user?.email}{" "}
            {activeRole && <span>• using role: {activeRole}</span>}
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <Link
            to="/roles"
            className="text-sky-700 font-semibold hover:underline"
          >
            Change roles
          </Link>
          <button
            className="rounded-full border border-sky-300 px-3 py-1 text-sky-800 hover:bg-sky-50"
            onClick={logout}
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        <section className="grid gap-4 md:grid-cols-3 text-sm text-sky-900/80">
          <div className="rounded-2xl bg-white/90 border border-sky-100 p-4 shadow-sm">
            <p className="text-xs text-sky-800/80">Today&apos;s tasks</p>
            <p className="mt-2 text-2xl font-bold text-sky-900">0</p>
          </div>
          <div className="rounded-2xl bg-white/90 border border-sky-100 p-4 shadow-sm">
            <p className="text-xs text-sky-800/80">Assigned farms</p>
            <p className="mt-2 text-2xl font-bold text-sky-900">0</p>
          </div>
          <div className="rounded-2xl bg-white/90 border border-sky-100 p-4 shadow-sm">
            <p className="text-xs text-sky-800/80">Completed today</p>
            <p className="mt-2 text-2xl font-bold text-sky-900">0</p>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 text-sm text-sky-900/80">
          <div className="rounded-2xl bg-white/90 border border-sky-100 p-4 shadow-sm space-y-2">
            <h2 className="text-sm font-semibold text-sky-900">
              Task list (placeholder)
            </h2>
            <p>
              Later you can connect this to a task API so each worker sees
              their assigned jobs with start/end times and locations.
            </p>
          </div>
          <div className="rounded-2xl bg-white/90 border border-sky-100 p-4 shadow-sm space-y-2">
            <h2 className="text-sm font-semibold text-sky-900">
              Farm assignments (placeholder)
            </h2>
            <p>
              This area can list farms that the worker is assigned to, with
              quick navigation and contact details.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default WorkerHomePage;
