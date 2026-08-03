<template>
  <div class="modal-overlay" @click.self="closeModal">
    <div class="modal-content" @click.stop>
      <!-- Breadcrumb -->
      <nav class="breadcrumb">
        <a href="#" @click.prevent="closeModal">Lessons</a>
        <span class="sep">›</span>
        <span class="crumb-current">Schedule Live Class</span>
      </nav>

      <!-- Page Header -->
      <div class="page-header">
        <h1>Schedule Live Class</h1>
        <div class="page-header-actions">
          <button class="btn-close" @click="closeModal">✕ Cancel</button>
        </div>
      </div>

      <!-- Form Content -->
      <div class="single-column">
        <div class="sections">
          <!-- Success Message -->
          <div v-if="createdClass" class="section-card success-state">
            <div class="section-header">
              <div class="section-icon success">✓</div>
              <div class="section-title-group">
                <div class="section-title">Live Class Created!</div>
                <div class="section-subtitle">Your class is ready to use</div>
              </div>
            </div>
            <div class="section-body">
              <div class="success-details">
                <div class="success-item">
                  <span class="success-label">Class Title</span>
                  <span class="success-value">{{ createdClass.title }}</span>
                </div>
                <div class="success-item">
                  <span class="success-label">Scheduled for</span>
                  <span class="success-value">{{ formatDateTime(createdClass.start_time) }}</span>
                </div>
                <div class="success-item">
                  <span class="success-label">Course</span>
                  <span class="success-value">{{ getCourseTitle(createdClass.course_id) }}</span>
                </div>
              </div>
              <div class="success-actions">
                <router-link :to="`/live-class/${createdClass.id}`" class="btn-primary">
                  Open Classroom
                </router-link>
                <button type="button" class="btn-secondary" @click="resetForm">
                  Create Another Class
                </button>
              </div>
            </div>
          </div>

          <!-- Form -->
          <form v-else @submit.prevent="createClass" class="form-container">
            <!-- Class Details -->
            <div class="section-card">
              <div class="section-header">
                <div class="section-icon blue">ℹ️</div>
                <div class="section-title-group">
                  <div class="section-title">Class Details</div>
                  <div class="section-subtitle">Enter the basic information about your live class</div>
                </div>
              </div>
              <div class="section-body">
                <!-- Course Selection -->
                <div class="form-group">
                  <label class="form-label">Course / Subject <span style="color: #dc2626;">*</span></label>
                  <select v-model="form.course_id" class="form-select" required>
                    <option value="">Select a course</option>
                    <option v-for="course in courses" :key="course.id" :value="course.id">
                      {{ course.title }}
                    </option>
                  </select>
                  <small v-if="!form.course_id" style="color: #6b7280;">Choose the course this live class belongs to</small>
                </div>

                <!-- Class Title -->
                <div class="form-group">
                  <label class="form-label">Class Title <span style="color: #dc2626;">*</span></label>
                  <input
                    v-model="form.title"
                    type="text"
                    class="form-input"
                    placeholder="e.g. Week 3: Algebra Fundamentals"
                    required
                  />
                  <small style="color: #6b7280;">Make it descriptive so students know what to expect</small>
                </div>

                <div class="form-group">
                  <label class="form-label">Class</label>
                  <select v-model="form.class_level" class="form-select">
                    <option value="">Select Class</option>
                    <option v-for="gradeOption in classOptions" :key="gradeOption" :value="gradeOption">
                      {{ gradeOption }}
                    </option>
                  </select>
                  <small style="color: #6b7280;">Choose the class or grade level for this live class</small>
                </div>

                <!-- Description -->
                <div class="form-group">
                  <label class="form-label">Description</label>
                  <textarea
                    v-model="form.description"
                    class="form-textarea"
                    placeholder="What will you cover in this class? Any topics students should prepare?"
                    rows="4"
                  ></textarea>
                  <small style="color: #6b7280;">{{ form.description.length }}/500 characters</small>
                </div>
              </div>
            </div>

            <!-- Scheduling -->
            <div class="section-card">
              <div class="section-header">
                <div class="section-icon blue">📅</div>
                <div class="section-title-group">
                  <div class="section-title">Schedule</div>
                  <div class="section-subtitle">When will this live class take place?</div>
                </div>
              </div>
              <div class="section-body">
                <!-- Start Time -->
                <div class="form-group">
                  <label class="form-label">Start Date & Time <span style="color: #dc2626;">*</span></label>
                  <input
                    v-model="form.start_time"
                    type="datetime-local"
                    class="form-input"
                    required
                  />
                  <small style="color: #6b7280;">Schedule for when your students are available</small>
                </div>
              </div>
            </div>

            <!-- Error Message -->
            <div v-if="errorMessage" class="error-alert">
              <span class="error-icon">⚠️</span>
              <span class="error-text">{{ errorMessage }}</span>
            </div>

            <!-- Action Buttons -->
            <div class="form-actions">
              <button type="button" class="btn-secondary" @click="closeModal">Cancel</button>
              <button type="submit" class="btn-primary" :disabled="loading">
                <span v-if="loading">Creating...</span>
                <span v-else>Schedule Live Class</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { getCourses } from '../../../services/courseservice.js'
