<template>
  <div class="student-dashboard">
    <!-- Reusable Sidebar Component -->
    <StudentSidebar 
      :isOpen="sidebarOpen" 
      @toggle-menu="sidebarOpen = !sidebarOpen"
      @close-menu="sidebarOpen = false"
    />

    <main class="student-main">
      <StudentTopbar />

      <section class="student-welcome">
        <div>
          <h2>Welcome back, {{ studentName }}!</h2>
          <p>
            "Education is the most powerful weapon which you can use to change
            the world."
          </p>

          <div class="student-badges">
            <span>✓ {{ subjects.length }} courses enrolled</span>
            <span>↗ {{ averageQuizScore }}% average quiz score</span>
          </div>
        </div>
        <div class="student-cap" aria-hidden="true">▱</div>
      </section>

      <section class="student-dashboard-grid">
        <div class="student-subjects-block">
          <div class="student-section-title">
            <h2>Enrolled Subjects</h2>
            <router-link to="/student/subjects">View All</router-link>
          </div>

          <div class="student-subject-list">
            <article
              v-for="subject in displaySubjects"
              :key="subject.name"
              class="student-subject-card"
            >
              <div class="student-subject-icon" :class="subject.color">
                {{ subject.icon }}
              </div>
              <h3>{{ subject.name }}</h3>
              <p>{{ subject.description }}</p>
              <div class="student-progress-row">
                <strong>Progress</strong>
                <span>{{ subject.progress }}%</span>
              </div>
              <div class="student-progress-track">
                <span :style="{ width: `${subject.progress}%` }"></span>
              </div>
              <router-link class="student-subject-action" to="/student/subjects">
                Continue
              </router-link>
            </article>
          </div>
        </div>

        <aside class="student-quiz-card">
          <h2>Recent Quiz Scores</h2>
          <table>
            <thead>
              <tr>
                <th>Subject</th>
                <th>Score</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="score in displayScores" :key="score.subject">
                <td>{{ score.subject }}</td>
                <td>
                  <span :class="['student-score-pill', score.tone]">
                    {{ score.score }}
                  </span>
                </td>
                <td>{{ score.date }}</td>
              </tr>
            </tbody>
          </table>
          <button class="student-view-report-btn" @click="showScoreReport = true">
            View Full Report →
          </button>
        </aside>

        <section class="student-lessons">
          <div class="student-section-title">
            <h2>Recent Lessons</h2>
            <router-link to="/student/subjects">View All</router-link>
          </div>
          <article
            v-for="lesson in displayLessons"
            :key="lesson.title"
            class="student-lesson-card"
            style="cursor:pointer"
            @click="viewLessonModal = lesson"
          >
            <span class="student-play-icon">{{ lesson.icon }}</span>
            <div>
              <h3>{{ lesson.title }}</h3>
              <p>{{ lesson.meta }}</p>
            </div>
            <strong :class="['student-status', lesson.statusClass]">
              {{ lesson.status }}
            </strong>
          </article>
        </section>

        <section class="student-discussions">
          <div class="student-section-title">
            <h2>Active Discussions</h2>
            <router-link to="/student/discussions">View All</router-link>
          </div>
          <article
            v-for="discussion in displayDiscussions"
            :key="discussion.author"
            class="student-discussion-card"
            style="cursor:pointer"
            @click="$router.push('/student/discussions')"
          >
            <img :src="discussion.avatar" :alt="`${discussion.author} avatar`" />
            <div>
              <div class="student-discussion-meta">
                <strong>{{ discussion.author }}</strong>
                <span>• {{ discussion.subject }}</span>
                <time>{{ discussion.time }}</time>
              </div>
              <p>{{ discussion.text }}</p>
              <span class="student-reply-link" @click.stop="$router.push('/student/discussions')">↩ Reply</span>
              <span>{{ discussion.replies }} replies</span>
            </div>
          </article>
        </section>
      </section>
    </main>
  </div>

  <!-- ── Quiz Score Report Modal ── -->
  <div v-if="showScoreReport" class="score-overlay" @click.self="showScoreReport = false">
    <div class="score-modal">

      <div class="score-modal-header">
        <div>
          <h2 class="score-modal-title">Quiz Score Report</h2>
          <p class="score-modal-sub">Full performance history across all subjects</p>
        </div>
        <button class="score-modal-close" @click="showScoreReport = false">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      <!-- Summary stats -->
      <div class="score-summary-row">
        <div class="score-summary-card">
          <span class="score-summary-val">{{ averageScore }}%</span>
          <span class="score-summary-lbl">Average Score</span>
        </div>
        <div class="score-summary-card">
          <span class="score-summary-val">{{ allScores.filter(s => s.passed).length }}</span>
          <span class="score-summary-lbl">Passed</span>
        </div>
        <div class="score-summary-card">
          <span class="score-summary-val">{{ allScores.filter(s => !s.passed).length }}</span>
          <span class="score-summary-lbl">Needs Improvement</span>
        </div>
        <div class="score-summary-card">
          <span class="score-summary-val">{{ allScores.length }}</span>
          <span class="score-summary-lbl">Total Quizzes</span>
        </div>
      </div>

      <!-- Full table -->
      <div class="score-table-wrap">
        <table class="score-table">
          <thead>
            <tr>
              <th>Subject</th>
              <th>Quiz Title</th>
              <th>Score</th>
              <th>Percentage</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(s, i) in allScores" :key="i" :class="{ 'score-row-fail': !s.passed }">
              <td class="score-td-subject">
                <span class="score-subject-dot" :class="s.dotClass"></span>
                {{ s.subject }}
              </td>
              <td>{{ s.quizTitle }}</td>
              <td><strong>{{ s.score }}</strong></td>
              <td>
                <div class="score-bar-wrap">
                  <div class="score-bar-track">
                    <div
                      class="score-bar-fill"
                      :class="s.tone"
                      :style="{ width: s.pct + '%' }"
                    ></div>
                  </div>
                  <span class="score-pct-label">{{ s.pct }}%</span>
                </div>
              </td>
              <td>
                <span :class="['score-status-badge', s.passed ? 'passed' : 'failed']">
                  {{ s.passed ? '✓ Passed' : '✗ Failed' }}
                </span>
              </td>
              <td class="score-td-date">{{ s.date }}</td>
            </tr>
          </tbody>
        </table>
      </div>

    </div>
  </div>

  <!-- Lesson Viewer Modal -->
  <CourseViewer
    v-if="viewLessonModal"
    :lesson="viewLessonModal"
    @close="viewLessonModal = null"
  />
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import StudentSidebar from './student/StudentSidebar.vue'
import StudentTopbar from './student/StudentTopbar.vue'
import CourseViewer from './tutor/CourseViewer.vue'
import { getStudentDashboard } from '../../services/studentdashboardservice.js'
import './Student.css'

