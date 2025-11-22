// src/pages/FarmDetailPage.jsx
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getFarmById } from "../api/farmsApi";
import {
  getSoilTestsForFarm,
  createSoilTest,
  deleteSoilTest,
} from "../api/soilTestsApi";
import {
  getCropPlanForFarm,
  createCropPlan,
  updateCropPlan,
} from "../api/cropPlansApi";

const FarmDetailPage = () => {
  const { farmId } = useParams();
  const { user, logout, activeRole } = useAuth();

  const [farm, setFarm] = useState(null);
  const [soilTests, setSoilTests] = useState([]);
  const [cropPlan, setCropPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("overview");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [farmData, soilData, planData] = await Promise.all([
          getFarmById(farmId),
          getSoilTestsForFarm(farmId),
          getCropPlanForFarm(farmId),
        ]);

        setFarm(farmData);
        setSoilTests(soilData || []);
        setCropPlan(planData || null);
      } catch (err) {
        console.error("Load farm detail failed", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [farmId]);

  const handleSoilTestCreated = (test) => {
    setSoilTests((prev) => [test, ...prev]);
  };

  const handleSoilTestDeleted = (id) => {
    setSoilTests((prev) => prev.filter((t) => t._id !== id));
  };

  const handleCropPlanSaved = (plan) => {
    setCropPlan(plan);
  };

  if (loading) {
    return <div className="p-4 text-sm text-emerald-800/80">Loading…</div>;
  }

  if (!farm) {
    return <div className="p-4 text-sm text-red-700">Farm not found</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-lime-50 to-sky-50">
      <header className="flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-emerald-900">
            {farm.farmName}
          </h1>
          <p className="text-xs text-emerald-800/70">
            {user?.displayName || user?.email}{" "}
            {activeRole && <span>• using role: {activeRole}</span>}
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <Link
            to="/farmer"
            className="text-emerald-700 font-semibold hover:underline"
          >
            Back to farmer dashboard
          </Link>
          <Link
            to="/farms"
            className="text-emerald-700 font-semibold hover:underline"
          >
            Farm list
          </Link>
          <button
            className="rounded-full border border-emerald-300 px-3 py-1 text-emerald-800 hover:bg-emerald-50"
            onClick={logout}
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-4">
        {/* Tabs */}
        <div className="flex gap-2 border-b border-emerald-100 text-xs">
          {["overview", "soil", "crop-plan", "market"].map((id) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`px-4 py-2 rounded-t-xl ${
                tab === id
                  ? "bg-white border border-b-white border-emerald-200 font-semibold text-emerald-900"
                  : "text-emerald-700 hover:bg-emerald-50"
              }`}
            >
              {id === "overview" && "Overview"}
              {id === "soil" && "Soil tests"}
              {id === "crop-plan" && "Crop plan"}
              {id === "market" && "Market"}
            </button>
          ))}
        </div>

        {tab === "overview" && <FarmOverview farm={farm} />}

        {tab === "soil" && (
          <SoilTestsSection
            farmId={farmId}
            soilTests={soilTests}
            onCreated={handleSoilTestCreated}
            onDeleted={handleSoilTestDeleted}
          />
        )}

        {tab === "crop-plan" && (
          <CropPlanSection
            farmId={farmId}
            cropPlan={cropPlan}
            onSaved={handleCropPlanSaved}
            farm={farm}
            latestSoilTest={soilTests[0] || null}
          />
        )}

        {tab === "market" && <MarketSection farm={farm} />}
      </main>
    </div>
  );
};

const FarmOverview = ({ farm }) => {
  return (
    <section className="rounded-2xl bg-white/90 border border-emerald-100 p-4 shadow-sm text-sm text-emerald-800/80 space-y-2">
      <h2 className="text-sm font-semibold text-emerald-900">
        Farm overview
      </h2>
      <p>
        <span className="font-semibold">Name:</span> {farm.farmName}
      </p>
      <p>
        <span className="font-semibold">Area:</span>{" "}
        {farm.area != null ? farm.area : "N/A"}{" "}
        {farm.area != null && <span className="text-[10px]">acres</span>}
      </p>
      <p>
        <span className="font-semibold">Location:</span>{" "}
        {farm.location && farm.location.lat != null
          ? `${farm.location.lat}, ${farm.location.lng}`
          : "Not set"}
      </p>
      <p className="text-xs text-emerald-700/80">
        Use the tabs above to manage soil tests, crop plans, and market
        information for this farm.
      </p>
    </section>
  );
};

// Soil health rules
const evaluateSoil = (nutrients) => {
  const { N, P, K, pH } = nutrients || {};

  if (N > 50 && P > 35 && K > 50 && pH >= 6 && pH <= 7.5) {
    return { status: "Good", color: "text-emerald-600" };
  }
  return { status: "Needs attention", color: "text-orange-600" };
};

