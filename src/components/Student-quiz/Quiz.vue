<template>
  <div class="app-shell">
    <!-- SIDEBAR -->
    <aside class="sidebar">
      <div class="sidebar-brand">
        <div class="brand-name">EduGrowth</div>
        <div class="brand-sub">Student Portal</div>
      </div>

      <ul class="sidebar-nav">
        <li v-for="item in navItems" :key="item.id">
          <router-link
            :to="getRoute(item.id)"
            class="nav-item"
            :class="{ active: activeNav === item.id }"
          >
            {{ item.label }}
          </router-link>
        </li>
      </ul>

      <div class="sidebar-footer">
        <div class="milestone-card">
          <div class="milestone-title">Next Milestone</div>
          <div class="milestone-desc">Complete 3 more quizzes to earn the "Fast Learner" badge.</div>
          <button class="btn-start-lesson">Start Lesson</button>
        </div>
      </div>
    </aside>

    <!-- MAIN WRAPPER -->
    <div class="main-wrapper">
      <!-- TOPBAR -->
      <header class="topbar">
        <div class="search-bar">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search quizzes, subjects..."
          />
        </div>
        <div class="topbar-actions">
          <button class="icon-btn" aria-label="Notifications">🔔</button>
          <button class="icon-btn" aria-label="Settings">⚙️</button>
          <div class="avatar" title="Alex">A</div>
        </div>
      </header>

      <!-- CONTENT GRID -->
      <main class="main-content">
        <!-- LEFT: Quizzes -->
        <section>
          <div class="page-header">
            <h1 class="page-title">Quiz</h1>
            <p class="page-subtitle">Test your knowledge and track your progress. Keep going, every question is a step toward mastery!</p>
          </div>

          <!-- Tabs -->
          <div class="tabs" role="tablist">
            <button
              v-for="tab in tabs"
              :key="tab"
              class="tab-btn"
              :class="{ active: activeTab === tab.toLowerCase() }"
              @click="activeTab = tab.toLowerCase()"
              role="tab"
            >
              {{ tab }}
            </button>
          </div>

          <!-- Recommended Quiz -->
          <div class="recommended-card">
            <div class="quiz-icon-wrap">Σ</div>
            <div class="quiz-info">
              <div class="quiz-header-row">
                <h2 class="quiz-title">Calculus: Differentiation Basics</h2>
                <span class="badge-recommended">Recommended</span>
              </div>
              <div class="quiz-meta">
                <span class="meta-item">⏱ 45 Minutes</span>
                <span class="meta-item">📋 20 Questions</span>
                <span class="meta-item">📈 Intermediate</span>
              </div>
              <div class="quiz-actions">
                <button class="btn-primary">Start Quiz</button>
                <button class="btn-outline">Syllabus</button>
              </div>
            </div>
          </div>

          <!-- Upcoming Quizzes -->
          <div class="upcoming-section">
            <div class="section-header">
              <span class="section-title">Upcoming Quizzes</span>
              <button class="link-btn">View Calendar</button>
            </div>
            <ul class="quiz-list">
              <li
                v-for="quiz in upcomingQuizzes"
                :key="quiz.id"
                class="quiz-list-item"
              >
                <div class="quiz-list-icon" :class="quiz.iconType">
                  {{ quiz.icon }}
                </div>
                <div class="quiz-list-body">
                  <div class="quiz-list-title">{{ quiz.title }}</div>
                  <div class="quiz-list-date">Released: {{ quiz.date }} &bull; {{ quiz.time }}</div>
                </div>
                <span>›</span>
              </li>
            </ul>
          </div>
        </section>

        <!-- RIGHT: Results + Streak -->
        <aside class="right-sidebar">
          <!-- Recent Results -->
          <div class="results-card">
            <div class="results-title">Recent Results</div>
            <div
              v-for="result in recentResults"
              :key="result.id"
              class="result-item"
            >
              <div class="result-info">
                <div class="result-subject">{{ result.subject }}</div>
                <div class="result-when">{{ result.when }}</div>
              </div>
              <div class="result-right">
                <span class="result-score" :class="result.scoreClass">{{ result.score }}%</span>
                <button class="view-btn" aria-label="View result">👁</button>
              </div>
            </div>
            <button class="see-all-link">See All Results</button>
          </div>

          <!-- Streak Card -->
          <div class="streak-card">
            <div class="streak-greeting">Keep it up, Alex!</div>
            <div class="streak-desc">You've maintained a 4-day quiz streak. You're in the top 15% of your class.</div>
            <div class="progress-bar-wrap">
              <div
                class="progress-bar-fill"
                :style="{ width: streakProgress + '%' }"
              ></div>
            </div>
            <div class="progress-label">{{ streakProgress }}% to Gold Tier</div>
          </div>
        </aside>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import './Quiz.css'

const activeNav = ref('quizzes')
const activeTab = ref('active')
const searchQuery = ref('')

const navItems = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'subjects', label: 'Subjects' },
  { id: 'discussions', label: 'Discussions' },
  { id: 'quizzes', label: 'Quizzes' },
  { id: 'profile', label: 'Profile' },
]

const tabs = ['Active', 'Upcoming', 'Completed']

const upcomingQuizzes = [
  {
    id: 1,
    title: 'World History: Industrial Revolution',
    date: 'Oct 24, 2023',
    time: '09:00 AM',
    iconType: 'history',
    icon: '📖'
  },
  {
    id: 2,
    title: 'Organic Chemistry: Hydrocarbons',
    date: 'Oct 26, 2023',
    time: '11:30 AM',
    iconType: 'science',
    icon: '⚗️'
  },
  {
    id: 3,
    title: 'English Literature: Modernism',
    date: 'Oct 28, 2023',
    time: '10:00 AM',
    iconType: 'literature',
    icon: '✏️'
  },
]

const recentResults = [
  { id: 1, subject: 'Algebra 101', when: '2 days ago', score: 85, scoreClass: 'good' },
  { id: 2, subject: 'English Literature', when: 'Yesterday', score: 92, scoreClass: 'great' },
  { id: 3, subject: 'Physics: Kinematics', when: 'Last week', score: 74, scoreClass: 'ok' },
]

const streakProgress = ref(80)

const getRoute = (itemId) => {
  const routes = {
    dashboard: '/student',
    subjects: '/student/subjects',
    discussions: '/student/discussions',
    quizzes: '/student/quizzes',
    profile: '/student/profile'
  }
  return routes[itemId] || '/student'
}
</script>