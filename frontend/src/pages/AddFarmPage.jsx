// src/pages/AddFarmPage.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createFarm } from "../api/farmsApi";

const AddFarmPage = () => {
  const navigate = useNavigate();
  const [farmName, setFarmName] = useState("");
  const [area, setArea] = useState("");
  const [saving, setSaving] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createFarm({
        farmName,
        area: area ? Number(area) : null,
      });
      navigate("/farms");
    } catch (err) {
      console.error("Create farm failed", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-green-50 to-sky-100">
      <div className="bg-white/90 max-w-md w-full mx-4 rounded-2xl shadow-xl border border-emerald-100 p-6">
        <h1 className="text-xl font-bold text-emerald-900 mb-4">Add Farm</h1>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-emerald-900 mb-1">
              Farm name
            </label>
            <input
              className="w-full rounded-xl border border-emerald-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              value={farmName}
              onChange={(e) => setFarmName(e.target.value)}
              placeholder="E.g. Cotton Field #1"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-emerald-900 mb-1">
              Area (acres)
            </label>
            <input
              type="number"
              className="w-full rounded-xl border border-emerald-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="Optional"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-xl bg-emerald-600 text-white text-sm font-semibold py-2.5 hover:bg-emerald-700 shadow-md disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save farm"}
          </button>
        </form>

        <button
          onClick={() => navigate(-1)}
          className="mt-3 text-xs text-emerald-700 hover:underline"
        >
          ← Back
        </button>
      </div>
    </div>
  );
};

export default AddFarmPage;
