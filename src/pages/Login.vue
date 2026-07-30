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
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <label style="margin: 0;">Password</label>
              <router-link to="/forgot-password" style="color: #2563eb; text-decoration: none; font-size: 12px; font-weight: 500;">Forgot Password?</router-link>
            </div>
            <div style="position: relative; display: flex; align-items: center;">
              <input
                :type="showPassword ? 'text' : 'password'"
                v-model="password"
                placeholder="Enter your password"
                required
                style="width: 100%; padding: 14px 40px 14px 14px; border: 1px solid #cbd5e1; border-radius: 10px; font-size: 15px; outline: none; box-sizing: border-box;"
              />
              <span 
                @click="togglePassword" 
                style="position: absolute; right: 12px; cursor: pointer; font-size: 20px; user-select: none; pointer-events: auto;"
              >
                {{ showPassword ? '👁️' : '🔒' }}
              </span>
            </div>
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
import { persistAuthToken } from '../axios'

const router = useRouter()
const email = ref('')
const password = ref('')
const showPassword = ref(false)
const isSubmitting = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const normalizeRole = (value) => String(value || '').trim().toLowerCase()

const isTutorApproved = (user, payload = {}) => {
  const flags = [
    user?.is_verified,
    user?.is_approved,
    user?.approved,
    user?.verified,
    payload?.is_verified,
    payload?.is_approved,
    payload?.approved,
    payload?.verified,
    payload?.user?.is_verified,
    payload?.user?.is_approved,
    payload?.user?.approved,
    payload?.user?.verified,
  ]
  const isApproved = flags.some((value) => value === true)
  const status = normalizeRole(
    user?.status ||
      user?.account_status ||
      user?.verification_status ||
      payload?.status ||
      payload?.account_status ||
      payload?.verification_status ||
      payload?.user?.status ||
      payload?.user?.account_status ||
      payload?.user?.verification_status
  )
  const hasPendingFlag = normalizeRole(payload?.message || '').includes('pending')
  return isApproved || ['active', 'approved', 'verified', 'accepted'].includes(status) || (!hasPendingFlag && roleIsTutor(user, payload))
}

const roleIsTutor = (user, payload = {}) => {
  const role = normalizeRole(user?.role || user?.user_type || payload?.role || payload?.user?.role)
  return role === 'tutor'
}

const togglePassword = () => {
  showPassword.value = !showPassword.value
}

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

    persistAuthToken(response.data)

    const user = response.data.user

    if (user) {
      localStorage.setItem('user', JSON.stringify(user))
    }

    const role = normalizeRole(user?.role || response?.data?.role)
    const isAdmin = ['admin', 'administrator', 'superadmin', 'super_admin', 'staff'].includes(role)
    const isApproved = [user?.is_approved, user?.approved, user?.verified, user?.is_verified, response?.data?.is_approved, response?.data?.approved, response?.data?.verified].some((value) => value === true || value === 1 || value === '1')

    if (role === 'tutor' && !isApproved) {
      successMessage.value = 'Your account is pending approval. Please complete your settings so the admin can review and approve your registration.'
    } else {
      successMessage.value = response?.data?.message || 'Login successful.'
    }

    const redirectDelay = role === 'tutor' && !isApproved ? 3000 : 600

    setTimeout(() => {
      if (role === 'tutor') {
        router.replace(isApproved ? '/tutor' : '/tutor/settings')
      } else if (isAdmin) {
        router.replace('/admin')
      } else {
        router.replace('/student')
      }
    }, redirectDelay)

  } catch (error) {
    errorMessage.value =
      error?.response?.data?.message ||
      'Login failed. Please try again.'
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
