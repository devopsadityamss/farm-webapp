// src/pages/FarmListPage.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getFarms, deleteFarm } from "../api/farmsApi";
import { useAuth } from "../context/AuthContext.jsx";

const FarmListPage = () => {
  const { user, logout, activeRole } = useAuth();
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadFarms = async () => {
    try {
      const data = await getFarms();
      setFarms(data);
    } catch (err) {
      console.error("Failed to load farms", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFarms();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this farm?")) return;
    try {
      await deleteFarm(id);
      loadFarms();
    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-sky-100">
      <header className="flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-emerald-900">My Farms</h1>
          <p className="text-xs text-emerald-800/70">
            {user?.displayName || user?.email}{" "}
            {activeRole && <span>• using role: {activeRole}</span>}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Link
            to="/role"
            className="text-xs text-emerald-700 font-semibold hover:underline"
          >
            Change roles
          </Link>
          <button
            className="text-xs text-red-600 font-semibold hover:underline"
            onClick={logout}
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-sm font-semibold text-emerald-900">
            Farm overview
          </h2>
          <Link
            to="/farms/add"
            className="inline-flex items-center gap-2 rounded-full bg-emerald-600 text-white text-xs font-semibold px-4 py-2 shadow hover:bg-emerald-700"
          >
            + Add Farm
          </Link>
        </div>

        {loading && <p>Loading farms…</p>}

        {!loading && farms.length === 0 && (
          <div className="mt-4 rounded-2xl bg-white/80 border border-dashed border-emerald-200 p-6 text-center text-sm text-emerald-800/80">
            You don’t have any farms yet. Click{" "}
            <span className="font-semibold">“Add Farm”</span> to create one.
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-4">
          {farms.map((farm) => (
            <div
              key={farm._id}
              className="bg-white/90 rounded-2xl shadow-sm border border-emerald-100 p-4 flex justify-between items-start"
            >
              <div>
                <h3 className="font-semibold text-emerald-900">
                  {farm.farmName}
                </h3>
                {farm.area && (
                  <p className="text-xs text-emerald-800/80 mt-1">
                    Area: {farm.area} acres
                  </p>
                )}
              </div>
              <button
                onClick={() => handleDelete(farm._id)}
                className="text-xs text-red-500 hover:underline"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default FarmListPage;