const router      = useRouter()
const sidebarOpen = ref(false)
const showScoreReport = ref(false)
const viewLessonModal = ref(null)
const loading = ref(true)
const error = ref(null)
const useFallback = ref(false)

// Data from database
const subjects = ref([])
const scores = ref([])
const allScores = ref([])
const lessons = ref([])
const discussions = ref([])
const studentName = ref('Student')
const lessonsCompletedThisWeek = ref(0)
const averageQuizScore = ref(0)

// Load dashboard data from API
const loadDashboardData = async () => {
  try {
    loading.value = true
    error.value = null
    useFallback.value = false
    
    console.log('[StudentDashboard] Attempting to load dashboard data...')
    
    const result = await getStudentDashboard()
    
    console.log('[StudentDashboard] API Result:', result)
    console.log('[StudentDashboard] Result Data:', result.data)
    
    if (result.success && result.data && Object.keys(result.data).length > 0) {
      const data = result.data
      
      console.log('[StudentDashboard] Mapping enrolled_courses:', data.enrolled_courses?.length)
      console.log('[StudentDashboard] Mapping recent_quiz_scores:', data.recent_quiz_scores?.length)
      console.log('[StudentDashboard] Mapping recent_lessons:', data.recent_lessons?.length)
      console.log('[StudentDashboard] Mapping active_discussions:', data.active_discussions?.length)
      
      // Map enrolled courses to subjects format
      subjects.value = (data.enrolled_courses || []).map(course => ({
        id: course.id,
        name: course.title,
        description: `${course.type} • Tutor: ${course.tutor}`,
        progress: course.progress,
        icon: getCourseIcon(course.title),
        color: getCourseColor(course.id),
        tutor: course.tutor,
        price: course.price,
        enrolledAt: course.enrolled_at,
      }))
      
      console.log('[StudentDashboard] Mapped subjects:', subjects.value)
      
      // Get student name from localStorage
      const storedUser = localStorage.getItem('user')
      if (storedUser) {
        try {
          const user = JSON.parse(storedUser)
          studentName.value = user.name || 'Student'
        } catch (e) {
          studentName.value = 'Student'
        }
      }
      
      // Map stats from summary
      if (data.summary) {
        lessonsCompletedThisWeek.value = data.enrolled_courses?.length || 0
        averageQuizScore.value = data.recent_quiz_scores?.length > 0 
          ? Math.round(
              data.recent_quiz_scores.reduce((sum, q) => {
                const score = parseInt(q.score.split('/')[0]) || 0
                return sum + score
              }, 0) / data.recent_quiz_scores.length
            )
          : 0
      }
      
      // Set recent quiz scores
      scores.value = (data.recent_quiz_scores || []).map(quiz => ({
        subject: quiz.subject,
        score: quiz.score,
        date: quiz.date,
        tone: parseInt(quiz.score.split('/')[0]) >= 85 ? 'excellent' : 'average',
        title: quiz.quiz_title,
      }))
      
      console.log('[StudentDashboard] Mapped scores:', scores.value)
      
      // Build full quiz history for report modal
      allScores.value = (data.recent_quiz_scores || []).map(quiz => {
        const scoreNum = parseInt(quiz.score.split('/')[0]) || 0
        return {
          subject: quiz.subject,
          quizTitle: quiz.quiz_title || `${quiz.subject} Quiz`,
          score: quiz.score,
          pct: scoreNum,
          passed: scoreNum >= 70,
          tone: scoreNum >= 85 ? 'excellent' : 'average',
          dotClass: `dot-${quiz.subject.toLowerCase().replace(/\s+/g, '-')}`,
          date: quiz.date,
        }
      })
      
      // Map recent lessons
      lessons.value = (data.recent_lessons || []).map(lesson => ({
        id: lesson.id,
        title: lesson.title,
        meta: `${lesson.course} • ${lesson.date}`,
        status: lesson.status,
        statusClass: lesson.status === 'COMPLETED' ? 'complete' : 'progress',
        icon: lesson.status === 'COMPLETED' ? '✓' : '▷',
        type: lesson.type,
      }))
      
      console.log('[StudentDashboard] Mapped lessons:', lessons.value)
      
      // Map active discussions
      discussions.value = (data.active_discussions || []).map((discussion, index) => ({
        thread_id: discussion.thread_id,
        author: discussion.asked_by,
        subject: discussion.subject,
        time: discussion.time,
        replies: discussion.replies_count,
        avatar: `https://i.pravatar.cc/80?img=${(index % 70) + 1}`,
        text: discussion.preview || discussion.question,
        question: discussion.question,
      }))
      
      console.log('[StudentDashboard] Mapped discussions:', discussions.value)
      console.log('[StudentDashboard] ✅ All data loaded successfully!')
    } else {
      error.value = result.message || 'Failed to load dashboard data'
      useFallback.value = true
      subjects.value = []
      scores.value = []
      lessons.value = []
      discussions.value = []
      allScores.value = []
      console.error('[Dashboard] ❌ Error:', result)
      console.log('[Dashboard] Showing fallback data')
    }
  } catch (err) {
    error.value = err.message || 'An error occurred while loading dashboard'
    useFallback.value = true
    subjects.value = []
    scores.value = []
    lessons.value = []
    discussions.value = []
    allScores.value = []
    console.error('[Dashboard] ❌ Unexpected error:', err)
  } finally {
    loading.value = false
  }
}

