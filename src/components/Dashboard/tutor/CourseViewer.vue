<template>
  <div class="cv-overlay" @click.self="$emit('close')">
    <div class="cv-modal">

      <!-- ── READING PHASE ── -->
      <template v-if="phase === 'reading'">
        <div class="cv-header">
          <div class="cv-header-left">
            <button class="cv-close-btn" @click="$emit('close')">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
            <div>
              <span class="cv-subject-tag">{{ lesson.subject }}</span>
              <h1 class="cv-lesson-title">{{ lesson.title }}</h1>
            </div>
          </div>
          <div class="cv-header-meta">
            <span class="cv-meta-pill">📅 {{ lesson.date }}</span>
            <span class="cv-meta-pill">👥 {{ lesson.students }} students</span>
            <span class="cv-status-badge" :class="lesson.status.toLowerCase()">{{ lesson.status }}</span>
          </div>
        </div>

        <div class="cv-body">
          <div class="cv-content-area">
            <!-- Progress bar -->
            <div class="cv-read-progress-wrap">
              <div class="cv-read-progress-bar">
                <div class="cv-read-progress-fill" :style="{ width: readProgress + '%' }"></div>
              </div>
              <span class="cv-read-progress-label">{{ readProgress }}% read</span>
            </div>

            <!-- Lesson content -->
            <div class="cv-lesson-body" ref="lessonBody" @scroll="onScroll">
              <div class="cv-content-block">
                <h2>Lesson Overview</h2>
                <p>{{ lesson.description || 'This lesson covers the foundational concepts of ' + lesson.title + '. Work through each section carefully before proceeding to the quiz.' }}</p>
              </div>
              <!-- Scroll sentinel -->
              <div ref="scrollEnd" class="cv-scroll-end"></div>
            </div>
          </div>

          <!-- Right panel -->
          <div class="cv-right-panel">
            <div class="cv-course-info-card">
              <div class="cv-info-icon">📖</div>
              <div class="cv-info-label">Reading Time</div>
              <div class="cv-info-value">~5 mins</div>
            </div>
            <div class="cv-course-info-card">
              <div class="cv-info-icon">❓</div>
              <div class="cv-info-label">Quiz Questions</div>
              <div class="cv-info-value">{{ quizQuestions.length }}</div>
            </div>
            <div class="cv-course-info-card">
              <div class="cv-info-icon">🏆</div>
              <div class="cv-info-label">Passing Score</div>
              <div class="cv-info-value">70%</div>
            </div>

            <!-- Live Classes Section -->
            <div class="cv-live-class-card" v-if="showLiveClassesButton">
              <div class="cv-live-class-header">
                <span class="cv-live-class-icon">🎥</span>
                <span class="cv-live-class-label">Live Sessions</span>
              </div>
              <p class="cv-live-class-text">Join your tutor for interactive live sessions on this topic</p>
              <button class="cv-btn-live-class" @click="navigateToLiveClasses">
                View Live Classes →
              </button>
            </div>

            <div class="cv-steps">
              <div class="cv-step" :class="{ active: true, done: readProgress === 100 }">
                <div class="cv-step-dot"></div>
                <span>Read Lesson</span>
              </div>
              <div class="cv-step-line"></div>
              <div class="cv-step" :class="{ active: readProgress === 100 }">
                <div class="cv-step-dot"></div>
                <span>Take Quiz</span>
              </div>
              <div class="cv-step-line"></div>
              <div class="cv-step">
                <div class="cv-step-dot"></div>
                <span>Complete</span>
              </div>
            </div>
          </div>
        </div>

        <div class="cv-footer">
          <button class="cv-btn-cancel" @click="$emit('close')">Close</button>
          <button
            class="cv-btn-quiz"
            :class="{ ready: readProgress >= 80 }"
            :disabled="readProgress < 80"
            @click="startQuiz"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
            </svg>
            {{ readProgress < 80 ? 'Read the lesson to unlock quiz' : 'Take Quiz →' }}
          </button>
        </div>
      </template>

      <!-- ── QUIZ PHASE ── -->
      <template v-else-if="phase === 'quiz'">
        <div class="cv-header">
          <div class="cv-header-left">
            <button class="cv-close-btn" @click="phase = 'reading'">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M19 12H5M12 5l-7 7 7 7"/>
              </svg>
            </button>
            <div>
              <span class="cv-subject-tag">QUIZ</span>
              <h1 class="cv-lesson-title">{{ lesson.title }}</h1>
            </div>
          </div>
          <div class="cv-quiz-meta">
            <span class="cv-meta-pill">Question {{ currentQ + 1 }} of {{ quizQuestions.length }}</span>
            <span class="cv-meta-pill score-pill">{{ answeredCount }} answered</span>
          </div>
        </div>

        <div class="cv-quiz-body" v-if="quizQuestions.length > 0">
          <!-- Progress -->
          <div class="cv-quiz-progress">
            <div class="cv-quiz-steps">
              <div
                v-for="(q, i) in quizQuestions"
                :key="i"
                class="cv-quiz-step-dot"
                :class="{ active: i === currentQ, answered: answers[i] !== undefined }"
                @click="currentQ = i"
              ></div>
            </div>
          </div>

          <!-- Question card -->
          <div class="cv-q-card">
            <div class="cv-q-card-header">
              <div class="cv-q-num">{{ currentQ + 1 }}</div>
              <span class="cv-q-type-badge" :class="quizQuestions[currentQ].type">
                {{ formatType(quizQuestions[currentQ].type) }}
              </span>
              <span class="cv-q-pts">{{ quizQuestions[currentQ].points }} pts</span>
            </div>
            <p class="cv-q-text">{{ quizQuestions[currentQ].text }}</p>

            <!-- Multiple choice / True-False options -->
            <div class="cv-q-options" v-if="quizQuestions[currentQ].type !== 'short-answer'">
              <label
                v-for="(opt, oi) in quizQuestions[currentQ].options"
                :key="oi"
                class="cv-q-option"
                :class="{
                  selected: answers[currentQ] === oi,
                  correct: submitted && opt.correct,
                  wrong: submitted && answers[currentQ] === oi && !opt.correct
                }"
                @click="!submitted && selectAnswer(oi)"
              >
                <div class="cv-q-radio">
                  <span v-if="answers[currentQ] === oi" class="cv-q-radio-dot"></span>
                </div>
                <span class="cv-q-opt-text">{{ opt.text }}</span>
                <span v-if="submitted && opt.correct" class="cv-q-correct-mark">✓</span>
              </label>
            </div>

            <!-- Short answer -->
            <div class="cv-q-short" v-else>
              <textarea
                class="cv-q-short-input"
                v-model="shortAnswers[currentQ]"
                :disabled="submitted"
                rows="4"
                placeholder="Type your answer here…"
              ></textarea>
            </div>
          </div>

          <!-- Navigation -->
          <div class="cv-q-nav">
            <button class="cv-btn-prev" :disabled="currentQ === 0" @click="currentQ--">← Previous</button>
            <button
              v-if="currentQ < quizQuestions.length - 1"
              class="cv-btn-next"
              @click="currentQ++"
            >Next →</button>
            <button
              v-else-if="!submitted"
              class="cv-btn-submit"
              @click="submitQuiz"
            >Submit Quiz</button>
          </div>
        </div>

        <!-- No quiz attached -->
        <div class="cv-no-quiz" v-else>
          <div class="cv-no-quiz-icon">📝</div>
          <h3>No quiz attached yet</h3>
          <p>The tutor hasn't added a quiz to this lesson yet.</p>
          <button class="cv-btn-cancel" @click="$emit('close')">Close</button>
        </div>
      </template>

      <!-- ── RESULTS PHASE ── -->
      <template v-else-if="phase === 'results'">
        <div class="cv-results">
          <div class="cv-results-icon" :class="passed ? 'pass' : 'fail'">
            {{ passed ? '🏆' : '📚' }}
          </div>
          <h2 class="cv-results-title">{{ passed ? 'Course Complete!' : 'Keep Practising!' }}</h2>
          <p class="cv-results-subtitle">{{ lesson.title }}</p>

          <div class="cv-score-ring">
            <svg viewBox="0 0 120 120" class="cv-ring-svg">
              <circle class="cv-ring-bg" cx="60" cy="60" r="50"/>
              <circle
                class="cv-ring-fill"
                :class="passed ? 'pass' : 'fail'"
                cx="60" cy="60" r="50"
                :stroke-dasharray="`${scorePercent * 3.14} 314`"
              />
            </svg>
            <div class="cv-ring-label">
              <span class="cv-ring-pct">{{ scorePercent }}%</span>
              <span class="cv-ring-sub">{{ score }} / {{ totalPoints }} pts</span>
            </div>
          </div>

          <div class="cv-results-stats">
            <div class="cv-result-stat">
              <span class="cv-result-stat-val">{{ correctCount }}</span>
              <span class="cv-result-stat-lbl">Correct</span>
            </div>
            <div class="cv-result-stat">
              <span class="cv-result-stat-val">{{ quizQuestions.length - correctCount }}</span>
              <span class="cv-result-stat-lbl">Incorrect</span>
            </div>
            <div class="cv-result-stat">
              <span class="cv-result-stat-val">{{ quizQuestions.length }}</span>
              <span class="cv-result-stat-lbl">Total</span>
            </div>
          </div>

          <div class="cv-results-actions">
            <button class="cv-btn-cancel" @click="retakeQuiz" v-if="!passed">Retake Quiz</button>
            <button class="cv-btn-review" @click="phase = 'quiz'; submitted = true; currentQ = 0">Review Answers</button>
            <button class="cv-btn-done" @click="$emit('course-completed', lesson.id)">
              {{ passed ? '✓ Done' : 'Close' }}
            </button>
          </div>
        </div>
      </template>

    </div>
  </div>
