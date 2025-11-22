// src/pages/RoleSelectionPage.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { updateRoles, setActiveRole as apiSetActiveRole } from "../api/authApi";
import { useAuth } from "../context/AuthContext.jsx";

const ROLE_CONFIG = [
  {
    id: "farmer",
    label: "Farmer",
    emoji: "👨‍🌾",
    description: "Create farms, plan crops, manage soil tests.",
  },
  {
    id: "worker",
    label: "Worker",
    emoji: "🔧",
    description: "Work on assigned farms and tasks.",
  },
  {
    id: "trader",
    label: "Trader",
    emoji: "📈",
    description: "Buy and sell crops (future feature).",
  },
];

const RoleSelectionPage = () => {
  const { user, updateUser, setActiveRole } = useAuth();
  const navigate = useNavigate();

  const [selected, setSelected] = useState(user?.activeRole || null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (!user) {
    return <div className="p-4">Not logged in.</div>;
  }

  // 🔹 Now it selects only one role
  const handleSelectRole = (roleId) => {
    setSelected(roleId);
  };

  const handleSave = async () => {
    setError("");

    if (!selected) {
      setError("Please choose one role.");
      return;
    }

    try {
      setSaving(true);

      // 1) Update active role server-side
      const { user: updatedUser } = await apiSetActiveRole(selected);
      updateUser(updatedUser);
      setActiveRole(updatedUser.activeRole);

      // 2) Redirect to respective dashboard
      if (selected === "farmer") {
        navigate("/farmer", { replace: true });
      } else if (selected === "worker") {
        navigate("/worker", { replace: true });
      } else {
        navigate("/trader", { replace: true });
      }
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
          "Failed to update roles. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-emerald-50 to-sky-100">
      <div className="bg-white/90 backdrop-blur-xl max-w-xl w-full mx-4 rounded-2xl shadow-xl border border-emerald-50 p-8">
        <h1 className="text-2xl font-bold text-emerald-900 mb-2 text-center">
          Choose your role
        </h1>
        <p className="text-sm text-emerald-800/80 mb-6 text-center">
          You can change this later using the “Change roles” button.
        </p>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-4 mb-6">
          {ROLE_CONFIG.map((role) => {
            const isActive = selected === role.id;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => handleSelectRole(role.id)}
                className={`text-left rounded-2xl border p-4 h-full transition shadow-sm ${
                  isActive
                    ? "border-emerald-500 bg-emerald-50"
                    : "border-emerald-100 bg-white hover:border-emerald-400"
                }`}
              >
                <div className="text-3xl mb-2">{role.emoji}</div>
                <h2 className="font-semibold text-emerald-900 mb-1">
                  {role.label}
                </h2>
                <p className="text-xs text-emerald-800/80">
                  {role.description}
                </p>
                <div className="mt-3 text-xs font-semibold text-emerald-700">
                  {isActive ? "Selected" : "Tap to select"}
                </div>
              </button>
            );
          })}
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full rounded-xl bg-emerald-600 text-white text-sm font-semibold py-2.5 hover:bg-emerald-700 shadow-md disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save role and continue"}
        </button>
      </div>
    </div>
  );
};

export default RoleSelectionPage;