// Helper function to get course icon based on title
const getCourseIcon = (title) => {
  const icons = {
    'mathematics': 'Σ',
    'calculus': 'Σ',
    'science': '♜',
    'physics': 'F',
    'chemistry': '⚗',
    'biology': '🧬',
    'english': '▤',
    'history': '🏛',
    'literature': '📖',
  }
  
  const lowerTitle = title.toLowerCase()
  for (const [key, icon] of Object.entries(icons)) {
    if (lowerTitle.includes(key)) {
      return icon
    }
  }
  return '📚'
}

// Helper function to get course color based on ID
const getCourseColor = (courseId) => {
  const colors = ['student-blue', 'student-green', 'student-gold']
  return colors[(courseId - 1) % colors.length] || 'student-blue'
}

// Load data on component mount
onMounted(() => {
  loadDashboardData()
})

// Fallback data in case API fails
const fallbackSubjects = [
  { name: 'Mathematics', description: 'Advanced Calculus & Linear Algebra',    progress: 72, icon: 'Σ', color: 'student-blue'  },
  { name: 'Science',     description: 'Organic Chemistry & Molecular Bio',     progress: 45, icon: '♜', color: 'student-green' },
  { name: 'English',     description: 'Contemporary Literature & Poetry',      progress: 90, icon: '▤', color: 'student-gold'  },
]

