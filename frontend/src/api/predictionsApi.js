import api from "./axiosClient";

const unwrap = (response) => response.data.data;

export function analyzeLeaf({ image, cropId }) {
  const form = new FormData();
  form.append("image", image);
  if (cropId) form.append("crop", cropId);
  return api.post("/api/predictions/analyze/", form).then(unwrap);
}

export function getPredictions() {
  return api.get("/api/predictions/").then(unwrap);
}

export function getPrediction(id) {
  return api.get(`/api/predictions/${id}/`).then(unwrap);
}

export async function deletePrediction(id) {
  await api.delete(`/api/predictions/${id}/`);
}