<template>
  <div class="login-page">
    <NavBar />
    <div class="auth-container">
      <div class="auth-card">
        <h1>Welcome Back</h1>
        <p class="subtitle">Login to continue learning</p>

        <form @submit.prevent="login">
          <div class="form-group">
            <label>Email</label>
            <input
              type="email"
              v-model="email"
              placeholder="Enter your email"
            />
          </div>

          <div class="form-group">
            <label>Password</label>
            <input
              type="password"
              v-model="password"
              placeholder="Enter your password"
            />
          </div>

          <button type="submit" class="btn">
            Login
          </button>
        </form>

        <p class="footer-text">
          Don't have an account?
          <router-link to="/register">Register</router-link>
        </p>
      </div>
    </div>
    <Footer />
  </div>
</template>

<script setup>
import NavBar from '../components/landing_page/NavBar.vue'
import Footer from '../components/landing_page/Footer.vue'
import '../components/Registration/auth.css'
import { ref } from 'vue'

const email = ref('')
const password = ref('')

const login = () => {
  console.log({
    email: email.value,
    password: password.value,
  })
}
</script>

<style scoped>
.login-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.auth-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
}
</style>
