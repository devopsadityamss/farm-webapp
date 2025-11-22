// src/pages/FarmerDashboardPage.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getFarms } from "../api/farmsApi";

const FarmerDashboardPage = () => {
  const { user, logout, activeRole } = useAuth();
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getFarms();
        setFarms(data);
      } catch (err) {
        console.error("Load farms failed", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const totalArea = farms.reduce((sum, f) => sum + (f.area || 0), 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-lime-50 to-sky-50">
      <header className="flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-emerald-900">
            Farmer dashboard
          </h1>
          <p className="text-xs text-emerald-800/70">
            {user?.displayName || user?.email}{" "}
            {activeRole && <span>• using role: {activeRole}</span>}
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <Link
            to="/roles"
            className="text-emerald-700 font-semibold hover:underline"
          >
            Change roles
          </Link>
          <button
            className="rounded-full border border-emerald-300 px-3 py-1 text-emerald-800 hover:bg-emerald-50"
            onClick={logout}
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* Stats row */}
        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-white/90 border border-emerald-100 p-4 shadow-sm">
            <p className="text-xs text-emerald-700/80">Total farms</p>
            <p className="mt-2 text-2xl font-bold text-emerald-900">
              {farms.length}
            </p>
          </div>
          <div className="rounded-2xl bg-white/90 border border-emerald-100 p-4 shadow-sm">
            <p className="text-xs text-emerald-700/80">Total area (approx)</p>
            <p className="mt-2 text-2xl font-bold text-emerald-900">
              {totalArea || "—"}
            </p>
          </div>
          <div className="rounded-2xl bg-white/90 border border-emerald-100 p-4 shadow-sm">
            <p className="text-xs text-emerald-700/80">Markets & traders</p>
            <p className="mt-2 text-sm text-emerald-900">
              Explore rates & traders in the Market section below.
            </p>
          </div>
        </section>

        {/* Farms overview */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-emerald-900">
              My farms
            </h2>
            <Link
              to="/farms/add"
              className="inline-flex items-center gap-2 rounded-full bg-emerald-600 text-xs text-white font-semibold px-4 py-2 shadow hover:bg-emerald-700"
            >
              + Add farm
            </Link>
          </div>

          {loading && <p className="text-sm text-emerald-800/80">Loading…</p>}

          {!loading && farms.length === 0 && (
            <div className="rounded-2xl bg-white/90 border border-emerald-200 p-6 text-sm text-emerald-800/80">
              You don’t have any farms yet. Click <strong>“Add farm”</strong> to
              create your first one.
            </div>
          )}

          {!loading && farms.length > 0 && (
            <div className="grid gap-4 md:grid-cols-2">
              {farms.map((farm) => (
                <div
                  key={farm._id}
                  className="rounded-2xl bg-white/90 border border-emerald-100 p-4 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <h3 className="text-sm font-semibold text-emerald-900">
                      {farm.farmName}
                    </h3>
                    <p className="mt-1 text-xs text-emerald-800/70">
                      Area: {farm.area || "N/A"}
                    </p>
                  </div>
                  <div className="mt-4 flex justify-between items-center text-xs">
                    <Link
                      to={`/farms/${farm._id}`}
                      className="text-emerald-700 font-semibold hover:underline"
                    >
                      View farm details
                    </Link>
                    <Link
                      to="/farms"
                      className="text-emerald-600 hover:underline"
                    >
                      Open farm list
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Market / trader Discover section */}
        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-emerald-900">
            Market & traders
          </h2>
          <div className="rounded-2xl bg-white/90 border border-emerald-100 p-4 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-sm text-emerald-800/80">
            <p>
              This is a placeholder for a market view where you can discover
              traders, compare prices, and create offers for your harvest.
            </p>
            <Link
              to="/trader"
              className="inline-flex items-center justify-center rounded-full border border-emerald-300 px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
            >
              Open trader dashboard (preview)
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
};

export default FarmerDashboardPage;
