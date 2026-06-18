<template>
  <div class="student-dashboard">
    <aside class="student-sidebar" :class="{ 'student-sidebar-open': sidebarOpen }">
      <div class="student-brand">
        <h1>EduGrowth</h1>
        <p>Learning Portal</p>
      </div>

      <nav class="student-nav" aria-label="Student navigation">
        <router-link class="student-nav-item student-nav-active" to="/student">
          <span class="student-nav-icon">▦</span>
          Dashboard
        </router-link>
        <router-link class="student-nav-item" to="/student/subjects">
          <span class="student-nav-icon">▤</span>
          Subjects
        </router-link>
        <router-link class="student-nav-item" to="/student/discussions">
          <span class="student-nav-icon">▱</span>
          Discussions
        </router-link>
        <router-link class="student-nav-item" to="/student/profile">
          <span class="student-nav-icon">♙</span>
          Profile
        </router-link>
      </nav>

      <div class="student-sidebar-footer">
        <a class="student-nav-item" href="/login">
          <span class="student-nav-icon">↪</span>
          Logout
        </a>
      </div>
    </aside>

    <div
      v-if="sidebarOpen"
      class="student-sidebar-backdrop"
      @click="sidebarOpen = false"
    ></div>

    <main class="student-main">
      <header class="student-header">
        <div class="student-title-row">
          <button
            class="student-menu-btn"
            type="button"
            aria-label="Open student navigation"
            @click="sidebarOpen = true"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
          <div>
            <h2>Dashboard</h2>
            <p>Track your progress and upcoming tasks.</p>
          </div>
        </div>

        <div class="student-profile">
          <button class="student-bell" type="button" aria-label="Notifications">
            ♟
            <span></span>
          </button>
          <div class="student-profile-text">
            <strong>Alex oohnson</strong>
            <span>Grade 11 Student</span>
          </div>
          <img src="https://i.pravatar.cc/80?img=12" alt="Alex profile" />
        </div>
      </header>

      <section class="student-welcome">
        <div>
          <h2>Welcome back, Alex!</h2>
          <p>
            "Education is the most powerful weapon which you can use to change
            the world."
          </p>

          <div class="student-badges">
            <span>✓ 3 lessons completed this week</span>
            <span>↗ 85% average quiz score</span>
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
              v-for="subject in subjects"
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
              <tr v-for="score in scores" :key="score.subject">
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
            v-for="lesson in lessons"
            :key="lesson.title"
            class="student-lesson-card"
            style="cursor:pointer"
            @click="$router.push('/student/subjects')"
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
            v-for="discussion in discussions"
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
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import './Student.css'

const router      = useRouter()
const sidebarOpen = ref(false)
const showScoreReport = ref(false)

const subjects = [
  { name: 'Mathematics', description: 'Advanced Calculus & Linear Algebra',    progress: 72, icon: 'Σ', color: 'student-blue'  },
  { name: 'Science',     description: 'Organic Chemistry & Molecular Bio',     progress: 45, icon: '♜', color: 'student-green' },
  { name: 'English',     description: 'Contemporary Literature & Poetry',      progress: 90, icon: '▤', color: 'student-gold'  },
]

const scores = [
  { subject: 'Mathematics', score: '92/100', date: 'Oct 24', tone: 'excellent' },
  { subject: 'Science',     score: '88/100', date: 'Oct 22', tone: 'excellent' },
  { subject: 'History',     score: '75/100', date: 'Oct 20', tone: 'average'   },
]

// Full quiz history for the report modal
const allScores = [
  { subject: 'Mathematics', quizTitle: 'Derivatives & Chain Rule',        score: '92/100', pct: 92, passed: true,  tone: 'excellent', dotClass: 'dot-blue',   date: 'Oct 24' },
  { subject: 'Science',     quizTitle: 'Cell Structure & Organelles',     score: '88/100', pct: 88, passed: true,  tone: 'excellent', dotClass: 'dot-green',  date: 'Oct 22' },
  { subject: 'History',     quizTitle: 'The Industrial Revolution',        score: '75/100', pct: 75, passed: true,  tone: 'average',   dotClass: 'dot-amber',  date: 'Oct 20' },
  { subject: 'Mathematics', quizTitle: 'Limits & Continuity',              score: '96/100', pct: 96, passed: true,  tone: 'excellent', dotClass: 'dot-blue',   date: 'Oct 15' },
  { subject: 'English',     quizTitle: 'Shakespearean Analysis',           score: '84/100', pct: 84, passed: true,  tone: 'excellent', dotClass: 'dot-gold',   date: 'Oct 12' },
  { subject: 'Science',     quizTitle: "Newton's Laws of Motion",          score: '61/100', pct: 61, passed: false, tone: 'average',   dotClass: 'dot-green',  date: 'Oct 08' },
  { subject: 'History',     quizTitle: 'World War II: Key Events',         score: '55/100', pct: 55, passed: false, tone: 'low',       dotClass: 'dot-amber',  date: 'Oct 05' },
  { subject: 'Mathematics', quizTitle: 'Integration Techniques',           score: '89/100', pct: 89, passed: true,  tone: 'excellent', dotClass: 'dot-blue',   date: 'Sep 30' },
  { subject: 'English',     quizTitle: 'Modernist Poetry Interpretation',  score: '78/100', pct: 78, passed: true,  tone: 'average',   dotClass: 'dot-gold',   date: 'Sep 26' },
]

const averageScore = computed(() => {
  if (!allScores.length) return 0
  return Math.round(allScores.reduce((sum, s) => sum + s.pct, 0) / allScores.length)
})

const lessons = [
  { title: 'Derivatives & Integrals',    meta: 'Mathematics • Oct 25, 2023', status: 'IN PROGRESS', statusClass: 'progress', icon: '▷' },
  { title: 'Cell Structure Deep-Dive',   meta: 'Science • Oct 24, 2023',     status: 'COMPLETED',   statusClass: 'complete', icon: '✓' },
  { title: 'Modernist Poetry Analysis',  meta: 'English • Oct 23, 2023',     status: 'IN PROGRESS', statusClass: 'progress', icon: '▷' },
]

const discussions = [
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
</script>
