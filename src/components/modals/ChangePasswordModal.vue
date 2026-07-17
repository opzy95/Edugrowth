<template>
  <div v-show="isOpen" class="modal-overlay" @click.self="closeModal">
    <div class="modal-content">
      <!-- Header -->
      <div class="modal-header">
        <h2 class="modal-title">Change Password</h2>
        <button class="modal-close" @click="closeModal" type="button">✕</button>
      </div>

      <!-- Body -->
      <div class="modal-body">
        <p class="modal-subtitle">Keep your account secure by using a strong password.</p>

        <!-- Error Message -->
        <div v-if="errorMsg" class="alert alert-error">{{ errorMsg }}</div>
        <div v-if="successMsg" class="alert alert-success">{{ successMsg }}</div>

        <!-- Form -->
        <div class="form-group">
          <label>Current Password</label>
          <div class="password-input-wrapper">
            <input v-model="pwd.old" :type="showOldPassword ? 'text' : 'password'" placeholder="Enter current password" />
            <button type="button" class="toggle-password" @click="showOldPassword = !showOldPassword" :title="showOldPassword ? 'Hide password' : 'Show password'">
              <svg v-if="showOldPassword" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
            </button>
          </div>
        </div>

        <div class="form-group">
          <label>New Password</label>
          <div class="password-input-wrapper">
            <input v-model="pwd.new" :type="showNewPassword ? 'text' : 'password'" placeholder="Enter new password" @input="checkStrength" />
            <button type="button" class="toggle-password" @click="showNewPassword = !showNewPassword" :title="showNewPassword ? 'Hide password' : 'Show password'">
              <svg v-if="showNewPassword" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
            </button>
          </div>
          <div v-if="pwd.new.length > 0" class="strength-wrap">
            <div class="strength-bar"><div class="strength-fill" :class="strengthClass" :style="{ width: strengthWidth }"></div></div>
            <span class="strength-text" :class="strengthClass">{{ strengthText }}</span>
          </div>
        </div>

        <div class="form-group">
          <label>Confirm Password</label>
          <div class="password-input-wrapper">
            <input v-model="pwd.confirm" :type="showConfirmPassword ? 'text' : 'password'" placeholder="Confirm password" />
            <button type="button" class="toggle-password" @click="showConfirmPassword = !showConfirmPassword" :title="showConfirmPassword ? 'Hide password' : 'Show password'">
              <svg v-if="showConfirmPassword" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="modal-footer">
        <button class="btn-cancel" @click="closeModal">Cancel</button>
        <button class="btn-submit" @click="handleSubmit" :disabled="isLoading">{{ isLoading ? 'Updating...' : 'Reset Password' }}</button>
      </div>
    </div>
  </div>
</template>

<script>
import { changePassword } from '../../services/authservice'

