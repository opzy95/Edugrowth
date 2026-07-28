import { defineStore } from "pinia";
import {
  login,
  register,
  getUser,
  logout as logoutApi,
  refreshToken as refreshTokenApi,
} from "../services/authservice";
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
      this.loading = true;

      try {
        const response = await register(data);

        this.setAuth({
          token: response.data.token,
          user: response.data.user,
          expires_at: response.data.expires_at,
        });

        return response;
      } finally {
        this.loading = false;
      }
    },

    async loginUser(data) {
      this.loading = true;

      try {
        const response = await login(data);

        this.setAuth({
          token: response.data.token,
          user: response.data.user,
          expires_at: response.data.expires_at,
        });

        return response;
      } finally {
        this.loading = false;
      }
    },

    async refreshToken() {
      try {
        const response = await refreshTokenApi();

        this.setAuth({
          token: response.data.token,
          user: this.user,
          expires_at: response.data.expires_at,
        });

        return response.data.token;
      } catch (error) {
        await this.logout();
        throw error;
      }
    },

    async fetchUser() {
      try {
        const response = await getUser();

        this.user = response.data;

        localStorage.setItem("user", JSON.stringify(response.data));

        return response.data;
      } catch (error) {
        await this.logout();
        throw error;
      }
    },

    async logout() {
      try {
        if (this.token) {
          await logoutApi();
        }
      } catch (error) {
        // Ignore logout API errors
      }

      clearTimeout(refreshTimer);

      this.user = null;
      this.token = null;
      this.expiresAt = null;
      this.loading = false;

      clearStoredAuth();
    },

    scheduleTokenRefresh() {
      clearTimeout(refreshTimer);

      if (!this.expiresAt) return;

      const expires = new Date(this.expiresAt).getTime();

      // Refresh token 5 minutes before it expires
      const refreshTime = expires - 5 * 60 * 1000;

      const delay = refreshTime - Date.now();

      if (delay <= 0) {
        this.refreshToken().catch(() => { });
        return;
      }

      refreshTimer = setTimeout(() => {
        this.refreshToken().catch(() => { });
      }, delay);
    },

    init() {
      if (this.token && this.expiresAt) {
        this.scheduleTokenRefresh();
      }
    },
  },
});