<template>
  <!-- Content rendered within TutorLayout (has persistent sidebar and topbar) -->
  <div class="lesson-page">
    <!-- Notification Toast -->
    <transition name="toast-fade">
      <div
        v-if="notification.show"
        class="notification-toast"
        :class="[`notification-${notification.type}`]"
      >
        <span v-if="notification.type === 'success'" class="notification-icon">✓</span>
        <span v-else-if="notification.type === 'error'" class="notification-icon">✕</span>
        <span v-else class="notification-icon">ℹ</span>
        <span class="notification-message">{{ notification.message }}</span>
        <button class="notification-close" @click="notification.show = false">×</button>
      </div>
    </transition>

    <!-- Verification Required Modal -->
    <VerificationRequiredModal
      v-if="showVerificationModal"
      @close="showVerificationModal = false"
      @go-to-settings="goToSettings"
    />

    <!-- Page content (hidden if not verified) -->
    <div v-show="!showVerificationModal">
      <!-- Page Header -->
      <div class="page-header">
      <div>
        <h1 class="page-title">Lessons</h1>
        <p class="page-subtitle">Manage your curriculum and track student progress across all modules.</p>
      </div>
      <div class="page-actions">
        <!-- <button class="btn-filter">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
          </svg>
          Filter
        </button> -->
        <button @click="openCreateLesson" class="primary-btn btn-lesson blue-btn">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:18px;height:18px;margin-right:6px;">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="16" />
            <line x1="8" y1="12" x2="16" y2="12" />
          </svg>
          Create Lesson
        </button>
        <button @click="showCreateLiveClassModal = true" class="btn-filter">
          Create Live Class
        </button>
      </div>
    </div>

    <!-- Modals -->
    <TutorCreateLesson
      v-if="showTutorCreateLesson"
      :editLesson="editingLesson"
      :subjects="subjects"
      :initialSubject="selectedSubject"
      @close="showTutorCreateLesson=false"
      @lesson-created="addLesson"
      @lesson-updated="updateLesson"
    />

    <CourseViewer
      v-if="showCourseViewer && viewingLesson"
      :lesson="viewingLesson"
      @close="showCourseViewer = false"
      @course-completed="onCourseCompleted"
    />

    <TutorQuizEditor
      v-if="showTutorQuiz"
      :lessonId="quizTargetLesson ? quizTargetLesson.id : null"
      :initialQuestions="quizTargetLesson ? getQuizArray(quizTargetLesson) : []"
      @close="showTutorQuiz = false"
      @quiz-saved="saveQuiz"
    />

    <!-- Live Class Modal -->
    <TutorCreateLiveClass
      v-if="showCreateLiveClassModal"
      @close="showCreateLiveClassModal = false"
      @class-created="onLiveClassCreated"
    />

    <!-- Stats Cards -->
    <div class="stats-grid">
      <div class="stat-card">
        <span class="stat-label">Total Lessons Taught</span>
        <div class="stat-value">{{ stats.total_lessons_taught }} <span class="stat-badge green">+12%</span></div>
      </div>
      <div class="stat-card">
        <span class="stat-label">Avg. Attendance</span>
        <div class="stat-value">{{ stats.avg_attendance }}% <span class="stat-badge green">+3%</span></div>
      </div>
      <div class="stat-card">
        <span class="stat-label">Active Students</span>
        <div class="stat-value">{{ stats.active_students }} <span class="stat-sub">Engaged</span></div>
      </div>
      <div class="stat-card">
        <span class="stat-label">Content Mastery</span>
        <div class="stat-value">{{ stats.content_mastery }}%</div>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: stats.content_mastery + '%' }"></div>
        </div>
      </div>
    </div>

    <!-- Course Modules Section -->
    <div class="section-header">
      <h2 class="section-title">Course Modules</h2>
      <!-- <div class="view-toggle">
        <button class="toggle-btn active">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="7" height="7" />
            <rect x="13" y="3" width="7" height="7" />
            <rect x="3" y="13" width="7" height="7" />
            <rect x="13" y="13" width="7" height="7" />
          </svg>
        </button>
        <button class="toggle-btn">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="8" y1="6" x2="21" y2="6" />
            <line x1="8" y1="12" x2="21" y2="12" />
            <line x1="8" y1="18" x2="21" y2="18" />
            <line x1="3" y1="6" x2="3.01" y2="6" />
            <line x1="3" y1="12" x2="3.01" y2="12" />
            <line x1="3" y1="18" x2="3.01" y2="18" />
          </svg>
        </button>
      </div> -->
    </div>

    <!-- Lessons Grid -->
    <div class="modules-grid">
      <div v-for="lesson in lessons" :key="lesson.id" class="module-card">
        <div class="module-thumb blue compact-thumb" @click="openCourse(lesson)" style="cursor:pointer">
          <span class="module-badge" :class="lesson.status">{{ lesson.status }}</span>
          <span class="thumb-text">View Lesson</span>
        </div>

        <div class="module-body">
          <span class="module-subject" :class="lesson.subject">{{ lesson.subject || lesson.course_name || lesson.course || lesson.subject_name || 'No subject set' }}</span>
          <h3 class="module-name">{{ lesson.title }}</h3>
          <div class="module-meta">
            <span class="meta-item">Date: {{ lesson.date || 'No date' }}</span>
            <span class="meta-item">Class: {{ lesson.grade || lesson.average_grade || 'Not set' }}</span>
          </div>

          <!-- Quiz indicator -->
          <div class="quiz-indicator">
            <span v-if="getQuizArray(lesson).length">
              📝 {{ getQuizArray(lesson).length }} question{{ getQuizArray(lesson).length !== 1 ? 's' : '' }}
            </span>
            <span v-else>📝 No quiz yet</span>
          </div>

          <div class="module-actions">
            <button class="text-action-btn" @click.stop="openCourse(lesson)">Open</button>
            <button class="text-action-btn" @click.stop="editLesson(lesson)">Edit</button>
            <button class="text-action-btn danger" @click.stop="deleteLesson(lesson.id)">Delete</button>
            <button v-if="getQuizArray(lesson).length" class="text-action-btn quiz" @click.stop="editQuiz(lesson)">
              Edit Quiz
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="lessons.length === 0" class="empty-state">
      <div class="empty-icon">📚</div>
      <h3>No lessons yet</h3>
      <p>Create your first lesson to get started</p>
      <button @click="openCreateLesson" class="btn-primary blue-btn">Create First Lesson</button>
    </div>
    </div>
  </div>
