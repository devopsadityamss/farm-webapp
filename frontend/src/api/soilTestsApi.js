// src/api/soilTestsApi.js
import api from "./axiosClient";

export async function getSoilTestsForFarm(farmId) {
  const res = await api.get("/soil-tests", {
    params: { farmId },
  });
  return res.data; // array
}

export async function createSoilTest(farmId, payload) {
  const res = await api.post("/soil-tests", {
    farmId,
    ...payload,
  });
  return res.data;
}

export async function deleteSoilTest(id) {
  const res = await api.delete(`/soil-tests/${id}`);
  return res.data;
}
