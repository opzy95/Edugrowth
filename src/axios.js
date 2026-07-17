import axios from "axios";

const TOKEN_KEYS = ["token", "access_token", "accessToken", "auth_token", "authToken"];

const api = axios.create({
    baseURL: "http://127.0.0.1:8000/api",
    headers: {
        Accept: "application/json",
    },
});

export const getStoredToken = () => {
    if (typeof window === "undefined") {
        return null;
    }

    for (const key of TOKEN_KEYS) {
        const value = localStorage.getItem(key);
        if (value) {
            return value;
        }
    }

    const authHeader = localStorage.getItem("Authorization");
    if (authHeader?.startsWith("Bearer ")) {
        return authHeader.replace("Bearer ", "").trim();
    }

    return null;
};

export const persistAuthToken = (payload) => {
    if (typeof window === "undefined") {
        return null;
    }

    const token =
        payload?.token ||
        payload?.access_token ||
        payload?.accessToken ||
        payload?.auth_token ||
        payload?.authToken ||
        payload?.authorization?.token ||
        payload?.data?.token ||
        payload?.data?.access_token ||
        null;

    if (token) {
        localStorage.setItem("token", token);
        localStorage.setItem("access_token", token);
    }

    const user = payload?.user || payload?.data?.user || payload?.data?.profile || null;
    if (user) {
        localStorage.setItem("user", JSON.stringify(user));
    }

    return token;
};

export const clearStoredAuth = () => {
    if (typeof window === "undefined") {
        return;
    }

    localStorage.removeItem("token");
    localStorage.removeItem("access_token");
    localStorage.removeItem("auth_token");
    localStorage.removeItem("Authorization");
    localStorage.removeItem("user");
};

api.interceptors.request.use((config) => {
    const token = getStoredToken();

    if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
        console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url} with auth token`);
    } else {
        console.warn(`[API Request] ${config.method?.toUpperCase()} ${config.url} WITHOUT auth token`);
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error?.response?.status === 401 && typeof window !== "undefined") {
            clearStoredAuth();
            if (!window.location.pathname.includes("/login")) {
                window.location.href = "/login";
            }
        }

        return Promise.reject(error);
    }
);

export default api;