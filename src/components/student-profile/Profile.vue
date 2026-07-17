<template>
  <div class="app-layout">
    <!-- Reusable Sidebar Component -->
    <StudentSidebar 
      :isOpen="sidebarOpen" 
      @toggle-menu="sidebarOpen = !sidebarOpen"
      @close-menu="sidebarOpen = false"
    />

    <!-- Main Content -->
    <div class="main-content">
      <!-- Reusable StudentTopbar -->
      <StudentTopbar />

      <!-- Profile Content -->
      <div class="profile-content">
        <!-- Loading State -->
        <div v-if="loading" class="loading-state">
          <div class="spinner"></div>
          <p>Loading your profile...</p>
        </div>

        <!-- Error Message -->
        <div v-if="errorMessage" class="error-banner">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <span>{{ errorMessage }}</span>
          <button @click="errorMessage = ''" class="close-btn">✕</button>
        </div>

        <!-- Success Message -->
        <div v-if="successMessage" class="success-banner">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><polyline points="20 6 9 17 4 12"/></svg>
          <span>{{ successMessage }}</span>
          <button @click="successMessage = ''" class="close-btn">✕</button>
        </div>

        <template v-if="!loading">
        <!-- Hero Row -->
        <div class="hero-row">
          <!-- Profile Hero Card -->
          <div class="hero-card">
            <div class="avatar-wrap">
              <div class="avatar-lg">
                <img :src="profile.avatar_url" :alt="profile.full_name" />
              </div>
              <button class="edit-avatar-btn" @click="$refs.avatarInput.click()" :disabled="uploadingAvatar">
                <svg v-if="!uploadingAvatar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="12" height="12"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                <span v-else class="upload-spinner"></span>
              </button>
              <input 
                ref="avatarInput" 
                type="file" 
                accept="image/*" 
                style="display: none"
                @change="handleAvatarUpload"
                :disabled="uploadingAvatar"
              />
            </div>
            <div class="hero-info">
              <span v-if="profile.honor_roll" class="honor-badge">HONOR ROLL STUDENT</span>
              <h1 class="student-name">{{ profile.full_name }}</h1>
              <p class="student-meta">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
                {{ profile.grade }}, {{ profile.school_name }}
              </p>
              <p class="student-since">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15"><polyline points="20 6 9 17 4 12"/></svg>
                Member since {{ profile.member_since }}
              </p>
            </div>
          </div>

          <!-- Growth Progress Card -->
          <div class="growth-card">
            <p class="growth-label">Growth Progress</p>
            <p class="growth-level">Level {{ growth.level }}</p>
            <p class="growth-xp">{{ growth.currentXP }} / {{ growth.requiredXP }} XP</p>
            <div class="xp-bar-track">
              <div class="xp-bar-fill" :style="{width: growth.percentage + '%'}"></div>
            </div>
            <span class="xp-percent">{{ growth.percentage }}%</span>
          </div>
        </div>

        <!-- Info Row -->
        <div class="info-row">
          <!-- Personal Information -->
          <div class="card personal-card">
            <div class="card-header">
              <h2>Personal Information</h2>
              <button class="save-btn" @click="saveProfileChanges" :disabled="saving">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
                {{ saving ? 'Saving...' : 'Save Changes' }}
              </button>
            </div>
            <div class="form-grid">
              <div class="form-group">
                <label>First Name</label>
                <input v-model="profile.first_name" type="text" :disabled="saving" class="editable-field" placeholder="Enter first name" />
              </div>
              <div class="form-group">
                <label>Last Name</label>
                <input v-model="profile.last_name" type="text" :disabled="saving" class="editable-field" placeholder="Enter last name" />
              </div>
              <div class="form-group">
                <label>Email Address</label>
                <input v-model="profile.email" type="email" disabled class="read-only-field" />
              </div>
              <div class="form-group">
                <label>Phone Number</label>
                <input v-model="profile.phone" type="tel" :disabled="saving" class="editable-field" placeholder="Enter phone number" />
              </div>
              <div class="form-group">
                <label>Location</label>
                <input v-model="profile.location" type="text" :disabled="saving" class="editable-field" placeholder="Enter location" />
              </div>
              <div class="form-group">
                <label>School Name</label>
                <input v-model="profile.school_name" type="text" :disabled="saving" class="editable-field" placeholder="Enter school name" />
              </div>
            </div>
          </div>

          <!-- Academic Goals -->
          <div class="card goals-card">
            <div class="card-header">
              <h2>Academic Goals</h2>
              <button class="add-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              </button>
            </div>
            <div class="goals-list">
              <div class="goal-item">
                <div class="goal-icon goal-icon--blue">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>
                </div>
                <div class="goal-text">
                  <strong>Master Calculus</strong>
                  <span>Focus: Derivatives &amp; Integrals</span>
                </div>
                <button class="check-btn">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><circle cx="12" cy="12" r="10"/><polyline points="9 12 11 14 15 10"/></svg>
                </button>
              </div>
              <div class="goal-item">
                <div class="goal-icon goal-icon--green">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                </div>
                <div class="goal-text">
                  <strong>Improve Essay Writing</strong>
                  <span>Focus: Structural Thesis Design</span>
                </div>
                <button class="check-btn">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><circle cx="12" cy="12" r="10"/><polyline points="9 12 11 14 15 10"/></svg>
                </button>
              </div>
              <div class="goal-item">
                <div class="goal-icon goal-icon--orange">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
                </div>
                <div class="goal-text">
                  <strong>B2 Spanish Level</strong>
                  <span>Focus: Conversational Fluency</span>
                </div>
                <button class="check-btn">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><circle cx="12" cy="12" r="10"/><polyline points="9 12 11 14 15 10"/></svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Settings Row -->
        <div class="info-row">
          <!-- Account Settings -->
          <div class="card settings-card">
            <div class="card-header">
              <h2>Account Settings</h2>
            </div>
            <div class="settings-list">
              <div class="setting-item">
                <div class="setting-text">
                  <strong>Email Notifications</strong>
                  <span>Receive weekly progress reports and tutor alerts.</span>
                </div>
                <label class="toggle">
                  <input v-model="settings.emailNotifications" type="checkbox" @change="saveSettings" :disabled="saving" />
                  <span class="toggle-track"></span>
                </label>
              </div>
              <div class="setting-item">
                <div class="setting-text">
                  <strong>Profile Visibility</strong>
                  <span>Allow fellow students and tutors to find you.</span>
                </div>
                <label class="toggle">
                  <input v-model="settings.profileVisibility" type="checkbox" @change="saveSettings" :disabled="saving" />
                  <span class="toggle-track"></span>
                </label>
              </div>
              <div class="setting-item">
                <div class="setting-text">
                  <strong>Learning Analytics</strong>
                  <span>Share anonymized data to improve AI recommendations.</span>
                </div>
                <label class="toggle">
                  <input v-model="settings.learningAnalytics" type="checkbox" @change="saveSettings" :disabled="saving" />
                  <span class="toggle-track"></span>
                </label>
              </div>
            </div>
          </div>

          <!-- Security -->
          <div class="card security-card">
            <div class="security-header">
              <svg viewBox="0 0 24 24" fill="none" stroke="#e53e3e" stroke-width="2" width="18" height="18"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              <span class="security-title">Security</span>
            </div>
            <p class="security-desc">Keep your account secure by regularly updating your password and monitoring login activity.</p>
            <button class="change-password-btn" @click="openPasswordModal">Change Password</button>
            <button class="tfa-btn">Two-Factor Authentication</button>
          </div>
        </div>
        </template>
      </div>
    </div>

    <!-- Change Password Modal -->
    <ChangePasswordModal 
      :isOpen="showPasswordModal" 
      @close="showPasswordModal = false"
      @success="onPasswordChangeSuccess"
    />
  </div>
