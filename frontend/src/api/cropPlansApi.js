// src/api/cropPlansApi.js
import api from "./axiosClient";

// Returns first plan for a farm or null
export async function getCropPlanForFarm(farmId) {
  const res = await api.get("/crop-plans", {
    params: { farmId },
  });
  const list = res.data || [];
  return list[0] || null;
}

export async function createCropPlan(farmId, data) {
  const res = await api.post("/crop-plans", {
    farmId,
    ...data,
  });
  return res.data;
}

export async function updateCropPlan(planId, data) {
  const res = await api.put(`/crop-plans/${planId}`, data);
  return res.data;
}

export async function deleteCropPlan(planId) {
  const res = await api.delete(`/crop-plans/${planId}`);
  return res.data;
}