import api from '../../../axios.js'

export default {
  name: 'TutorCreateLiveClass',
  emits: ['close', 'class-created'],
  data() {
    return {
      loading: false,
      createdClass: null,
      courses: [],
      classOptions: [
        'Basic 1',
        'Basic 2',
        'Basic 3',
        'Basic 4',
        'Basic 5',
        'Basic 6',
        'JSS1',
        'JSS2',
        'JSS3',
        'SS1',
        'SS2',
        'SS3',
      ],
      errorMessage: '',
      form: {
        course_id: '',
        title: '',
        class_level: '',
        description: '',
        start_time: '',
      },
    }
  },
  mounted() {
    this.loadCourses()
  },
  methods: {
    async loadCourses() {
      try {
        console.log('[TutorCreateLiveClass] Loading courses...')
        const result = await getCourses()
        if (result.success) {
          this.courses = result.data
          console.log('[TutorCreateLiveClass] ✓ Courses loaded:', this.courses.length)
        } else {
          this.errorMessage = 'Unable to load courses'
          console.error('[TutorCreateLiveClass] Error loading courses:', result.error)
        }
      } catch (error) {
        console.error('[TutorCreateLiveClass] Fatal error loading courses:', error)
        this.errorMessage = 'Unable to load courses. Please try again.'
      }
    },
    async createClass() {
      // Validate required fields
      if (!this.form.course_id) {
        this.errorMessage = 'Please select a course'
        return
      }
      if (!this.form.title.trim()) {
        this.errorMessage = 'Please enter a class title'
        return
      }
      if (!this.form.start_time) {
        this.errorMessage = 'Please select a start date and time'
        return
      }

      this.loading = true
      this.errorMessage = ''

      try {
        console.log('[TutorCreateLiveClass] Creating live class...', this.form)
        
        // Prepare the payload with the correct fields
        const payload = {
          course_id: this.form.course_id,
          title: this.form.title,
          class_level: this.form.class_level,
          start_time: this.form.start_time,
          description: this.form.description,
        }
        
        const response = await api.post('/tutor/live-classes', payload)
        const classData = response?.data?.data || response?.data || null

        if (classData) {
          console.log('[TutorCreateLiveClass] ✓ Live class created:', classData)
          this.createdClass = classData
          this.$emit('class-created', classData)
        } else {
          this.errorMessage = 'Live class created but no data returned'
        }
      } catch (error) {
        console.error('[TutorCreateLiveClass] Error creating live class:', error)
        this.errorMessage = error?.response?.data?.message || error?.response?.data?.error || error?.message || 'Unable to create the live class. Please try again.'
      } finally {
        this.loading = false
      }
    },
    resetForm() {
      this.createdClass = null
      this.errorMessage = ''
      this.form = {
        course_id: '',
        title: '',
        description: '',
        start_time: '',
      }
    },
    getCourseTitle(courseId) {
      const course = this.courses.find(c => c.id === courseId)
      return course ? course.title : 'Unknown Course'
    },
    closeModal() {
      this.$emit('close')
    },
    formatDateTime(dateTime) {
      if (!dateTime) return ''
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
  },
}
</script>

<style src="./TutorCreateLiveClass.css" scoped></style>
