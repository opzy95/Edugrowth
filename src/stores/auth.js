import { defineStore } from "pinia";
import { login, register, getUser } from "../services/authService";
import { persistAuthToken, clearStoredAuth } from "../axios";

export const useAuthStore = defineStore("auth", {

    state: () => ({
        user: null,
        token: localStorage.getItem("token") || null,
    }),

    actions: {

        async registerUser(data) {

            const response = await register(data);

            this.user = response.data.user;
            const token = persistAuthToken(response.data);
            this.token = token;
        },

        async loginUser(data) {

            const response = await login(data);

            this.user = response.data.user;
            const token = persistAuthToken(response.data);
            this.token = token;
        },

        async fetchUser() {

            try {

                const response = await getUser();

                this.user = response.data;

            } catch {

                this.user = null;
                this.token = null;

                clearStoredAuth();
            }
        },

        logout() {

            this.user = null;
            this.token = null;

            clearStoredAuth();
        }
    }
});