</template>

<script>
import TutorCreateLesson from "./TutorCreateLesson.vue"
import TutorQuizEditor from "./TutorQuiz.vue"
import TutorCreateLiveClass from "./TutorCreateLiveClass.vue"
import CourseViewer from "./CourseViewer.vue"
import VerificationRequiredModal from "../VerificationRequiredModal.vue"
import api from "../../../axios"
import * as tutorProfileService from "../../../services/tutorprofileservice.js"
import { getCourses } from "../../../services/courseservice.js"

export default {
  name: 'TutorLesson',
  components: {
    TutorCreateLiveClass,
    TutorCreateLesson,
    TutorQuizEditor,
    CourseViewer,
    VerificationRequiredModal,
  },
  data() {
    return {
      showVerificationModal: false,
      isLoadingProfile: false,
      lessons: [],
      subjects: [],
      showTutorCreateLesson: false,
      showTutorQuiz: false,
      showCourseViewer: false,
      showCreateLiveClassModal: false,
      editingLesson: null,
      selectedSubject: null,
      viewingLesson: null,
      quizTargetLesson: null,
      notification: {
        show: false,
        type: 'success', // 'success' | 'error' | 'info'
        message: '',
        timeout: null,
      },
      stats: {
        total_lessons_taught: 0,
        avg_attendance: 0,
        active_students: 0,
        content_mastery: 0,
        lessons_with_quiz: 0,
      },
      courseModules: [],
    }
  },
  async mounted() {
    // Ensure subjects are loaded first so lessons can resolve course names
    await this.loadSubjects()
    this.checkVerificationStatus()
    this.loadStats()
    await this.loadLessons()

    // Listen for verification status refresh when returning from settings
    window.addEventListener('refresh-verification', this.handleVerificationRefresh)
  },
  
  beforeUnmount() {
    window.removeEventListener('refresh-verification', this.handleVerificationRefresh)
  },
  methods: {
    getQuizArray(lesson) {
      if (!lesson || !lesson.quiz) return []
      if (Array.isArray(lesson.quiz)) return lesson.quiz
      if (lesson.quiz.questions && Array.isArray(lesson.quiz.questions)) return lesson.quiz.questions
      return []
    },
    async checkVerificationStatus() {
      this.isLoadingProfile = true
      try {
        const result = await tutorProfileService.getTutorProfile()
        console.log('[TutorLesson] FULL Profile result:', JSON.stringify(result, null, 2))
        
        if (result.success && result.data) {
          // The service wraps the backend response, so data structure is:
          // { user: { is_approved: 1/0, ... }, ... }
          const userData = result.data.user || result.data
          const isApproved = userData?.is_approved
          console.log('[TutorLesson] User data:', JSON.stringify(userData, null, 2))
          console.log('[TutorLesson] Raw is_approved value:', isApproved)
          console.log('[TutorLesson] Type of is_approved:', typeof isApproved)
          
          // Handle both numeric (1/0) and boolean (true/false) values
          const isApprovedBoolean = isApproved === 1 || isApproved === true || isApproved === '1'
          const isUnverified = !isApprovedBoolean
          this.showVerificationModal = isUnverified
          
          console.log('[TutorLesson] isApprovedBoolean:', isApprovedBoolean)
          console.log('[TutorLesson] isUnverified:', isUnverified)
          console.log('[TutorLesson] Final showVerificationModal:', this.showVerificationModal)
        } else {
          console.warn('[TutorLesson] No profile data received, hiding modal')
          this.showVerificationModal = false
        }
      } catch (error) {
        console.error('[TutorLesson] Error checking verification:', error)
        this.showVerificationModal = false
      } finally {
        this.isLoadingProfile = false
      }
    },
    
    handleVerificationRefresh() {
      console.log('[TutorLesson] Refreshing verification status from event')
      this.checkVerificationStatus()
    },
    goToSettings() {
      // Emit event to parent to switch to settings tab
      const event = new CustomEvent('switch-tab', { detail: 'settings' })
      window.dispatchEvent(event)
      this.showVerificationModal = false
    },
    async loadStats() {
      try {
        console.log('[TutorLesson] Loading stats from /tutor/stats...')
        const response = await api.get('tutor/lessons/stats')
        
        console.log('[TutorLesson] Stats response:', response?.data)
        
        if (response?.data?.stats) {
          // Map the API response directly to our stats object
          this.stats = {
            total_lessons_taught: response.data.stats.total_lessons_taught || 0,
            avg_attendance: response.data.stats.avg_attendance || 0,
            active_students: response.data.stats.active_students || 0,
            content_mastery: response.data.stats.content_mastery || 0,
            lessons_with_quiz: response.data.stats.lessons_with_quiz || 0,
          }
          
          console.log('[TutorLesson] ✓ Stats loaded:', this.stats)
        }
        
        // Also load course modules if available
        if (response?.data?.course_modules && Array.isArray(response.data.course_modules)) {
          this.courseModules = response.data.course_modules
          console.log('[TutorLesson] ✓ Course modules loaded:', this.courseModules.length)
        }
      } catch (error) {
        console.error('[TutorLesson] Error loading stats:', {
          status: error?.response?.status,
          data: error?.response?.data,
          message: error?.message
        })
      }
    },
    async loadLessons() {
      try {
        // If subjects not loaded yet, load them so we can resolve course names
        if (!Array.isArray(this.subjects) || this.subjects.length === 0) {
          await this.loadSubjects()
        }
        console.log('[TutorLesson] Loading lessons from /tutor/lessons...')
        const response = await api.get('/tutor/lessons')
        
        console.log('[TutorLesson] Full response:', response?.data)
        
        let loadedLessons = []
        if (response?.data?.data && Array.isArray(response.data.data)) {
          loadedLessons = response.data.data
        } else if (response?.data?.lessons && Array.isArray(response.data.lessons)) {
          loadedLessons = response.data.lessons
        } else if (Array.isArray(response?.data)) {
          loadedLessons = response.data
        }
        
        // Transform lessons to include required display fields
        this.lessons = loadedLessons.map(lesson => {
          const quiz = lesson.quiz || []
          const questions = Array.isArray(lesson.questions)
            ? lesson.questions
            : (lesson.quiz && Array.isArray(lesson.quiz.questions) ? lesson.quiz.questions : [])

          // Resolve course/subject name from alternate fields or from this.subjects (lookup by id)
          let resolvedName = lesson.course_name || lesson.course || lesson.subject_name || lesson.subject || null
          if (!resolvedName && Array.isArray(this.subjects) && this.subjects.length) {
            const lookupId = lesson.course_id || lesson.subject_id || lesson.courseId || lesson.subjectId || null
            if (lookupId != null) {
              const found = this.subjects.find(s => String(s.id) === String(lookupId) || String(s.course_id) === String(lookupId) || String(s.subject_id) === String(lookupId))
              if (found) resolvedName = found.title || found.name || found.course_name || found.subject_name || null
            }
          }

          // Ensure lesson exposes a sensible `subject` and `course_name` for the template
          if (resolvedName) {
            lesson.course_name = lesson.course_name || resolvedName
            lesson.subject = lesson.subject || resolvedName
          }

          return {
            ...lesson,
            date: (lesson.date || lesson.created_at) ? new Date(lesson.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Today',
            students: lesson.students || lesson.student_count || 0,
            quiz: questions.length ? questions : quiz,
            grade: lesson.grade || lesson.average_grade || 'N/A',
            average_grade: lesson.grade || lesson.average_grade || 'N/A'
          }
        })
        
        console.log('[TutorLesson] ✓ Lessons loaded from DB:', this.lessons.length)
        
        // FOR LESSONS WITH has_quiz=true BUT NO quiz DATA: Fetch quiz separately
        const lessonsNeedingQuizData = this.lessons.filter(l => l.has_quiz && (!l.quiz || l.quiz.length === 0))
        if (lessonsNeedingQuizData.length > 0) {
          console.log('[TutorLesson] Found', lessonsNeedingQuizData.length, 'lessons with has_quiz=true but no quiz data. Fetching quiz data separately...')
          
          // Import quiz service
          const { loadQuizByLesson } = await import('../../../services/quizservice.js')
          
          // Fetch quiz for each lesson that needs it
          for (const lesson of lessonsNeedingQuizData) {
            try {
              const quizResult = await loadQuizByLesson(lesson.id)
              if (quizResult.success && quizResult.data) {
                // Update lesson with quiz data
                const lessonIndex = this.lessons.findIndex(l => l.id === lesson.id)
                if (lessonIndex !== -1) {
                  this.lessons[lessonIndex].quiz = quizResult.data.questions || []
                  console.log('[TutorLesson] ✓ Loaded quiz data for lesson', lesson.id)
                }
              }
            } catch (error) {
              console.warn('[TutorLesson] Failed to load quiz for lesson', lesson.id, ':', error?.message)
            }
          }
        }
      } catch (error) {
        console.error('[TutorLesson] Error loading from /tutor/lessons:', {
          status: error?.response?.status,
          data: error?.response?.data,
          message: error?.message
        })
        this.lessons = []
      }
    },
    async loadSubjects() {
      try {
        console.log('[TutorLesson] Loading courses...')
        const result = await getCourses()
        
        if (result.success) {
          this.subjects = result.data
          console.log('[TutorLesson] ✓ Courses loaded:', this.subjects.length, 'from', result.endpoint,800)
        } else {
          console.error('[TutorLesson] Error loading courses:', result.error)
          this.subjects = []
        }
      } catch (error) {
        console.error('[TutorLesson] Fatal error loading subjects:', error)
        this.subjects = []
      }
    },
    openCreateLesson() {
      this.$router.push({ name: 'CreateLesson' })
    },
    editLesson(lesson) {
      this.$router.push({ name: 'CreateLesson', query: { lessonId: lesson.id } })
    },
    async addLesson(lesson) {
      // Refresh lessons from backend instead of manually adding
      // This prevents duplicates and ensures consistency
      console.log('[TutorLesson] Lesson created, refreshing lessons list from backend')
      await this.loadLessons()
    },
    async updateLesson(lesson) {
      // Refresh lessons from backend instead of manually updating
      // This ensures the updated data is properly reflected
      console.log('[TutorLesson] Lesson updated, refreshing lessons list from backend')
      await this.loadLessons()
    },
    async deleteLesson(lessonId) {
      if (confirm('Delete this lesson? This action cannot be undone.')) {
        try {
          await api.delete(`/tutor/lessons/${lessonId}`)
          this.lessons = this.lessons.filter(l => l.id !== lessonId)
          console.log(`[TutorLesson] ✓ Lesson ${lessonId} deleted successfully`)
        } catch (error) {
          console.error('[TutorLesson] Error deleting lesson:', error)
          alert(`Error deleting lesson: ${error?.response?.data?.message || error?.message}`)
        }
      }
    },
    openCourse(lesson) {
      this.viewingLesson = lesson
      this.showCourseViewer = true
    },
    onCourseCompleted(lesson) {
      console.log('Course completed:', lesson.title)
    },
    editQuiz(lesson) {
      this.quizTargetLesson = lesson
      this.showTutorQuiz = true
    },
    async saveQuiz(quizData) {
      // Quiz is already saved to DB by TutorQuizEditor
      // Now refresh lessons to get the updated quiz data
      console.log('[TutorLesson] Quiz saved, refreshing lessons list from backend')
      await this.loadLessons()
    },
    onLiveClassCreated(classData) {
      console.log('[TutorLesson] Live class created:', classData)
      this.showCreateLiveClassModal = false
      
      // Show success notification
      this.showNotification(
        `✓ Live class "${classData.title}" created successfully!`,
        'success'
      )
    },
    showNotification(message, type = 'success', duration = 4000) {
      // Clear existing timeout if any
      if (this.notification.timeout) {
        clearTimeout(this.notification.timeout)
      }
      
      // Show notification
      this.notification = {
        show: true,
        type,
        message,
        timeout: null,
      }
      
      // Auto-hide after duration
      this.notification.timeout = setTimeout(() => {
        this.notification.show = false
      }, duration)
    },
    getSampleLessons() {
      return [
        {
          id: 1,
          title: 'Introduction to Calculus',
          subject: 'Mathematics',
          status: 'PUBLISHED',
          date: 'Today',
          students: 24,
          quiz: [
            { id: 1, text: 'What is a derivative?', type: 'short-answer' },
            { id: 2, text: 'Define limits', type: 'short-answer' },
          ],
        },
        {
          id: 2,
          title: 'Quantum Mechanics 101',
          subject: 'Physics',
          status: 'DRAFT',
          date: 'Oct 28',
          students: 18,
          quiz: [],
        },
      ]
    },
  },
}
</script>

<style scoped>
.lesson-page {
  padding: 32px 24px;
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 32px;
}

.page-header > div:first-child {
  flex: 1;
}

.page-title {
  font-size: 32px;
  font-weight: 700;
  color: #1a1d23;
  margin: 0 0 8px 0;
}

.page-subtitle {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

.page-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.btn-filter, .primary-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
  color: #374151;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-filter:hover {
  border-color: #d1d5db;
  background: #f9fafb;
}

.primary-btn {
  background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
  color: #fff;
  border: none;
  font-weight: 600;
}

.primary-btn:hover {
  opacity: 0.9;
}

.blue-btn {
  background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
  color: #fff;
}

.btn-filter svg, .primary-btn svg {
  width: 16px;
  height: 16px;
}

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
  margin-bottom: 40px;
}

