import { defineStore } from "pinia";
import { login, register, getUser } from "../services/authService";

export const useAuthStore = defineStore("auth", {

    state: () => ({
        user: null,
        token: localStorage.getItem("token") || null,
    }),

    actions: {

        async registerUser(data) {

            const response = await register(data);

            this.user = response.data.user;
            this.token = response.data.token;

            localStorage.setItem(
                "token",
                response.data.token
            );
        },

        async loginUser(data) {

            const response = await login(data);

            this.user = response.data.user;
            this.token = response.data.token;

            localStorage.setItem(
                "token",
                response.data.token
            );
        },

        async fetchUser() {

            try {

                const response = await getUser();

                this.user = response.data;

            } catch {

                this.user = null;
                this.token = null;

                localStorage.removeItem("token");
            }
        },

        logout() {

            this.user = null;
            this.token = null;

            localStorage.removeItem("token");
        }
    }
});