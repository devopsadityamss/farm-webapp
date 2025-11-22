// src/api/farmsApi.js
import api from "./axiosClient";

export async function getFarms() {
  const res = await api.get("/farms");
  return res.data;
}

export async function getFarmById(id) {
  const res = await api.get(`/farms/${id}`);
  return res.data;
}

export async function createFarm(farm) {
  const res = await api.post("/farms", farm);
  return res.data;
}

export async function deleteFarm(id) {
  const res = await api.delete(`/farms/${id}`);
  return res.data;
}
