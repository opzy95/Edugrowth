import { defineStore } from "pinia";
import { login, register, getUser, logout, refreshToken } from "../services/authService";
import { clearStoredAuth } from "../axios";

let refreshTimer = null;

export const useAuthStore = defineStore("auth", {
  state: () => ({
    user: JSON.parse(localStorage.getItem("user")) || null,
    token: localStorage.getItem("token") || null,
    expiresAt: localStorage.getItem("expires_at") || null,
    loading: false,
  }),

  actions: {
    setAuth(data) {
      this.token = data.token;
      this.user = data.user;
      this.expiresAt = data.expires_at;

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("expires_at", data.expires_at);

      this.scheduleTokenRefresh();
    },

    async registerUser(data) {
      const response = await register(data);

      this.setAuth({
        token: response.data.token,
        user: response.data.user,
        expires_at: response.data.expires_at,
      });
    },

    async loginUser(data) {
      const response = await login(data);

      this.setAuth({
        token: response.data.token,
        user: response.data.user,
        expires_at: response.data.expires_at,
      });
    },

    async refreshToken() {
      try {
        const response = await refreshToken();

        this.setAuth({
          token: response.data.token,
          user: this.user,
          expires_at: response.data.expires_at,
        });

        return response.data.token;
      } catch (error) {
        this.logout();
        throw error;
      }
    },

    async fetchUser() {
      try {
        const response = await getUser();
        this.user = response.data;

        localStorage.setItem("user", JSON.stringify(response.data));
      } catch (error) {
        this.logout();
      }
    },

    async logout() {
      try {
        if (this.token) {
    await logout();
        }
      } catch (error) {
        // Ignore logout errors
      }

      this.user = null;
      this.token = null;
      this.expiresAt = null;

      clearStoredAuth();

      localStorage.removeItem("user");
      localStorage.removeItem("token");
      localStorage.removeItem("expires_at");

      clearTimeout(refreshTimer);
    },

    scheduleTokenRefresh() {
      clearTimeout(refreshTimer);

      if (!this.expiresAt) return;

      const expires = new Date(this.expiresAt).getTime();
      const refreshTime = expires - 5 * 60 * 1000; // Refresh 5 minutes before expiry
      const delay = refreshTime - Date.now();

      if (delay <= 0) {
        this.refreshToken().catch(() => {});
        return;
      }

      refreshTimer = setTimeout(() => {
        this.refreshToken().catch(() => {});
      }, delay);
    },

    init() {
      if (this.token && this.expiresAt) {
        this.scheduleTokenRefresh();
      }
    },
  },
});