</template>

<script>
import { ref, onMounted, reactive } from 'vue'
import StudentSidebar from '../Dashboard/student/StudentSidebar.vue'
import StudentTopbar from '../Dashboard/student/StudentTopbar.vue'
import ChangePasswordModal from '../modals/ChangePasswordModal.vue'
import { 
  getStudentProfile, 
  updateStudentProfile, 
  getStudentGoals,
  addStudentGoal,
  deleteStudentGoal,
  updateStudentSettings,
  getStudentGrowth,
  uploadAvatar
} from '../../services/studentprofileservice.js'

export default {
  name: 'ProfileView',
  components: {
    StudentSidebar,
    StudentTopbar,
    ChangePasswordModal,
  },
  setup() {
    const sidebarOpen = ref(false)
    const showPasswordModal = ref(false)
    const loading = ref(true)
    const saving = ref(false)
    const uploadingAvatar = ref(false)
    const avatarInput = ref(null)
    const successMessage = ref('')
    const errorMessage = ref('')

    // Profile data
    const profile = reactive({
      full_name: '',
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      location: '',
      school_name: '',
      grade: '',
      avatar_url: 'https://i.pravatar.cc/120?img=11',
      honor_roll: false,
      member_since: new Date().getFullYear(),
    })

    // Growth data
    const growth = reactive({
      level: 0,
      currentXP: 0,
      requiredXP: 3000,
      percentage: 0,
    })

    // Goals
    const goals = ref([])
    const newGoal = reactive({
      title: '',
      description: '',
      icon: 'book',
    })

    // Settings
    const settings = reactive({
      emailNotifications: true,
      profileVisibility: false,
      learningAnalytics: true,
    })

    // Load all profile data
    const loadProfileData = async () => {
      try {
        loading.value = true
        errorMessage.value = ''

        // Load profile
        const profileResult = await getStudentProfile()
        console.log('[Profile.vue] getStudentProfile result:', profileResult)
        
        if (profileResult.success && profileResult.data) {
          const data = profileResult.data
          console.log('[Profile.vue] Profile data received:', data)
          
          // Map API fields to component fields
          Object.assign(profile, {
            full_name: data.name || data.full_name || 'Student',
            first_name: data.first_name || '',
            last_name: data.last_name || '',
            email: data.email || '',
            phone: data.phone || data.phone_number || '',  // Handle both phone and phone_number
            location: data.location || '',
            school_name: data.school_name || 'School Name',
            grade: data.grade || data.education_level || 'Grade 11',
            avatar_url: data.avatar_url || profile.avatar_url,
            honor_roll: data.honor_roll || false,
            member_since: data.created_at ? new Date(data.created_at).getFullYear() : new Date().getFullYear(),
          })
          console.log('[Profile.vue] Profile object after assignment:', profile)
        } else {
          console.warn('[Profile.vue] Profile load failed:', profileResult)
        }

        // Load growth data
        const growthResult = await getStudentGrowth()
        if (growthResult.success && growthResult.data) {
          const data = growthResult.data
          Object.assign(growth, {
            level: data.level || 14,
            currentXP: data.current_xp || 2450,
            requiredXP: data.required_xp || 3000,
            percentage: Math.round((data.current_xp / data.required_xp) * 100) || 82,
          })
        }

        // Load goals
        const goalsResult = await getStudentGoals()
        if (goalsResult.success && Array.isArray(goalsResult.data)) {
          goals.value = goalsResult.data
        }

        loading.value = false
      } catch (error) {
        console.error('Error loading profile:', error)
        errorMessage.value = 'Failed to load profile data'
        loading.value = false
      }
    }

    // Save profile changes
    const saveProfileChanges = async () => {
      try {
        saving.value = true
        errorMessage.value = ''
        successMessage.value = ''

        // Send first_name, last_name, phone, location, and school_name to backend
        const result = await updateStudentProfile({
          first_name: profile.first_name,
          last_name: profile.last_name,
          phone: profile.phone,
          location: profile.location,
          school_name: profile.school_name,
        })

        if (result.success) {
          successMessage.value = result.message || 'Profile updated successfully!'
          setTimeout(() => { successMessage.value = '' }, 3000)
          // Reload profile data to ensure avatar_url is persisted
          await loadProfileData()
        } else {
          errorMessage.value = result.error || 'Failed to save changes'
        }

        saving.value = false
      } catch (error) {
        console.error('Error saving profile:', error)
        errorMessage.value = 'Error saving profile changes'
        saving.value = false
      }
    }

    // Add new goal
    const addGoal = async () => {
      if (!newGoal.title.trim()) {
        errorMessage.value = 'Please enter a goal title'
        return
      }

      try {
        saving.value = true
        const result = await addStudentGoal({
          title: newGoal.title,
          description: newGoal.description,
          category: newGoal.icon,
        })

        if (result.success) {
          goals.value.push(result.data)
          newGoal.title = ''
          newGoal.description = ''
          successMessage.value = 'Goal added successfully!'
          setTimeout(() => { successMessage.value = '' }, 3000)
        } else {
          errorMessage.value = result.error || 'Failed to add goal'
        }

        saving.value = false
      } catch (error) {
        console.error('Error adding goal:', error)
        errorMessage.value = 'Error adding goal'
        saving.value = false
      }
    }

    // Delete goal
    const deleteGoal = async (goalId) => {
      if (!confirm('Are you sure you want to delete this goal?')) return

      try {
        const result = await deleteStudentGoal(goalId)
        if (result.success) {
          goals.value = goals.value.filter(g => g.id !== goalId)
          successMessage.value = 'Goal deleted successfully!'
          setTimeout(() => { successMessage.value = '' }, 3000)
        } else {
          errorMessage.value = result.error || 'Failed to delete goal'
        }
      } catch (error) {
        console.error('Error deleting goal:', error)
        errorMessage.value = 'Error deleting goal'
      }
    }

    // Save settings
    const saveSettings = async () => {
      try {
        saving.value = true
        const result = await updateStudentSettings(settings)
        if (result.success) {
          successMessage.value = 'Settings saved successfully!'
          setTimeout(() => { successMessage.value = '' }, 3000)
        } else {
          errorMessage.value = result.error || 'Failed to save settings'
        }
        saving.value = false
      } catch (error) {
        console.error('Error saving settings:', error)
        errorMessage.value = 'Error saving settings'
        saving.value = false
      }
    }

    const openPasswordModal = () => {
      showPasswordModal.value = true
    }

    const onPasswordChangeSuccess = () => {
      showPasswordModal.value = false
      successMessage.value = 'Password changed successfully!'
      setTimeout(() => { successMessage.value = '' }, 3000)
    }

    // Handle avatar upload
    const handleAvatarUpload = async (event) => {
      const file = event.target.files[0]
      if (!file) return

      // Validate file type
      if (!file.type.startsWith('image/')) {
        errorMessage.value = 'Please select a valid image file'
        return
      }

      // Validate file size (2MB max)
      if (file.size > 2 * 1024 * 1024) {
        errorMessage.value = 'Image size must be less than 2MB'
        return
      }

      try {
        uploadingAvatar.value = true
        errorMessage.value = ''
        successMessage.value = ''

        const formData = new FormData()
        formData.append('avatar', file)

        const result = await uploadAvatar(formData)

        if (result.success || result.avatar_url) {
          // Update profile avatar immediately
          profile.avatar_url = result.avatar_url
          successMessage.value = 'Profile picture updated successfully!'
          setTimeout(() => { successMessage.value = '' }, 3000)
          // Reload profile to ensure avatar_url persists
          setTimeout(() => {
            loadProfileData()
          }, 500)
        } else {
          errorMessage.value = result.error || result.message || 'Failed to upload avatar'
        }

        uploadingAvatar.value = false
      } catch (error) {
        console.error('Error uploading avatar:', error)
        errorMessage.value = error.response?.data?.message || 'Error uploading profile picture'
        uploadingAvatar.value = false
      }

      // Reset file input
      event.target.value = ''
    }

    // Load data on component mount
    onMounted(() => {
      loadProfileData()
    })

    return {
      sidebarOpen,
      showPasswordModal,
      openPasswordModal,
      onPasswordChangeSuccess,
      loading,
      saving,
      uploadingAvatar,
      avatarInput,
      successMessage,
      errorMessage,
      profile,
      growth,
      goals,
      newGoal,
      settings,
      saveProfileChanges,
      addGoal,
      deleteGoal,
      saveSettings,
      loadProfileData,
      handleAvatarUpload,
    }
  },
}
</script>

<style src="./profile.css" scoped></style>