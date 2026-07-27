import axios from "axios";

const api = axios.create({
    baseURL: "http://127.0.0.1:8000/api",
    headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
    },
});

export const getStoredToken = () => {
    return localStorage.getItem("token");
};

export const persistAuthToken = (payload) => {
    const token = payload?.token ?? null;

    if (token) {
        localStorage.setItem("token", token);
    }

    if (payload?.user) {
        localStorage.setItem("user", JSON.stringify(payload.user));
    }

    if (payload?.expires_at) {
        localStorage.setItem("expires_at", payload.expires_at);
    }

    return token;
};

export const clearStoredAuth = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("expires_at");
};

api.interceptors.request.use(
    (config) => {
        const token = getStoredToken();

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        // Let the Pinia auth store handle refresh/logout logic.
        return Promise.reject(error);
    }
);

export default api;