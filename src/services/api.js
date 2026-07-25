import axios from "axios";
import { getStoredToken } from "../axios.js";

const api = axios.create({
    baseURL: "http://127.0.0.1:8000/api",
    headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
    },
});

api.interceptors.request.use((config) => {
    const token = getStoredToken();

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        console.log(`[API v2 Request] ${config.method?.toUpperCase()} ${config.url}`);
    } else {
        console.warn(`[API v2 Request] ${config.method?.toUpperCase()} ${config.url} - NO TOKEN`);
    }

    return config;
});

export default api;