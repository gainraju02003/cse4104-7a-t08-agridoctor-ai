import axios from "axios";
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setAccessToken,
} from "../utils/tokenStorage";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const api = axios.create({ baseURL: API_BASE_URL, timeout: 60000 });

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token && !config.skipAuth) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise = null;

// Parallel requests share one refresh call
function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = axios
      .post(
        `${API_BASE_URL}/api/auth/token/refresh/`,
        { refresh: getRefreshToken() },
        { timeout: 60000 }
      )
      .then((response) => setAccessToken(response.data.data.access))
      .catch((error) => {
        clearTokens();
        window.dispatchEvent(new Event("auth:logout"));
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

api.interceptors.response.use(
  (response) => response,
  async (err) => {
    if (!err.response) {
      err.userMessage =
        "Cannot reach the server. Check your connection or try again later.";
      throw err;
    }

    const config = err.config;
    const expired =
      err.response.status === 401 &&
      err.response.data?.error?.code === "not_authenticated";

    if (expired && !config._retried && !config.skipAuth && getRefreshToken()) {
      config._retried = true;
      await refreshSession();
      return api(config);
    }

    throw err;
  }
);

export function getFieldErrors(err) {
  const error = err?.response?.data?.error;
  if (error?.code !== "validation_error" || !error.details) return {};

  if (Array.isArray(error.details)) {
    return error.details.length ? { _form: String(error.details[0]) } : {};
  }

  return Object.fromEntries(
    Object.entries(error.details).map(([field, messages]) => [
      field,
      String(Array.isArray(messages) ? messages[0] : messages),
    ])
  );
}

export function getErrorMessage(
  err,
  fallback = "Something went wrong. Please try again."
) {
  if (err?.userMessage) return err.userMessage;
  const firstFieldError = Object.values(getFieldErrors(err))[0];
  return firstFieldError || err?.response?.data?.error?.message || fallback;
}

export default api;