// Crop recommendations based on pH only (simple v1)
const recommendCrops = (nutrients) => {
  const { pH } = nutrients || {};

  if (!pH) return "Add a soil test to see crop suggestions.";

  if (pH < 6) return "Wheat, Potato, Peas (acid-tolerant)";
  if (pH > 7.5) return "Sorghum, Barley, Mustard (alkaline-tolerant)";
  return "Cotton, Maize, Rice (neutral pH friendly)";
};

const SoilTestsSection = ({ farmId, soilTests, onCreated, onDeleted }) => {
  const [form, setForm] = useState({
    date: "",
    N: "",
    P: "",
    K: "",
    pH: "",
    EC: "",
    OC: "",
    reportImageUrl: "",
  });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        date: form.date || undefined,
        nutrients: {
          N: form.N ? Number(form.N) : undefined,
          P: form.P ? Number(form.P) : undefined,
          K: form.K ? Number(form.K) : undefined,
          pH: form.pH ? Number(form.pH) : undefined,
          EC: form.EC ? Number(form.EC) : undefined,
          OC: form.OC ? Number(form.OC) : undefined,
        },
        reportImageUrl: form.reportImageUrl || undefined,
      };
      const created = await createSoilTest(farmId, payload);
      onCreated(created);
      setForm({
        date: "",
        N: "",
        P: "",
        K: "",
        pH: "",
        EC: "",
        OC: "",
        reportImageUrl: "",
      });
    } catch (err) {
      console.error("Create soil test failed", err);
      alert("Failed to save soil test");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this soil test?")) return;
    try {
      await deleteSoilTest(id);
      onDeleted(id);
    } catch (err) {
      console.error("Delete soil test failed", err);
      alert("Failed to delete soil test");
    }
  };

  return (
    <section className="grid gap-4 md:grid-cols-2">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white/90 border border-emerald-100 p-4 shadow-sm space-y-3 text-xs"
      >
        <h2 className="text-sm font-semibold text-emerald-900">
          Add soil test
        </h2>

        <div className="space-y-1">
          <label className="block text-emerald-800/80">
            Test date (optional)
          </label>
          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            className="w-full rounded-xl border border-emerald-200 px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-emerald-300"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          {["N", "P", "K", "pH", "EC", "OC"].map((field) => (
            <div key={field} className="space-y-1">
              <label className="block text-emerald-800/80">
                {field === "EC" && "EC (dS/m)"}
                {field === "OC" && "OC (%)"}
                {["N", "P", "K", "pH"].includes(field) && field}
              </label>
              <input
                type="number"
                name={field}
                value={form[field]}
                onChange={handleChange}
                step="0.01"
                className="w-full rounded-xl border border-emerald-200 px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-emerald-300"
              />
            </div>
          ))}
        </div>

        <div className="space-y-1">
          <label className="block text-emerald-800/80">
            Report URL (optional)
          </label>
          <input
            type="text"
            name="reportImageUrl"
            value={form.reportImageUrl}
            onChange={handleChange}
            placeholder="Link to PDF/image report"
            className="w-full rounded-xl border border-emerald-200 px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-emerald-300"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-xl bg-emerald-600 text-white text-xs font-semibold py-2.5 hover:bg-emerald-700 shadow disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save soil test"}
        </button>
      </form>

      <div className="rounded-2xl bg-white/90 border border-emerald-100 p-4 shadow-sm text-xs space-y-3">
        <h2 className="text-sm font-semibold text-emerald-900">
          Soil test history
        </h2>
        {soilTests.length === 0 && (
          <p className="text-emerald-800/80">
            No soil tests recorded yet. Add the first one using the form.
          </p>
        )}
        {soilTests.length > 0 && (
          <div className="space-y-3 max-h-[420px] overflow-auto pr-1">
            {soilTests.map((test) => {
              const health = evaluateSoil(test.nutrients || {});
              const rec = recommendCrops(test.nutrients || {});

              return (
                <div
                  key={test._id}
                  className="border border-emerald-100 rounded-xl p-3 flex justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-emerald-900">
                      {test.date
                        ? new Date(test.date).toLocaleDateString()
                        : "No date"}
                    </p>

                    {/* Soil nutrients */}
                    <p className="text-emerald-800/80 mt-1 leading-4">
                      N: {test.nutrients?.N ?? "—"} | P:{" "}
                      {test.nutrients?.P ?? "—"} | K:{" "}
                      {test.nutrients?.K ?? "—"} | pH:{" "}
                      {test.nutrients?.pH ?? "—"}
                    </p>
                    <p className="text-emerald-800/80 leading-4">
                      EC: {test.nutrients?.EC ?? "—"} dS/m | OC:{" "}
                      {test.nutrients?.OC ?? "—"}%
                    </p>

                    {/* Soil health indicator */}
                    <p className={`mt-1 font-semibold ${health.color}`}>
                      Soil condition: {health.status}
                    </p>

                    {/* Recommendations */}
                    <p className="text-emerald-700/90 mt-1">
                      Suggested crops: {rec}
                    </p>

                    {test.reportImageUrl && (
                      <a
                        href={test.reportImageUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block mt-1 text-emerald-700 hover:underline"
                      >
                        View report
                      </a>
                    )}
                  </div>

                  <button
                    onClick={() => handleDelete(test._id)}
                    className="self-start text-red-500 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

// Simple helper to generate planning warnings
const buildPlanningWarnings = (rows, farmArea) => {
  const warnings = [];
  const numericAreas = rows
    .map((r) => Number(r.area) || 0)
    .filter((v) => v > 0);
  const totalPlanned = numericAreas.reduce((sum, v) => sum + v, 0);

  if (farmArea && totalPlanned > farmArea) {
    const extra = (totalPlanned - farmArea).toFixed(2);
    warnings.push(
      `Planned area (${totalPlanned.toFixed(
        2
      )} acres) exceeds farm area by ${extra} acres.`
    );
  }

  if (totalPlanned > 0 && rows.length > 0) {
    const byCrop = {};
    rows.forEach((r) => {
      if (!r.cropName?.trim()) return;
      const key = r.cropName.trim().toLowerCase();
      byCrop[key] = (byCrop[key] || 0) + (Number(r.area) || 0);
    });

    const entries = Object.entries(byCrop);
    if (entries.length === 1) {
      const [name, area] = entries[0];
      if (!farmArea || area > 0.8 * (farmArea || area)) {
        warnings.push(
          `Most of your planned area is for a single crop (“${name}”). Consider diversification to reduce risk.`
        );
      }
    }
  }

  return { totalPlanned, warnings };
};

const buildSoilPlanningHint = (latestSoilTest) => {
  if (!latestSoilTest || !latestSoilTest.nutrients) {
    return "Add a recent soil test to get yield-improvement suggestions for this crop plan.";
  }

  const { N, P, K, pH, EC } = latestSoilTest.nutrients;
  const hints = [];

  if (pH != null) {
    if (pH < 6) {
      hints.push(
        `Soil is slightly acidic (pH ${pH}). Liming and acid-tolerant crops can improve yield.`
      );
    } else if (pH > 7.5) {
      hints.push(
        `Soil is alkaline (pH ${pH}). Prefer alkaline-tolerant crops and avoid very acid-loving crops.`
      );
    } else {
      hints.push(`Soil pH (${pH}) is in a good range for many crops.`);
    }
  }

  if (EC != null && EC > 2) {
    hints.push(
      `EC is ${EC} dS/m which suggests salinity risk. Salt-sensitive crops may yield poorly here.`
    );
  }

  const classify = (v) => {
    if (v == null) return "unknown";
    if (v < 50) return "low";
    if (v < 100) return "medium";
    return "high";
  };

  const Nstatus = classify(N);
  const Pstatus = classify(P);
  const Kstatus = classify(K);

  hints.push(
    `N levels are ${Nstatus}, P is ${Pstatus}, K is ${Kstatus}. Consider aligning fertilizer doses to improve yield.`
  );

  return hints.join(" ");
};

const CropPlanSection = ({
  farmId,
  cropPlan,
  onSaved,
  farm,
  latestSoilTest,
}) => {
  // rows: { cropName, area }
  const [rows, setRows] = useState(() => {
    if (!cropPlan || !cropPlan.areaAllocation)
      return [{ cropName: "", area: "" }];
    return Object.entries(cropPlan.areaAllocation).map(
      ([cropName, area]) => ({
        cropName,
        area: String(area),
      })
    );
  });

  const [saving, setSaving] = useState(false);

  const farmArea = farm?.area != null ? Number(farm.area) : null;

  const updateRow = (index, field, value) => {
    setRows((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const addRow = () => {
    setRows((prev) => [...prev, { cropName: "", area: "" }]);
  };

  const removeRow = (index) => {
    setRows((prev) => prev.filter((_, i) => i !== index));
  };

  const { totalPlanned, warnings } = buildPlanningWarnings(rows, farmArea);
  const utilPercent =
    farmArea && totalPlanned > 0
      ? Math.min(100, (totalPlanned / farmArea) * 100)
      : null;

  const soilHint = buildSoilPlanningHint(latestSoilTest);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const filtered = rows.filter((r) => r.cropName.trim() !== "");
      const suggestedCrops = filtered.map((r) => r.cropName.trim());
      const areaAllocation = {};
      filtered.forEach((r) => {
        areaAllocation[r.cropName.trim()] = Number(r.area) || 0;
      });

      const payload = { suggestedCrops, areaAllocation };

      let saved;
      if (cropPlan && cropPlan._id) {
        saved = await updateCropPlan(cropPlan._id, payload);
      } else {
        saved = await createCropPlan(farmId, payload);
      }

      onSaved(saved);
    } catch (err) {
      console.error("Save crop plan failed", err);
      alert("Failed to save crop plan");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-2xl bg-white/90 border border-emerald-100 p-4 shadow-sm text-xs space-y-4">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-emerald-900">
            Crop plan
          </h2>
          <p className="text-emerald-800/80">
            Plan crops for this farm and how much area (in acres) each crop
            should take.
          </p>
        </div>
        <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 px-4 py-2 text-[11px] text-emerald-900 space-y-1">
          <p>
            <span className="font-semibold">Farm area: </span>
            {farmArea != null ? `${farmArea} acres` : "Not set"}
          </p>
          <p>
            <span className="font-semibold">Planned: </span>
            {totalPlanned.toFixed(2)} acres{" "}
            {utilPercent != null && (
              <span className="ml-1 text-[10px]">
                ({utilPercent.toFixed(0)}% of farm)
              </span>
            )}
          </p>
          {farmArea == null && (
            <p className="text-[10px] text-emerald-700/80">
              Add farm area to see utilization and better warnings.
            </p>
          )}
        </div>
      </div>

      {warnings.length > 0 && (
        <div className="rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-[11px] text-orange-900 space-y-1">
          <p className="font-semibold">Warnings:</p>
          <ul className="list-disc list-inside space-y-0.5">
            {warnings.map((w, idx) => (
              <li key={idx}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="text-[11px] rounded-xl border border-emerald-100 bg-emerald-50/50 px-3 py-2 text-emerald-900">
        <span className="font-semibold">Soil-based hint: </span>
        {soilHint}
      </div>

      <form onSubmit={handleSave} className="space-y-3">
        <div className="border border-emerald-100 rounded-xl overflow-hidden">
          <div className="grid grid-cols-[2fr,1fr,auto] text-[11px] bg-emerald-50/80 text-emerald-900 font-semibold px-3 py-2">
            <span>Crop</span>
            <span>Area (acres)</span>
            <span />
          </div>
          {rows.map((row, index) => (
            <div
              key={index}
              className="grid grid-cols-[2fr,1fr,auto] items-center gap-2 px-3 py-2 border-t border-emerald-100"
            >
              <input
                type="text"
                value={row.cropName}
                onChange={(e) => updateRow(index, "cropName", e.target.value)}
                placeholder="e.g. Cotton"
                className="rounded-lg border border-emerald-200 px-2 py-1 text-xs outline-none focus:ring-2 focus:ring-emerald-300"
              />
              <input
                type="number"
                value={row.area}
                onChange={(e) => updateRow(index, "area", e.target.value)}
                placeholder="Area"
                className="rounded-lg border border-emerald-200 px-2 py-1 text-xs outline-none focus:ring-2 focus:ring-emerald-300"
              />
              <button
                type="button"
                onClick={() => removeRow(index)}
                className="text-red-500 hover:underline text-[11px]"
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        <div className="flex justify-between items-center">
          <button
            type="button"
            onClick={addRow}
            className="text-emerald-700 font-semibold hover:underline"
          >
            + Add crop
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-emerald-600 text-white text-xs font-semibold px-4 py-2.5 hover:bg-emerald-700 shadow disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save crop plan"}
          </button>
        </div>
      </form>

      {cropPlan && cropPlan.suggestedCrops?.length > 0 && (
        <div className="mt-2 text-emerald-800/80">
          <p className="font-semibold text-emerald-900">Current plan:</p>
          <p className="mt-1">
            {cropPlan.suggestedCrops.join(", ") || "No crops defined yet."}
          </p>
        </div>
      )}
    </section>
  );
};

const MarketSection = ({ farm }) => {
  return (
    <section className="rounded-2xl bg-white/90 border border-emerald-100 p-4 shadow-sm text-sm text-emerald-800/80 space-y-2">
      <h2 className="text-sm font-semibold text-emerald-900">
        Market (placeholder)
      </h2>
      <p>
        This section is a skeleton for market-related tools: nearby traders,
        active offers, and price discovery, specific to{" "}
        <span className="font-semibold">{farm.farmName}</span>.
      </p>
      <p className="text-xs text-emerald-700/80">
        Later you can connect this to a trader marketplace, show commodity
        prices, and allow farmers to create sell offers from here.
      </p>
    </section>
  );
};

export default FarmDetailPage;
