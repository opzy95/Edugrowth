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

    // console.log('[Auth] persistAuthToken called with payload:', payload);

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

    // console.log('[Auth] Extracted token:', token ? `${token.substring(0, 20)}...` : 'NONE FOUND');

    if (token) {
        localStorage.setItem("token", token);
        localStorage.setItem("access_token", token);
        // console.log('[Auth] Token saved to localStorage');
    } else {
        console.error('[Auth] NO TOKEN FOUND in payload!');
        console.error('[Auth] Payload keys:', Object.keys(payload || {}));
    }

    const user = payload?.user || payload?.data?.user || payload?.data?.profile || null;
    if (user) {
        localStorage.setItem("user", JSON.stringify(user));
        // console.log('[Auth] User saved to localStorage');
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
        console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`);
        console.log(`[API Token] Token found: ${token.substring(0, 20)}...`);
    } else {
        console.warn(`[API Request] ${config.method?.toUpperCase()} ${config.url} - NO TOKEN FOUND!`);
        console.warn(`[API Token] Checked keys: ${TOKEN_KEYS.join(', ')}`);
        console.warn(`[API Token] localStorage keys:`, Object.keys(localStorage));
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Only auto-logout on 401 for specific sensitive endpoints
        // For data-fetching endpoints like forum, courses, etc., let the component handle the error
        const sensitiveEndpoints = [
            '/auth',
            '/login',
            '/register',
            '/change-password',
        ];
        
        const isSensitiveEndpoint = sensitiveEndpoints.some(url => error?.config?.url?.includes(url));
        
        if (error?.response?.status === 401 && typeof window !== "undefined" && isSensitiveEndpoint) {
            clearStoredAuth();
            if (!window.location.pathname.includes("/login")) {
                window.location.href = "/login";
            }
        }

        return Promise.reject(error);
    }
);

export default api;