import api from "./axiosClient";

const unwrap = (response) => response.data.data;

export function getCrops() {
  return api.get("/api/crops/").then(unwrap);
}

export function getCrop(id) {
  return api.get(`/api/crops/${id}/`).then(unwrap);
}

export function getDiseases(cropId) {
  const params = cropId ? { crop: cropId } : {};
  return api.get("/api/diseases/", { params }).then(unwrap);
}

export function getDisease(id) {
  return api.get(`/api/diseases/${id}/`).then(unwrap);
}