export default {
  name: 'ChangePasswordModal',
  props: {
    isOpen: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      pwd: {
        old: '',
        new: '',
        confirm: '',
      },
      errorMsg: '',
      successMsg: '',
      isLoading: false,
      showOldPassword: false,
      showNewPassword: false,
      showConfirmPassword: false,
    }
  },
  computed: {
    strengthText() {
      const len = this.pwd.new.length
      if (len === 0) return ''
      if (len < 8) return 'Weak'
      if (len <= 12) return 'Fair'
      return 'Strong'
    },
    strengthClass() {
      const t = this.strengthText
      if (t === 'Weak') return 'weak'
      if (t === 'Fair') return 'fair'
      return 'strong'
    },
    strengthWidth() {
      const t = this.strengthText
      if (t === 'Weak') return '33%'
      if (t === 'Fair') return '66%'
      return '100%'
    },
  },
  methods: {
    checkStrength() {
      // computed handles display
    },
    validate() {
      this.errorMsg = ''
      if (!this.pwd.old.trim()) {
        this.errorMsg = 'Please enter your current password.'
        return false
      }
      if (!this.pwd.new.trim()) {
        this.errorMsg = 'Please enter a new password.'
        return false
      }
      if (!this.pwd.confirm.trim()) {
        this.errorMsg = 'Please confirm your password.'
        return false
      }
      if (this.pwd.new !== this.pwd.confirm) {
        this.errorMsg = 'Passwords do not match.'
        return false
      }
      if (this.pwd.new.length < 8) {
        this.errorMsg = 'Password must be at least 8 characters.'
        return false
      }
      if (this.pwd.old === this.pwd.new) {
        this.errorMsg = 'New password cannot be the same as current.'
        return false
      }
      return true
    },
    async handleSubmit() {
      if (!this.validate()) return
      this.isLoading = true
      this.errorMsg = ''
      this.successMsg = ''
      try {
        const response = await changePassword({
          old_password: this.pwd.old,
          new_password: this.pwd.new,
          new_password_confirmation: this.pwd.confirm,
        })
        // Backend returns {message: "Password changed successfully"}
        if (response.data?.message || response.message) {
          this.successMsg = 'Password changed successfully!'
          this.pwd = { old: '', new: '', confirm: '' }
          setTimeout(() => {
            this.closeModal()
            this.$emit('success')
          }, 1500)
        } else {
          this.errorMsg = response.error || 'Failed to change password.'
        }
      } catch (error) {
        console.error('Password change error:', error)
        this.errorMsg = error?.response?.data?.message || error?.response?.data?.error || 'Failed to change password.'
      } finally {
        this.isLoading = false
      }
    },
    closeModal() {
      this.$emit('close')
      setTimeout(() => {
        this.pwd = { old: '', new: '', confirm: '' }
        this.errorMsg = ''
        this.successMsg = ''
      }, 200)
    },
  },
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.2s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.modal-content {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  width: 90%;
  max-width: 420px;
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24px 24px 16px;
  border-bottom: 1px solid #f0f0f0;
}

.modal-title {
  font-size: 18px;
  font-weight: 700;
  color: #111827;
  margin: 0;
}

.modal-close {
  background: none;
  border: none;
  cursor: pointer;
  color: #9CA3AF;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s;
}

.modal-close:hover {
  color: #111827;
}

.modal-body {
  padding: 24px;
}

.modal-subtitle {
  font-size: 13px;
  color: #6B7280;
  margin: 0 0 16px;
  line-height: 1.5;
}

.alert {
  padding: 12px 14px;
  border-radius: 8px;
  font-size: 13px;
  margin-bottom: 16px;
  border: 1px solid;
}

.alert-error {
  background: #FEF2F2;
  color: #991B1B;
  border-color: #FECACA;
}

.alert-success {
  background: #F0FDF4;
  color: #166534;
  border-color: #BBEF63;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.form-label {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
}

input[type="password"] {
  width: 100%;
  padding: 10px 13px;
  border: 1.5px solid #D1D5DB;
  border-radius: 8px;
  font-size: 14px;
  color: #111827;
  outline: none;
  transition: border-color 0.2s;
  font-family: inherit;
}

input[type="password"]:focus {
  border-color: #2563EB;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.08);
}

.password-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.password-input-wrapper input {
  width: 100%;
  padding-right: 40px;
}

.toggle-password {
  position: absolute;
  right: 12px;
  background: none;
  border: none;
  cursor: pointer;
  color: #9CA3AF;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  transition: color 0.2s;
}

.toggle-password:hover {
  color: #374151;
}

.modal-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid #f0f0f0;
}

.btn-cancel {
  padding: 9px 18px;
  background: #F3F4F6;
  color: #374151;
  border: none;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
  font-family: inherit;
}

.btn-cancel:hover {
  background: #E5E7EB;
}

.btn-submit {
  padding: 9px 18px;
  background: #2563EB;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
  font-family: inherit;
}

.btn-submit:hover:not(:disabled) {
  background: #1D4ED8;
}

.btn-submit:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.strength-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 8px;
}

.strength-bar {
  flex: 1;
  height: 5px;
  background: #E5E7EB;
  border-radius: 3px;
  overflow: hidden;
}

.strength-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.3s, background 0.3s;
}

.strength-fill.weak {
  background: #EF4444;
}

.strength-fill.fair {
  background: #F59E0B;
}

.strength-fill.strong {
  background: #10B981;
}

.strength-text {
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.strength-text.weak {
  color: #EF4444;
}

.strength-text.fair {
  color: #F59E0B;
}

.strength-text.strong {
  color: #10B981;
}
</style>
