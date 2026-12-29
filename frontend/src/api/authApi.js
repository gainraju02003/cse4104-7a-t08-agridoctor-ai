import api from "./axiosClient";
import { getRefreshToken } from "../utils/tokenStorage";

const unwrap = (response) => response.data.data;

export function registerUser({ username, email, full_name, role, password }) {
  return api
    .post(
      "/api/auth/register/",
      { username, email, full_name, role, password },
      { skipAuth: true }
    )
    .then(unwrap);
}

export function loginUser({ identifier, password }) {
  const key = identifier.includes("@") ? "email" : "username";
  return api
    .post(
      "/api/auth/login/",
      { [key]: identifier, password },
      { skipAuth: true }
    )
    .then(unwrap);
}

export async function logoutUser() {
  try {
    const response = await api.post("/api/auth/logout/", {
      refresh: getRefreshToken(),
    });
    return unwrap(response);
  } catch {
    return null;
  }
}

export function getProfile() {
  return api.get("/api/auth/profile/").then(unwrap);
}

export function updateProfile({ full_name, email }) {
  return api.put("/api/auth/profile/", { full_name, email }).then(unwrap);
}