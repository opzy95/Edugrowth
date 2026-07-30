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

          <!-- DEBUG: Show role value -->
          <div style="padding: 10px; background: #f0f0f0; margin-bottom: 10px; font-size: 12px;">
            DEBUG - role value: "{{ role }}" | typeof: {{ typeof role }} | condition: {{ role === 'student' || role === 'tutor' }}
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
import NavBar from '../landing_page/NavBar.vue'
import Footer from '../landing_page/Footer.vue'
import './auth.css'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { register as registerUser } from '../../services/authservice'
// import { persistAuthToken } from '../../axios'

const router = useRouter()
const name = ref('')
const email = ref('')
const role = ref('')
const section = ref('')
const password = ref('')
const confirmPassword = ref('')
const isSubmitting = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const register = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  if (
    !name.value.trim() ||
    !email.value.trim() ||
    !role.value ||
    !section.value ||
    !password.value ||
    !confirmPassword.value
  ) {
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

    const user = response.data.user

    // Store ONLY the user
    localStorage.setItem('user', JSON.stringify(user))

    successMessage.value = response.data.message

    setTimeout(() => {
      if (user.role === 'tutor') {
        router.push('/tutor/settings')
      } else {
        router.push('/student')
      }
    }, 800)
  } catch (error) {
    errorMessage.value =
      error?.response?.data?.message ||
      'Registration failed. Please try again.'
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

.radio-option input[type="radio"]:checked {
  border-color: #667eea;
}

.radio-label {
  font-size: 14px;
  color: #374151;
  user-select: none;
}
</style>