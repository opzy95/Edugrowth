<template>
  <!-- Rendered within TutorLayout (has persistent sidebar and topbar) -->
  <div class="tutor-dashboard">
    <!-- Dashboard Title -->
    <section class="hero">
      <div>
        <h1>Tutor Dashboard</h1>
        <p>Welcome back, <strong style="font-size: 18px; color: #111827;">{{ tutorName }}</strong>. Here's what's happening today.</p>
      </div>

      <div class="actions">
        <button @click="showTutorCreateLesson = true" class="primary-btn">Create Lesson</button>
        <TutorCreateLesson
          v-if="showTutorCreateLesson"
          @close="showTutorCreateLesson = false"
          :subjects="subjects"
          @lesson-created="onLessonCreated"
        />
      </div>
    </section>

    <!-- Stats -->
    <section class="stats">
      <div class="card">
        <h3>Total Students</h3>
        <p v-if="!isLoading">{{ totalStudents }}</p>
        <p v-else>...</p>
      </div>

      <div class="card">
        <h3>Total Lessons</h3>
        <p v-if="!isLoading">{{ totalLessons }}</p>
        <p v-else>...</p>
      </div>

      <div class="card">
        <h3>Awaiting Response</h3>
        <p v-if="!isLoading">{{ awaitingResponse }}</p>
        <p v-else>...</p>
      </div>
    </section>

    <!-- Content Area -->
    <section class="content-grid">
      <!-- Lessons -->
      <div class="lessons">
        <div class="section-header">
          <h2>Upcoming Lessons</h2>
          <router-link to="/tutor/lessons" class="view-link">View All</router-link>
        </div>

        <div v-if="isLoading" class="loading-state">
          <p>Loading lessons...</p>
        </div>

        <div v-else-if="filteredUpcomingLessons.length === 0" class="empty-state">
          <p v-if="searchQuery">No lessons match your search.</p>
          <p v-else>No upcoming lessons scheduled.</p>
          <button v-if="!searchQuery" @click="showTutorCreateLesson = true" class="secondary-btn">Create One</button>
        </div>

        <div
          v-for="lesson in filteredUpcomingLessons"
          :key="lesson.id"
          class="lesson-card"
        >
          <div class="lesson-date">{{ lesson.date }}</div>
          <div class="lesson-details">
            <h4>{{ lesson.title }}</h4>
            <p>{{ lesson.description }}</p>
          </div>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="activity">
        <div class="section-header">
          <h2>Recent Activity</h2>
        </div>

        <div v-if="isLoading" class="loading-state">
          <p>Loading activity...</p>
        </div>

        <div v-else-if="recentActivity.length === 0" class="empty-state">
          <p>No recent activity yet.</p>
        </div>

        <div v-for="activity in recentActivity" :key="activity.id" class="activity-item">
          <span class="activity-icon">{{ activity.icon }}</span>
          <div class="activity-text">
            <p>{{ activity.text }}</p>
            <span class="activity-time">{{ activity.time }}</span>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import TutorCreateLesson from './tutor/TutorCreateLesson.vue'
import { getCourses } from '../../services/courseservice.js'
import { getLessonsByCourse } from '../../services/lessonservice.js'
import api from '../../axios.js'
import { formatLessonDate, formatRelativeTime, getFormattedDate } from '../../utils/dateHelpers.js'