.stat-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.stat-label {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: #9ca3af;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 12px;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #1a1d23;
}

.stat-badge {
  font-size: 12px;
  font-weight: 600;
  margin-left: 8px;
}

.stat-badge.green {
  color: #16a34a;
}

.stat-sub {
  font-size: 12px;
  color: #6b7280;
  font-weight: 500;
}

.progress-bar {
  width: 100%;
  height: 4px;
  background: #e5e7eb;
  border-radius: 2px;
  margin-top: 8px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  border-radius: 2px;
  transition: width 0.3s;
}

/* Section Header */
.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
  gap: 16px;
}

.section-title {
  font-size: 20px;
  font-weight: 700;
  color: #1a1d23;
  margin: 0;
}

.view-toggle {
  display: flex;
  gap: 4px;
  background: #f3f4f6;
  padding: 4px;
  border-radius: 6px;
}

.toggle-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  color: #6b7280;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s;
}

.toggle-btn.active {
  background: #fff;
  color: #667eea;
}

.toggle-btn:hover {
  color: #374151;
}

.toggle-btn svg {
  width: 18px;
  height: 18px;
}

/* Modules Grid */
.modules-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.module-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.module-card:hover {
  border-color: #d1d5db;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.module-thumb {
  width: 100%;
  height: 120px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.module-thumb.blue {
  background: linear-gradient(135deg, #3b82f6 0%, #1e40af 100%);
}

.module-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 4px 12px;
  background: rgba(255, 255, 255, 0.9);
  color: #1a1d23;
  font-size: 11px;
  font-weight: 700;
  border-radius: 4px;
  text-transform: uppercase;
}

.module-badge.draft {
  background: #fef3c7;
  color: #92400e;
}

.module-badge.published {
  background: #dcfce7;
  color: #15803d;
}

.thumb-play-icon {
  width: 48px;
  height: 48px;
  color: #fff;
  opacity: 0.8;
  transition: all 0.2s;
}

.module-card:hover .thumb-play-icon {
  opacity: 1;
  transform: scale(1.1);
}

.module-body {
  padding: 16px;
}

.module-subject {
  display: inline-block;
  padding: 4px 8px;
  background: #f3f4f6;
  color: #374151;
  font-size: 10px;
  font-weight: 700;
  border-radius: 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}

.module-subject.mathematics {
  background: #dbeafe;
  color: #1e40af;
}

.module-subject.physics {
  background: #fce7f3;
  color: #831843;
}

.module-subject.history {
  background: #fed7aa;
  color: #92400e;
}

.module-name {
  font-size: 16px;
  font-weight: 700;
  color: #1a1d23;
  margin: 0 0 8px 0;
  line-height: 1.4;
}

.module-meta {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 8px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.quiz-indicator {
  font-size: 12px;
  color: #667eea;
  font-weight: 600;
  margin-bottom: 12px;
}

.module-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.btn-icon, .btn-sm {
  padding: 6px 8px;
  border: none;
  border-radius: 4px;
  background: #f3f4f6;
  color: #374151;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
  font-weight: 500;
}

.btn-icon {
  width: 32px;
  padding: 6px;
}

.btn-icon:hover {
  background: #e5e7eb;
}

.btn-sm {
  padding: 6px 12px;
  font-size: 12px;
  background: #e5e7eb;
  color: #374151;
}

.btn-sm:hover {
  background: #d1d5db;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 60px 24px;
  color: #6b7280;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.empty-state h3 {
  font-size: 20px;
  font-weight: 700;
  color: #1a1d23;
  margin: 0 0 8px 0;
}

.empty-state p {
  font-size: 14px;
  margin: 0 0 24px 0;
}

.btn-primary {
  padding: 12px 24px;
  background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s;
}

.btn-primary:hover {
  opacity: 0.9;
}

/* Notification Toast */
.notification-toast {
  position: fixed;
  top: 24px;
  right: 24px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 20px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  font-size: 14px;
  font-weight: 500;
  z-index: 2000;
  max-width: 400px;
  animation: slideIn 0.3s ease-out;
}

.notification-success {
  background: #dcfce7;
  color: #15803d;
  border: 1px solid #86efac;
}

.notification-error {
  background: #fecaca;
  color: #991b1b;
  border: 1px solid #fca5a5;
}

.notification-info {
  background: #dbeafe;
  color: #1e40af;
  border: 1px solid #93c5fd;
}

.notification-icon {
  font-size: 18px;
  font-weight: 700;
  flex-shrink: 0;
}

.notification-message {
  flex: 1;
  line-height: 1.4;
}

.notification-close {
  background: none;
  border: none;
  color: inherit;
  font-size: 20px;
  cursor: pointer;
  padding: 0;
  opacity: 0.7;
  transition: opacity 0.2s;
  flex-shrink: 0;
}

.notification-close:hover {
  opacity: 1;
}

/* Toast Transition */
.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: all 0.3s ease;
}

.toast-fade-enter-from {
  opacity: 0;
  transform: translateX(30px);
}

.toast-fade-leave-to {
  opacity: 0;
  transform: translateX(30px);
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(30px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* Responsive */
@media (max-width: 768px) {
  .notification-toast {
    top: 12px;
    right: 12px;
    left: 12px;
    max-width: none;
  }
}

/* Responsive */
@media (max-width: 768px) {
  .lesson-page {
    padding: 16px 12px;
  }

  .page-header {
    flex-direction: column;
  }

  .page-title {
    font-size: 24px;
  }

  .modules-grid {
    grid-template-columns: 1fr;
  }
}

/* Strong overrides for module actions and thumb label to avoid external conflicts */
.lesson-page .module-thumb .thumb-text {
  font-size: 14px !important;
  font-weight: 700 !important;
  color: #ffffff !important;
  padding: 8px 12px !important;
  border-radius: 999px !important;
  background: rgba(0,0,0,0.12) !important;
  box-shadow: 0 6px 12px rgba(15,23,42,0.06) !important;
}

.lesson-page .module-meta {
  font-size: 14px !important;
  color: #6b7280 !important;
  gap: 12px !important;
}

.lesson-page .module-meta .meta-item {
  font-size: 14px !important;
  color: #6b7280 !important;
  line-height: 1.4 !important;
}

.lesson-page .module-subject {
  display: inline-flex !important;
  align-items: center !important;
  padding: 6px 10px !important;
  border-radius: 999px !important;
  background: #eef4ff !important;
  color: #1a4fff !important;
  font-size: 11px !important;
  font-weight: 700 !important;
  margin-bottom: 12px !important;
}

.lesson-page .module-actions .text-action-btn {
  padding: 9px 14px !important;
  border: 1px solid transparent !important;
  border-radius: 10px !important;
  background: #f8faff !important;
  color: #1a6bff !important;
  font-size: 13px !important;
  font-weight: 700 !important;
  cursor: pointer !important;
  transition: background 0.18s, border-color 0.18s, transform 0.18s !important;
}

.lesson-page .module-actions .text-action-btn:hover {
  background: #eaf2ff !important;
  border-color: #c7d9ff !important;
  transform: translateY(-1px) !important;
}

.lesson-page .module-actions .text-action-btn.danger {
  color: #dc2626 !important;
  border-color: #fbdbdc !important;
}

.lesson-page .module-actions .text-action-btn.quiz:hover {
  background: #ecfdf5 !important;
  border-color: #0f766e !important;
}
</style>
