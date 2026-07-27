import api from "../axios";

export const register = (data) => {
    return api.post("/register", data);
};

export const login = (data) => {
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