export default {
  name: 'Tutor',
  components: {
    TutorCreateLesson,
  },
  inject: ['tutorSearchQuery'],
  data() {
    return {
      showTutorCreateLesson: false,
      subjects: [],
      totalStudents: 0,
      totalLessons: 0,
      awaitingResponse: 0,
      upcomingLessons: [],
      recentActivity: [],
      isLoading: false,
      tutorName: 'Tutor',
    }
  },
  
  async mounted() {
    await this.loadTutorInfo()
    await this.loadDashboardData()
  },

  computed: {
    searchQuery() {
      return (this.tutorSearchQuery && this.tutorSearchQuery()) || ''
    },
    filteredUpcomingLessons() {
      const query = this.searchQuery.trim().toLowerCase()
      if (!query) {
        return this.upcomingLessons
      }

      return this.upcomingLessons.filter((lesson) => {
        const haystack = [lesson.title, lesson.description, lesson.course_name]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()

        return haystack.includes(query)
      })
    },
  },
  
  methods: {
    async loadTutorInfo() {
      try {
        console.log('[TutorDashboard] Loading tutor info...')
        
        // Try to get logged-in user info from auth endpoint
        const response = await api.get('/user')
        
        if (response?.data?.name) {
          this.tutorName = response.data.name
          console.log('[TutorDashboard] ✓ Tutor name loaded:', this.tutorName)
        } else if (response?.data?.data?.name) {
          this.tutorName = response.data.data.name
          console.log('[TutorDashboard] ✓ Tutor name loaded:', this.tutorName)
        }
      } catch (error) {
        console.warn('[TutorDashboard] Could not load tutor info:', error?.message)
        // Keep default tutor name if fetch fails
      }
    },

    async loadDashboardData() {
      this.isLoading = true
      try {
        console.log('[TutorDashboard] Loading dashboard data...')

        const coursesResult = await getCourses()
        const courses = Array.isArray(coursesResult?.data) ? coursesResult.data : []

        if (!coursesResult?.success || courses.length === 0) {
          console.log('[TutorDashboard] No courses found, showing empty dashboard state')
          this.totalStudents = 0
          this.totalLessons = 0
          this.upcomingLessons = []
          this.recentActivity = []
          this.awaitingResponse = 0
          return
        }

        console.log(`[TutorDashboard] ✓ Found ${courses.length} courses`)

        let totalLessons = 0
        let allLessons = []
        let totalStudents = 0

        for (const course of courses) {
          try {
            console.log(`[TutorDashboard] Loading lessons for course: ${course.id}`)
            const lessonsResult = await getLessonsByCourse(course.id)

            if (lessonsResult?.success && Array.isArray(lessonsResult.data) && lessonsResult.data.length > 0) {
              const courseLessons = lessonsResult.data.map((lesson) => ({
                id: lesson.id,
                title: lesson.title,
                description: lesson.description || '',
                date: formatLessonDate(lesson.created_at || lesson.date || lesson.scheduled_at),
                course_id: course.id,
                course_name: course.title || course.name,
              }))
              allLessons = allLessons.concat(courseLessons)
              totalLessons += lessonsResult.data.length
              console.log(`[TutorDashboard] ✓ Course "${course.title || course.name || course.id}": ${lessonsResult.data.length} lessons`)
            }

            totalStudents += (course.students_count || course.enrollment_count || 0)
          } catch (error) {
            console.warn(`[TutorDashboard] Error loading course ${course.id}:`, error?.message)
          }
        }

        this.totalStudents = totalStudents
        this.totalLessons = totalLessons
        this.upcomingLessons = allLessons.slice(0, 5)
        this.recentActivity = []
        this.awaitingResponse = 0

        console.log('[TutorDashboard] ✓ Dashboard loaded:', {
          students: this.totalStudents,
          lessons: this.totalLessons,
          upcoming: this.upcomingLessons.length,
        })
      } catch (error) {
        console.error('[TutorDashboard] Error loading dashboard:', error)
        this.totalStudents = 0
        this.totalLessons = 0
        this.upcomingLessons = []
        this.recentActivity = []
        this.awaitingResponse = 0
      } finally {
        this.isLoading = false
      }
    },

    onLessonCreated(lesson) {
      console.log('[TutorDashboard] Lesson created:', lesson)
      this.showTutorCreateLesson = false
      // Reload dashboard data
      this.loadDashboardData()
    },

    // Helper methods for date formatting
    formatLessonDate,
    formatRelativeTime,
    getFormattedDate,
  },
}
</script>

<style scoped>
.tutor-dashboard {
  background: #f9fafb;
  min-height: 100%;
}

.hero {
  padding: 32px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  border-bottom: 1px solid #e5e7eb;
}

.hero h1 {
  font-size: 28px;
  font-weight: 700;
  color: #111827;
  margin: 0;
}

.hero p {
  font-size: 14px;
  color: #6b7280;
  margin: 4px 0 0 0;
}

.actions {
  display: flex;
  gap: 12px;
}

.primary-btn {
  padding: 10px 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.primary-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.secondary-btn {
  padding: 8px 16px;
  background: #667eea;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.secondary-btn:hover {
  background: #5568d3;
}

/* Stats */
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  padding: 24px;
  background: #f9fafb;
}

.card {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  transition: all 0.2s;
}

.card:hover {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.07);
  border-color: #d1d5db;
}

.card h3 {
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  margin: 0 0 8px 0;
}

.card p {
  font-size: 28px;
  font-weight: 700;
  color: #111827;
  margin: 0;
}

/* Content Grid */
.content-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
  padding: 24px;
  overflow-y: auto;
  flex: 1;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-header h2 {
  font-size: 18px;
  font-weight: 700;
  color: #111827;
  margin: 0;
}

.view-link {
  font-size: 13px;
  color: #667eea;
  text-decoration: none;
  font-weight: 600;
}

.view-link:hover {
  text-decoration: underline;
}

/* Lessons */
.lessons {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.lesson-card {
  display: flex;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #f3f4f6;
}

.lesson-card:last-child {
  border-bottom: none;
}

.lesson-date {
  font-size: 12px;
  font-weight: 600;
  color: #667eea;
  min-width: 80px;
}

.lesson-details h4 {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 4px 0;
}

.lesson-details p {
  font-size: 13px;
  color: #6b7280;
  margin: 0;
}

/* Activity */
.activity {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  height: fit-content;
}

.activity-item {
  display: flex;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #f3f4f6;
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-icon {
  font-size: 18px;
  min-width: 24px;
}

.activity-text p {
  font-size: 13px;
  font-weight: 500;
  color: #111827;
  margin: 0 0 2px 0;
}

.activity-time {
  font-size: 11px;
  color: #9ca3af;
}

/* Loading & Empty States */
.loading-state {
  padding: 20px;
  text-align: center;
  color: #6b7280;
  font-size: 14px;
}

.empty-state {
  padding: 20px;
  text-align: center;
  color: #6b7280;
}

.empty-state p {
  margin: 0 0 12px 0;
  font-size: 14px;
}

/* Responsive */
@media (max-width: 768px) {
  .hero {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .content-grid {
    grid-template-columns: 1fr;
  }

  .activity {
    height: auto;
  }
}
</style>