</template>

<script>
import api from '../../../axios.js'

export default {
  name: 'CourseViewer',
  emits: ['close', 'course-completed', 'lesson-progress-updated'],

  props: {
    lesson: { type: Object, required: true },
  },

  data() {
    return {
      phase: 'reading',       // 'reading' | 'quiz' | 'results'
      readProgress: 0,
      currentQ: 0,
      answers: {},            // { questionIndex: optionIndex }
      shortAnswers: {},       // { questionIndex: string }
      submitted: false,
      score: 0,
      correctCount: 0,
      fetchedQuiz: null,

      defaultKeyPoints: [
        'Understand the core definitions and terminology',
        'Apply the main formula or theorem to solve problems',
        'Identify common patterns and edge cases',
        'Connect this concept to previously learned material',
        'Practice with the example problems provided',
      ],
      defaultBody: 'This lesson explores the topic in depth, guiding you through worked examples and building your understanding step by step. Pay close attention to the methodology demonstrated — these patterns will appear in your quiz. Re-read any section that feels unclear before moving on.',
    }
  },

  computed: {
    quizQuestions() {
      if (Array.isArray(this.fetchedQuiz)) return this.fetchedQuiz
      if (!this.lesson) return []
      if (Array.isArray(this.lesson.quiz)) return this.lesson.quiz
      if (Array.isArray(this.lesson.questions)) return this.lesson.questions
      if (this.lesson.quiz && Array.isArray(this.lesson.quiz.questions)) return this.lesson.quiz.questions
      return []
    },
    answeredCount() {
      return Object.keys(this.answers).length + Object.keys(this.shortAnswers).filter(k => this.shortAnswers[k]?.trim()).length
    },
    totalPoints() {
      return this.quizQuestions.reduce((s, q) => s + (q.points || 0), 0)
    },
    scorePercent() {
      return this.totalPoints > 0 ? Math.round((this.score / this.totalPoints) * 100) : 0
    },
    passed() {
      return this.scorePercent >= 70
    },
    showLiveClassesButton() {
      // Show the button as an informational/navigational element
      return true
    },
  },

  mounted() {
    // Simulate scroll progress via IntersectionObserver on the sentinel
    this.$nextTick(() => {
      const sentinel = this.$refs.scrollEnd
      if (!sentinel) return
      const observer = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) this.readProgress = 100 },
        { root: this.$refs.lessonBody, threshold: 0.1 }
      )
      observer.observe(sentinel)
      this._observer = observer
    })
  },

  beforeUnmount() {
    if (this._observer) this._observer.disconnect()
  },

  methods: {
    getLessonId() {
      return this.lesson?.id || this.lesson?.lesson_id || this.lesson?.lessonId || this.lesson?.lessonId || null
    },
    onScroll() {
      const el = this.$refs.lessonBody
      if (!el) return
      const pct = Math.min(100, Math.round((el.scrollTop / (el.scrollHeight - el.clientHeight)) * 100))
      if (pct > this.readProgress) this.readProgress = pct
    },

    startQuiz() {

      // Mark lesson as read before starting quiz
      this.markLessonRead()

      // If no quiz questions are present on the lesson, attempt to fetch from the API
      const lid = this.getLessonId()
      if ((!this.lesson || this.quizQuestions.length === 0) && this.lesson && lid) {
        this.fetchAndAttachQuiz(lid)
          .then(() => {
            this.phase = 'quiz'
            this.currentQ = 0
            this.answers = {}
            this.shortAnswers = {}
            this.submitted = false
          })
          .catch(err => {
            console.warn('[CourseViewer] Could not fetch quiz for lesson:', this.lesson.id, err)
            // Still switch to quiz phase to show 'No quiz attached' UI
            this.phase = 'quiz'
          })
        return
      }

      this.phase = 'quiz'
      this.currentQ = 0
      this.answers = {}
      this.shortAnswers = {}
      this.submitted = false
    },

    async fetchAndAttachQuiz(lessonId) {
      try {
        console.log('[CourseViewer] Fetching quiz for lesson', lessonId)
        // Try student endpoint first, then tutor endpoint
        let res = null
        try { res = await api.get(`/student/lessons/${lessonId}/quiz`) } catch (e) { res = null }
        if (!res) {
          try { res = await api.get(`/tutor/lessons/${lessonId}/quiz`) } catch (e) { res = null }
        }

        if (!res || !res.data) {
          throw new Error('No quiz response')
        }

        const questions = this.normalizeQuizPayload(res.data)
        if (!questions || questions.length === 0) {
          console.warn('[CourseViewer] fetched quiz payload had no questions', res.data)
          throw new Error('No questions in payload')
        }

        this.fetchedQuiz = questions
        console.log('[CourseViewer] ✓ Attached', questions.length, 'questions to lesson (local only)')
        return questions
      } catch (err) {
        console.error('[CourseViewer] Error fetching quiz:', err?.response?.data || err?.message || err)
        throw err
      }
    },

    normalizeQuizPayload(payload) {
      const p = payload?.data || payload || {}
      let qs = null
      if (Array.isArray(p.questions)) qs = p.questions
      else if (Array.isArray(p.data?.questions)) qs = p.data.questions
      else if (Array.isArray(p.quiz)) qs = p.quiz
      else if (p.quiz && Array.isArray(p.quiz.questions)) qs = p.quiz.questions
      else if (Array.isArray(payload?.questions)) qs = payload.questions
      else qs = []

      // Normalize each question
      return qs.map(q => {
        // Handle options: can be array of strings or array of objects
        let normalizedOptions = []
        const rawOptions = q.options || q.choices || q.answers || []
        if (Array.isArray(rawOptions) && rawOptions.length > 0) {
          normalizedOptions = rawOptions.map(opt => {
            // If it's a string, convert to object
            if (typeof opt === 'string') {
              return {
                text: opt,
                correct: opt === q.correct_answer
              }
            }
            // If it's an object, normalize it
            return {
              text: opt.text || opt.choice || opt.answer || '',
              correct: !!opt.correct || !!opt.is_correct || (opt === q.correct_answer)
            }
          })
        }

        return {
          id: q.id || q.question_id || q._id,
          text: q.text || q.question_text || q.question || q.title || '',
          type: q.type || q.question_type || (q.options ? 'multiple-choice' : 'short-answer'),
          points: q.points || q.weight || q.points_total || 1,
          options: normalizedOptions,
        }
      })
    },

    markLessonRead() {
      const lid = this.getLessonId()
      if (!lid) return

      console.log('[CourseViewer] Calling markLessonRead API for lesson:', lid)

      // Call API to mark lesson as read
      api.post(`/student/lessons/${lid}/mark-read`)
        .then(res => {
          console.log('[CourseViewer] ✓ Lesson marked as read:', res.data)
          // Emit event to parent to refresh lessons list
          this.$emit('lesson-progress-updated', {
            lesson_id: lid,
            status: 'ongoing'
          })
        })
        .catch(err => {
          console.error('[CourseViewer] ✗ Error marking lesson as read:', err.response?.data || err.message)
        })
    },

    selectAnswer(optionIndex) {
      this.answers = { ...this.answers, [this.currentQ]: optionIndex }
    },

    formatType(type) {
      return { 'multiple-choice': 'Multiple Choice', 'true-false': 'True / False', 'short-answer': 'Short Answer' }[type] || type
    },

    submitQuiz() {
      this.submitted = true
      let pts = 0
      let correct = 0
      this.quizQuestions.forEach((q, i) => {
        if (q.type === 'short-answer') return // short answers count as attempted
        const chosen = this.answers[i]
        if (chosen !== undefined && q.options[chosen]?.correct) {
          pts += q.points || 0
          correct++
        }
      })
      this.score = pts
      this.correctCount = correct
      
      // Mark quiz as completed
      this.completeQuiz(this.scorePercent)
      
      setTimeout(() => { this.phase = 'results' }, 1200)
    },

    completeQuiz(score) {
      const lid = this.getLessonId()
      if (!lid) return

      console.log('[CourseViewer] Calling completeQuiz API for lesson:', lid, 'score:', score)

      // Call API to mark quiz as completed
      api.post(`/student/lessons/${lid}/complete-quiz`, {
        score: score,
      })
        .then(res => {
          console.log('[CourseViewer] ✓ Quiz completed:', res.data)
          // Emit event to parent to refresh lessons list
          this.$emit('lesson-progress-updated', {
            lesson_id: lid,
            status: 'finished'
          })
        })
        .catch(err => {
          console.error('[CourseViewer] ✗ Error completing quiz:', err.response?.data || err.message)
        })
    },

    retakeQuiz() {
      this.answers = {}
      this.shortAnswers = {}
      this.submitted = false
      this.currentQ = 0
      this.phase = 'quiz'
    },

    navigateToLiveClasses() {
      console.log('[CourseViewer] Navigating to live classes page')
      this.$router.push('/student/live-classes')
    },
  },
}
</script>

<style src="./CourseViewer.css" scoped></style>