const fallbackScores = [
  { subject: 'Mathematics', score: '92/100', date: 'Oct 24', tone: 'excellent' },
  { subject: 'Science',     score: '88/100', date: 'Oct 22', tone: 'excellent' },
  { subject: 'History',     score: '75/100', date: 'Oct 20', tone: 'average'   },
]

const fallbackLessons = [
  { title: 'Derivatives & Integrals',    meta: 'Mathematics • Oct 25, 2023', status: 'IN PROGRESS', statusClass: 'progress', icon: '▷' },
  { title: 'Cell Structure Deep-Dive',   meta: 'Science • Oct 24, 2023',     status: 'COMPLETED',   statusClass: 'complete', icon: '✓' },
  { title: 'Modernist Poetry Analysis',  meta: 'English • Oct 23, 2023',     status: 'IN PROGRESS', statusClass: 'progress', icon: '▷' },
]

const fallbackDiscussions = [
  {
    author: 'Dr. Sarah Miller', subject: 'Mathematics', time: '2h ago', replies: 14,
    avatar: 'https://i.pravatar.cc/80?img=47',
    text: 'Can anyone explain the physical interpretation of the second derivative in kinematic equations?',
  },
  {
    author: 'Jamie Chen', subject: 'Science', time: '5h ago', replies: 8,
    avatar: 'https://i.pravatar.cc/80?img=32',
    text: 'Found an amazing simulator for molecular bonding! Check it out guys...',
  },
]

// Use loaded data, fallback to defaults if empty
const displaySubjects = computed(() => useFallback.value ? fallbackSubjects : subjects.value)
const displayScores = computed(() => useFallback.value ? fallbackScores : scores.value)
const displayLessons = computed(() => useFallback.value ? fallbackLessons : lessons.value)
const displayDiscussions = computed(() => useFallback.value ? fallbackDiscussions : discussions.value)

const averageScore = computed(() => {
  if (!allScores.value.length) return averageQuizScore.value
  return Math.round(allScores.value.reduce((sum, s) => sum + (s.pct || 0), 0) / allScores.value.length)
})
</script>
