
import axios from "axios";
import api from "../axios";

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
const sanctumUrl = apiBaseUrl ? `${apiBaseUrl}/sanctum/csrf-cookie` : "/sanctum/csrf-cookie";

export const register = async (data) => {
    await axios.get(sanctumUrl, {
        withCredentials: true,
    });

    return api.post("/register", data);
};



export const login = async (data) => {
    await axios.get(sanctumUrl, {
        withCredentials: true,
    });

    return api.post("/login", data);
};

export const logout = () => {
    return api.post("/logout");
};

export const refreshToken = () => {
    return api.post("/refresh");
};

export const getUser = () => {
    return api.get("/user");
};

export const changePassword = (data) => {
    return api.post("/change-password", data);
};