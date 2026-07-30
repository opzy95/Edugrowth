import axios from "axios";

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

const api = axios.create({
  baseURL: apiBaseUrl ? `${apiBaseUrl}/api` : "/api",

  withCredentials: true,
  withXSRFToken: true,

  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

const getCsrfToken = () => {
  if (typeof document === "undefined") {
    return null;
  }

  const cookie = document.cookie
    .split("; ")
    .find((row) => row.startsWith("XSRF-TOKEN="));

  if (!cookie) {
    return null;
  }

  return decodeURIComponent(cookie.split("=")[1]);
};

export const getStoredToken = () => {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem("access_token") || localStorage.getItem("token") || null;
};

api.interceptors.request.use((config) => {
  const method = (config.method || "get").toLowerCase();
  const isUnsafeMethod = ["post", "put", "patch", "delete"].includes(method);

  if (isUnsafeMethod) {
    const token = getCsrfToken();
    if (token) {
      config.headers = {
        ...(config.headers || {}),
        "X-CSRF-TOKEN": token,
        "X-XSRF-TOKEN": token,
      };
    }
  }

  const authToken = getStoredToken();
  if (authToken) {
    config.headers = {
      ...(config.headers || {}),
      Authorization: `Bearer ${authToken}`,
    };
  }

  return config;
});

const getUserFromPayload = (payload) => {
  const candidates = [
    payload?.user,
    payload?.data?.user,
    payload?.data,
    payload?.user_data,
    payload?.userData,
  ];

  for (const candidate of candidates) {
    if (
      candidate &&
      typeof candidate === "object" &&
      !Array.isArray(candidate)
    ) {
      const hasAuthFields = [
        "id",
        "name",
        "email",
        "role",
        "user_type",
        "first_name",
        "last_name",
        "status",
      ].some((key) => key in candidate);

      if (hasAuthFields) {
        return candidate;
      }
    }
  }

  return null;
};

export const persistAuth = (payload) => {
  const user = getUserFromPayload(payload);

  if (user) {
    localStorage.setItem("user", JSON.stringify(user));
  }
};

export const persistAuthToken = (payload) => {
  const tokenCandidates = [
    payload?.access_token,
    payload?.token,
    payload?.data?.access_token,
    payload?.data?.token,
    payload?.auth?.access_token,
    payload?.auth?.token,
  ];

  const token = tokenCandidates.find((t) => !!t);
  if (token) {
    try {
      localStorage.setItem("access_token", token);
      localStorage.setItem("token", token);
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } catch (e) {
      // ignore storage errors
      console.warn("[persistAuthToken] could not persist token", e);
    }
  }
};

export const clearStoredAuth = () => {
  localStorage.removeItem("user");
  localStorage.removeItem("access_token");
  localStorage.removeItem("token");
  localStorage.removeItem("expires_at");
  delete api.defaults.headers.common["Authorization"];
};

api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
);

export default api;