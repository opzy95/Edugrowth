<template>
  <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
    <div class="modal-content" @click.stop>
      <!-- Header -->
      <div class="modal-header">
        <h2 class="modal-title">Join Live Class</h2>
        <button class="modal-close" @click="closeModal">×</button>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="modal-body loading-state">
        <div class="spinner"></div>
        <p>Loading class details...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="modal-body error-state">
        <div class="error-icon">⚠️</div>
        <p class="error-message">{{ error }}</p>
        <button class="btn-secondary" @click="closeModal">Close</button>
      </div>

      <!-- Class Details -->
      <div v-else-if="classData" class="modal-body">
        <!-- Status Banner -->
        <div class="status-banner" :class="`status-${classData.status}`">
          <span class="status-badge">{{ classData.status.toUpperCase() }}</span>
          <span class="status-text">
            <template v-if="classData.status === 'live'">
              🔴 Class is LIVE now - Join immediately!
            </template>
            <template v-else-if="classData.status === 'scheduled'">
              ⏰ Class will start soon - {{ formatTime(classData.start_time) }}
            </template>
            <template v-else>
              ✓ Class has ended
            </template>
          </span>
        </div>

        <!-- Class Info -->
        <div class="class-info-section">
          <div class="class-info-card">
            <h3 class="class-title">{{ classData.title }}</h3>
            <div class="class-details">
              <div class="detail-item">
                <span class="detail-label">👨‍🏫 Tutor</span>
                <span class="detail-value">{{ classData.tutor?.name || 'Unknown' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">📅 Start Time</span>
                <span class="detail-value">{{ formatDateTime(classData.start_time) }}</span>
              </div>
              <div class="detail-item" v-if="classData.description">
                <span class="detail-label">📝 Description</span>
                <span class="detail-value">{{ classData.description }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Join Instructions -->
        <div v-if="classData.status !== 'ended'" class="instructions-section">
          <div class="instructions-card">
            <h4 class="instructions-title">📋 Before You Join</h4>
            <ul class="instructions-list">
              <li>✓ Make sure your microphone and camera are working</li>
              <li>✓ Join from a quiet environment</li>
              <li>✓ Use a stable internet connection</li>
              <li>✓ Check your device permissions for camera/microphone access</li>
            </ul>
          </div>
        </div>

        <!-- Actions -->
        <div class="modal-actions">
          <button
            v-if="classData.status !== 'ended'"
            class="btn-primary"
            @click="joinLiveClass"
            :disabled="joining"
          >
            <span v-if="joining">Joining...</span>
            <span v-else>
              {{ classData.status === 'live' ? '🎥 Join Now' : '📞 Join When Ready' }}
            </span>
          </button>
          <button v-else class="btn-disabled" disabled>
            Class Has Ended
          </button>
          <button class="btn-secondary" @click="closeModal">Close</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from '../../../axios.js'

export default {
  name: 'StudentJoinLiveClass',
  props: {
    classId: {
      type: [String, Number],
      required: true,
    },
    show: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['close', 'joined'],
  data() {
    return {
      showModal: this.show,
      loading: true,
      joining: false,
      error: null,
      classData: null,
    }
  },
  watch: {
    show(newVal) {
      this.showModal = newVal
      if (newVal && !this.classData) {
        this.loadClassDetails()
      }
    },
  },
  mounted() {
    if (this.show && !this.classData) {
      this.loadClassDetails()
    }
  },
  methods: {
    async loadClassDetails() {
      this.loading = true
      this.error = null
      try {
        console.log('[StudentJoinLiveClass] Loading class details for ID:', this.classId)
        const response = await api.get(`/live-classes/${this.classId}`)
        this.classData = response?.data?.data || response?.data || null

        if (!this.classData) {
          this.error = 'Unable to load class details'
        }

        console.log('[StudentJoinLiveClass] ✓ Class loaded:', this.classData)
      } catch (error) {
        console.error('[StudentJoinLiveClass] Error loading class:', error)
        if (error?.response?.status === 410) {
          this.error = 'This class has ended'
        } else {
          this.error = error?.response?.data?.message || 'Failed to load class details. Please try again.'
        }
      } finally {
        this.loading = false
      }
    },
    async joinLiveClass() {
      if (!this.classData) return

      this.joining = true
      try {
        console.log('[StudentJoinLiveClass] Attempting to join class:', this.classId)

        // Navigate to live classroom
        this.$router.push({
          name: 'LiveClassRoom',
          params: { id: this.classId },
        })

        // Emit event
        this.$emit('joined', this.classData)
        this.closeModal()
      } catch (error) {
        console.error('[StudentJoinLiveClass] Error joining class:', error)
        this.error = 'Failed to join class. Please try again.'
      } finally {
        this.joining = false
      }
    },
    closeModal() {
      this.showModal = false
      this.$emit('close')
    },
    formatDateTime(dateTime) {
      if (!dateTime) return 'TBD'
      try {
        const date = new Date(dateTime)
        return date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      } catch {
        return dateTime
      }
    },
    formatTime(dateTime) {
      if (!dateTime) return 'TBD'
      try {
        const date = new Date(dateTime)
        return date.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        })
      } catch {
        return dateTime
      }
    },
  },
}
</script>

<style src="./StudentJoinLiveClass.css" scoped></style>
