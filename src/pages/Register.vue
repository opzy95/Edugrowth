<template>
  <div class="register-page">
    <NavBar />
    <div class="auth-container">
      <div class="auth-card register-card">
        <h1>Create Account</h1>
        <p class="subtitle">Join the learning platform</p>

        <form @submit.prevent="register">
          <div v-if="errorMessage" class="form-error">{{ errorMessage }}</div>
          <div v-if="successMessage" class="form-success">{{ successMessage }}</div>

          <div class="form-group">
            <label>Full Name</label>
            <input
              type="text"
              v-model="name"
              placeholder="Enter your full name"
              required
            />
          </div>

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
            <label>Role</label>
            <select v-model="role" required>
              <option value="">Select Role</option>
              <option value="student">Student</option>
              <option value="tutor">Tutor</option>
            </select>
          </div>

          <div class="form-group">
            <label>Password</label>
            <input
              type="password"
              v-model="password"
              placeholder="Create password"
              required
            />
          </div>

          <div class="form-group">
            <label>Confirm Password</label>
            <input
              type="password"
              v-model="confirmPassword"
              placeholder="Confirm password"
              required
            />
          </div>

          <button type="submit" class="btn" :disabled="isSubmitting">
            {{ isSubmitting ? 'Creating Account...' : 'Create Account' }}
          </button>
        </form>

        <p class="footer-text">
          Already have an account?
          <router-link to="/login">Login</router-link>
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
import { register as registerUser } from '../services/authservice'

const router = useRouter()
const name = ref('')
const email = ref('')
const role = ref('')
const password = ref('')
const confirmPassword = ref('')
const isSubmitting = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const register = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  if (!name.value.trim() || !email.value.trim() || !role.value || !password.value || !confirmPassword.value) {
    errorMessage.value = 'Please fill in all fields.'
    return
  }

  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'Passwords do not match.'
    return
  }

  isSubmitting.value = true

  try {
    const payload = {
      name: name.value.trim(),
      email: email.value.trim(),
      role: role.value,
      password: password.value,
      password_confirmation: confirmPassword.value,
    }

    const response = await registerUser(payload)

    if (response?.data?.token) {
      localStorage.setItem('token', response.data.token)
    }

    successMessage.value = response?.data?.message || 'Account created successfully.'

    setTimeout(() => {
      router.push('/login')
    }, 800)
  } catch (error) {
    errorMessage.value = error?.response?.data?.message || error?.response?.data?.error || 'Registration failed. Please try again.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<style scoped>
.register-page {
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
