<template>
  <div class="login-page">
    <NavBar />
    <div class="auth-container">
      <div class="auth-card">
        <h1>Welcome Back</h1>
        <p class="subtitle">Login to continue learning</p>

        <form @submit.prevent="login">
          <div v-if="errorMessage" class="form-error">{{ errorMessage }}</div>
          <div v-if="successMessage" class="form-success">{{ successMessage }}</div>

          <div class="form-group">
            <label>Email</label>
            <input
              type="email"
              v-model="email"
              placeholder="Enter your email"
              required
            />
          </div>

          <div class="form-group">
            <label>Password</label>
            <input
              type="password"
              v-model="password"
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" class="btn" :disabled="isSubmitting">
            {{ isSubmitting ? 'Signing In...' : 'Login' }}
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
import { useRouter } from 'vue-router'
import { login as loginUser } from '../services/authservice'

const router = useRouter()
const email = ref('')
const password = ref('')
const isSubmitting = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const login = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  if (!email.value.trim() || !password.value) {
    errorMessage.value = 'Please enter your email and password.'
    return
  }

  isSubmitting.value = true

  try {
    const response = await loginUser({
      email: email.value.trim(),
      password: password.value,
    })

    if (response?.data?.token) {
      localStorage.setItem('token', response.data.token)
    }

    if (response?.data?.user) {
      localStorage.setItem('user', JSON.stringify(response.data.user))
    }

    successMessage.value = response?.data?.message || 'Login successful.'

    setTimeout(() => {
      router.push('/student')
    }, 800)
  } catch (error) {
    errorMessage.value = error?.response?.data?.message || error?.response?.data?.error || 'Login failed. Please try again.'
  } finally {
    isSubmitting.value = false
  }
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

.form-error {
  margin-bottom: 16px;
  padding: 10px 12px;
  border-radius: 8px;
  background: #fee2e2;
  color: #b91c1c;
}

.form-success {
  margin-bottom: 16px;
  padding: 10px 12px;
  border-radius: 8px;
  background: #dcfce7;
  color: #166534;
}

.btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}
</style>
