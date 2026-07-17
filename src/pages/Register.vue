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

          <div v-if="role === 'student' || role === 'tutor'" class="form-group">
            <label>Section Level</label>
            <div class="section-options">
              <label class="radio-option">
                <input
                  type="radio"
                  v-model="section"
                  value="basic"
                  required
                />
                <span class="radio-label">🎓 Basic</span>
              </label>
              <label class="radio-option">
                <input
                  type="radio"
                  v-model="section"
                  value="secondary"
                  required
                />
                <span class="radio-label">📚 Secondary</span>
              </label>
            </div>
          </div>

          <div class="form-group">
            <label>Password</label>
            <div class="password-input-wrapper">
              <input
                :type="showPassword ? 'text' : 'password'"
                v-model="password"
                placeholder="Create password"
                required
              />
              <button type="button" class="toggle-password" @click="showPassword = !showPassword" :title="showPassword ? 'Hide password' : 'Show password'">
                <svg v-if="showPassword" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
              </button>
            </div>
          </div>

          <div class="form-group">
            <label>Confirm Password</label>
            <div class="password-input-wrapper">
              <input
                :type="showConfirmPassword ? 'text' : 'password'"
                v-model="confirmPassword"
                placeholder="Confirm password"
                required
              />
              <button type="button" class="toggle-password" @click="showConfirmPassword = !showConfirmPassword" :title="showConfirmPassword ? 'Hide password' : 'Show password'">
                <svg v-if="showConfirmPassword" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
              </button>
            </div>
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
import { persistAuthToken } from '../axios'

const router = useRouter()
const name = ref('')
const email = ref('')
const role = ref('')
const section = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const isSubmitting = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const register = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  if (!name.value.trim() || !email.value.trim() || !role.value || !section.value || !password.value || !confirmPassword.value) {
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
      education_level: section.value,
      password: password.value,
      password_confirmation: confirmPassword.value,
    }

    const response = await registerUser(payload)

    persistAuthToken(response?.data)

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

.section-options {
  display: flex;
  gap: 20px;
  margin-top: 8px;
}

.radio-option {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 10px 16px;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  transition: all 0.2s;
  flex: 1;
}

.radio-option:hover {
  border-color: #667eea;
  background-color: #f9fafb;
}

.radio-option input[type="radio"] {
  cursor: pointer;
  width: 18px;
  height: 18px;
  accent-color: #667eea;
}

.radio-option input[type="radio"]:checked + .radio-label {
  font-weight: 600;
  color: #667eea;
}

.radio-label {
  font-size: 14px;
  color: #374151;
  user-select: none;
}
</style>
