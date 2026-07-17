<template>
  <div class="forgot-password-page">
    <NavBar />
    <div class="auth-container">
      <div class="auth-card">
        <!-- Step 1: Email Input -->
        <template v-if="step === 1">
          <h1>Reset Password</h1>
          <p class="subtitle">Enter your email to receive a reset code</p>

          <form @submit.prevent="sendCode">
            <div v-if="errorMessage" class="form-error">{{ errorMessage }}</div>
            <div v-if="successMessage" class="form-success">{{ successMessage }}</div>

            <div class="form-group">
              <label>Email</label>
              <input
                v-model="email"
                type="email"
                placeholder="Enter your registered email"
                required
              />
            </div>

            <button type="submit" class="btn" :disabled="isLoading">
              {{ isLoading ? 'Sending...' : 'Send Reset Code' }}
            </button>
          </form>

          <p class="footer-text">
            Remember your password?
            <router-link to="/login">Login</router-link>
          </p>
        </template>

        <!-- Step 2: Code & Password Input -->
        <template v-if="step === 2">
          <h1>Reset Your Password</h1>
          <p class="subtitle">Enter the code sent to your email</p>

          <form @submit.prevent="resetPass">
            <div v-if="errorMessage" class="form-error">{{ errorMessage }}</div>
            <div v-if="successMessage" class="form-success">{{ successMessage }}</div>

            <div class="form-group">
              <label>Reset Code</label>
              <input
                v-model="code"
                type="text"
                placeholder="Enter 6-digit code"
                maxlength="6"
                required
              />
              <small class="hint">Check your email for the 6-digit code</small>
            </div>

            <div class="form-group">
              <label>New Password</label>
              <div style="position: relative; display: flex; align-items: center;">
                <input
                  :type="showPassword ? 'text' : 'password'"
                  v-model="newPassword"
                  placeholder="Enter new password"
                  required
                  style="width: 100%; padding: 14px 40px 14px 14px; border: 1px solid #cbd5e1; border-radius: 10px; font-size: 15px; outline: none; box-sizing: border-box;"
                />
                <span
                  @click="showPassword = !showPassword"
                  style="position: absolute; right: 12px; cursor: pointer; font-size: 20px; user-select: none; pointer-events: auto;"
                >
                  {{ showPassword ? '👁️' : '🔒' }}
                </span>
              </div>
              <small class="hint">Minimum 8 characters</small>
            </div>

            <div class="form-group">
              <label>Confirm Password</label>
              <div style="position: relative; display: flex; align-items: center;">
                <input
                  :type="showConfirmPassword ? 'text' : 'password'"
                  v-model="confirmPassword"
                  placeholder="Confirm new password"
                  required
                  style="width: 100%; padding: 14px 40px 14px 14px; border: 1px solid #cbd5e1; border-radius: 10px; font-size: 15px; outline: none; box-sizing: border-box;"
                />
                <span
                  @click="showConfirmPassword = !showConfirmPassword"
                  style="position: absolute; right: 12px; cursor: pointer; font-size: 20px; user-select: none; pointer-events: auto;"
                >
                  {{ showConfirmPassword ? '👁️' : '🔒' }}
                </span>
              </div>
            </div>

            <button type="submit" class="btn" :disabled="isLoading">
              {{ isLoading ? 'Resetting...' : 'Reset Password' }}
            </button>
          </form>

          <p class="footer-text">
            <a @click="step = 1" style="cursor: pointer; color: #2563eb; text-decoration: none; font-weight: 600;">← Back to Email</a>
          </p>
        </template>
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
import { sendResetCode, resetPassword } from '../services/forgotPasswordService'

const router = useRouter()
const step = ref(1)
const email = ref('')
const code = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const isLoading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)

const sendCode = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  if (!email.value.trim()) {
    errorMessage.value = 'Please enter your email'
    return
  }

  isLoading.value = true

  try {
    const response = await sendResetCode(email.value.trim())
    successMessage.value = response.data?.message || 'Reset code sent to your email'
    setTimeout(() => {
      step.value = 2
      successMessage.value = ''
    }, 1500)
  } catch (error) {
    errorMessage.value = error?.response?.data?.error || error?.response?.data?.message || 'Failed to send reset code. Please try again.'
  } finally {
    isLoading.value = false
  }
}

const resetPass = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  if (!code.value.trim() || code.value.length !== 6) {
    errorMessage.value = 'Please enter a valid 6-digit code'
    return
  }

  if (!newPassword.value.trim()) {
    errorMessage.value = 'Please enter a new password'
    return
  }

  if (newPassword.value.length < 8) {
    errorMessage.value = 'Password must be at least 8 characters'
    return
  }

  if (newPassword.value !== confirmPassword.value) {
    errorMessage.value = 'Passwords do not match'
    return
  }

  isLoading.value = true

  try {
    const response = await resetPassword(
      email.value,
      code.value,
      newPassword.value,
      confirmPassword.value
    )
    successMessage.value = response.data?.message || 'Password reset successfully'
    setTimeout(() => {
      router.push('/login')
    }, 1500)
  } catch (error) {
    errorMessage.value = error?.response?.data?.error || error?.response?.data?.message || 'Failed to reset password. Please try again.'
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.forgot-password-page {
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
  padding: 12px;
  border-radius: 8px;
  background: #fee2e2;
  color: #991b1b;
  font-size: 14px;
}

.form-success {
  margin-bottom: 16px;
  padding: 12px;
  border-radius: 8px;
  background: #dcfce7;
  color: #166534;
  font-size: 14px;
}

.hint {
  display: block;
  font-size: 12px;
  color: #64748b;
  margin-top: 4px;
}

.btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}
</style>
