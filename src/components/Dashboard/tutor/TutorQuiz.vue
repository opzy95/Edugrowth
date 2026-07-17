<template>
  <div class="qz-overlay" @click.self="$emit('close')">
    <div class="qz-modal">

      <!-- ── HEADER ── -->
      <div class="qz-header">
        <div class="qz-header-left">
          <button class="qz-back-btn" @click="$emit('close')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
          </button>
          <div>
            <h1 class="qz-title">Quiz Editor</h1>
            <div class="qz-subtitle-row">
              <span class="qz-subtitle-text">{{ quizTitle }}</span>
              <button class="qz-edit-title-btn" @click="editTitle">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
        <div class="qz-header-actions">
          <button class="qz-btn-draft" @click="saveDraft">
            {{ draftSaved ? '✓ Draft Saved' : 'Save Draft' }}
          </button>
          <button class="qz-btn-save" @click="saveQuiz" :disabled="isSaving">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
              <polyline points="17 21 17 13 7 13 7 21"/>
              <polyline points="7 3 7 8 15 8"/>
            </svg>
            {{ isSaving ? 'Saving...' : 'Save Quiz' }}
          </button>
        </div>
      </div>

      <!-- ── BODY ── -->
      <div class="qz-body">

        <!-- LEFT COLUMN -->
        <div class="qz-left">

          <!-- Settings bar -->
          <div class="qz-settings-bar">
            <div class="qz-setting-item">
              <svg class="qz-setting-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
              </svg>
              <div>
                <div class="qz-setting-label">TIME LIMIT</div>
                <div class="qz-setting-value">{{ settings.timeLimit }} <span class="qz-setting-unit">mins</span></div>
              </div>
            </div>
            <div class="qz-setting-divider"></div>
            <div class="qz-setting-item">
              <svg class="qz-setting-icon green" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
              <div>
                <div class="qz-setting-label">PASSING SCORE</div>
                <div class="qz-setting-value">{{ settings.passingScore }} <span class="qz-setting-unit">%</span></div>
              </div>
            </div>
            <div class="qz-setting-divider"></div>
            <div class="qz-setting-item">
              <svg class="qz-setting-icon blue" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>
              </svg>
              <div>
                <div class="qz-setting-label">TOTAL POINTS</div>
                <div class="qz-setting-value">{{ totalPoints }} <span class="qz-setting-unit">pts</span></div>
              </div>
            </div>
            <div class="qz-shuffle-row">
              <input id="qzShuffle" class="qz-toggle" type="checkbox" v-model="settings.shuffle"/>
              <label for="qzShuffle" class="qz-shuffle-label">Shuffle Questions</label>
            </div>
          </div>

          <!-- Questions header -->
          <div class="qz-questions-hdr">
            <h2 class="qz-questions-title">Questions ({{ questions.length }})</h2>
            <button class="qz-btn-add-q" @click="addQuestion">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Add Question
            </button>
          </div>

          <!-- Questions list -->
          <div class="qz-questions-list">
            <div
              v-for="(q, idx) in questions"
              :key="q.id"
              class="qz-q-card"
              :class="{ 'is-active': q.expanded }"
            >

              <!-- EXPANDED -->
              <template v-if="q.expanded">
                <div class="qz-q-hdr">
                  <div class="qz-q-num">{{ idx + 1 }}</div>
                  <span class="qz-type-badge" :class="q.type">{{ formatType(q.type) }}</span>
                  <div class="qz-q-hdr-right">
                    <div class="qz-pts-pill">{{ q.points }} <span class="qz-pts-lbl">PTS</span></div>
                    <button class="qz-icon-btn danger" @click="deleteQuestion(idx)">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
                        <path d="M10 11v6M14 11v6M9 6V4h6v2"/>
                      </svg>
                    </button>
                    <button class="qz-icon-btn" @click="q.expanded = false">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>
                      </svg>
                    </button>
                  </div>
                </div>

                <div class="qz-q-body">
                  <div class="qz-field-label">Question Text</div>
                  <textarea class="qz-q-textarea" v-model="q.text" rows="3" placeholder="Enter your question…"></textarea>

                  <!-- Multiple choice -->
                  <template v-if="q.type === 'multiple-choice'">
                    <div class="qz-options-label">Answer Options</div>
                    <div class="qz-options-list">
                      <div v-for="(opt, oi) in q.options" :key="oi"
                        class="qz-option" :class="{ correct: opt.correct }">
                        <div class="qz-radio" @click="setCorrect(q, oi)">
                          <span v-if="opt.correct" class="qz-radio-dot"></span>
                        </div>
                        <input class="qz-option-input" type="text" v-model="opt.text" placeholder="Option text…"/>
                        <span v-if="opt.correct" class="qz-correct-badge">CORRECT</span>
                        <button v-else class="qz-remove-opt" @click="removeOption(q, oi)">✕</button>
                      </div>
                    </div>
                    <button class="qz-btn-add-opt" @click="addOption(q)">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/>
                        <line x1="8" y1="12" x2="16" y2="12"/>
                      </svg>
                      Add Option
                    </button>
                  </template>

                  <!-- True / False -->
                  <template v-if="q.type === 'true-false'">
                    <div class="qz-options-label">Answer Options</div>
                    <div class="qz-options-list">
                      <div v-for="(opt, oi) in q.options" :key="oi"
                        class="qz-option" :class="{ correct: opt.correct }">
                        <div class="qz-radio" @click="setCorrect(q, oi)">
                          <span v-if="opt.correct" class="qz-radio-dot"></span>
                        </div>
                        <span class="qz-option-input">{{ opt.text }}</span>
                        <span v-if="opt.correct" class="qz-correct-badge">CORRECT</span>
                      </div>
                    </div>
                  </template>

                  <!-- Short answer -->
                  <template v-if="q.type === 'short-answer'">
                    <div class="qz-options-label">Expected Answer (optional)</div>
                    <input class="qz-short-answer-input" type="text" v-model="q.expectedAnswer" placeholder="Model answer for grading reference…"/>
                  </template>
                </div>
              </template>

              <!-- COLLAPSED -->
              <template v-else>
                <div class="qz-q-collapsed" @click="q.expanded = true">
                  <div class="qz-q-num-sm">{{ idx + 1 }}</div>
                  <div class="qz-collapsed-meta">
                    <div class="qz-collapsed-top">
                      <span class="qz-type-badge" :class="q.type">{{ formatType(q.type) }}</span>
                      <span class="qz-collapsed-pts">• {{ q.points }} pts</span>
                    </div>
                    <div class="qz-collapsed-text">{{ q.text || 'Untitled question' }}</div>
                  </div>
                  <div class="qz-collapsed-actions" @click.stop>
                    <button class="qz-icon-btn" @click.stop="q.expanded = true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                      </svg>
                    </button>
                    <button class="qz-icon-btn">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>
                      </svg>
                    </button>
                  </div>
                </div>
              </template>

            </div>
          </div><!-- /questions-list -->

        </div><!-- /left -->

        <!-- RIGHT SIDEBAR -->
        <aside class="qz-sidebar">

          <!-- Summary card -->
          <div class="qz-summary-card">
            <div class="qz-summary-hdr">
              <span class="qz-summary-title">Quiz Summary</span>
              <button class="qz-live-btn">LIVE PREVIEW</button>
            </div>
            <div class="qz-summary-body">
              <div class="qz-target-row">
                <span class="qz-target-label">TARGET COMPLETION</span>
                <span class="qz-target-pct">{{ targetCompletion }}%</span>
              </div>
              <div class="qz-progress-bar">
                <div class="qz-progress-fill" :style="{ width: targetCompletion + '%' }"></div>
              </div>
              <div class="qz-stat-list">
                <div v-for="t in questionTypes" :key="t.type" class="qz-stat-row">
                  <span class="qz-stat-name">{{ t.label }}</span>
                  <span class="qz-stat-val">{{ countByType(t.type) }} Question{{ countByType(t.type) !== 1 ? 's' : '' }}</span>
                </div>
              </div>
              <div class="qz-total-row">
                <span class="qz-total-label">Total Estimates</span>
                <span class="qz-total-val">{{ totalPoints }} Points</span>
              </div>
              <button class="qz-preview-student-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
                Preview as Student
              </button>
              <div class="qz-last-synced">Last synced: {{ lastSynced }}</div>
            </div>
          </div>

          <!-- Tutor tip -->
          <div class="qz-tip-card">
            <div class="qz-tip-hdr">
              <span class="qz-tip-icon">💡</span>
              <span class="qz-tip-label">TUTOR TIP</span>
            </div>
            <p class="qz-tip-text">
              Studies show that quizzes with mixed question types improve student
              retention by <strong>40%</strong>. Try adding a 'Short Answer' at
              the end to test conceptual understanding.
            </p>
          </div>

        </aside>
      </div><!-- /body -->

    </div><!-- /modal -->
  </div><!-- /overlay -->
</template>

<script>
import { saveOrUpdateQuiz } from '../../../services/quizservice.js'

export default {
  name: 'TutorQuizEditor',
  emits: ['close', 'quiz-saved'],

  props: {
    lessonId: { type: [Number, String], default: null },
    initialQuestions: { type: Array, default: () => [] },
  },

  watch: {
    initialQuestions: {
      immediate: true,
      handler(val) {
        if (val && val.length > 0) {
          this.questions = val.map(q => ({ ...q, expanded: false }))
        }
      },
    },
  },

  data() {
    return {
      quizTitle: 'Unit 1: Fundamentals of Algebra',
      draftSaved: true,
      lastSynced: '2 minutes ago',
      isSaving: false,
      settings: { timeLimit: 30, passingScore: 70, shuffle: false },
      questionTypes: [
        { type: 'multiple-choice', label: 'Multiple Choice' },
        { type: 'true-false',      label: 'True / False'    },
        { type: 'short-answer',    label: 'Short Answer'    },
      ],
      questions: [
        {
          id: 1, type: 'multiple-choice', points: 5, expanded: true,
          text: "What is the value of 'x' in the equation 2x + 5 = 15?",
          options: [
            { text: 'x = 2',  correct: false },
            { text: 'x = 5',  correct: true  },
            { text: 'x = 10', correct: false },
          ],
        },
        {
          id: 2, type: 'true-false', points: 10, expanded: false,
          text: 'The quadratic formula can only be used to solve equations of the second degree.',
          options: [
            { text: 'True',  correct: true  },
            { text: 'False', correct: false },
          ],
        },
        {
          id: 3, type: 'short-answer', points: 10, expanded: false,
          text: "Define 'Pythagorean Theorem' in your own words and provide the formula.",
          options: [], expectedAnswer: '',
        },
      ],
      _nextId: 4,
    }
  },

  computed: {
    totalPoints() {
      return this.questions.reduce((sum, q) => sum + q.points, 0)
    },
    targetCompletion() {
      if (!this.questions.length) return 0
      const filled = this.questions.filter(q => q.text.trim().length > 0).length
      return Math.round((filled / this.questions.length) * 100)
    },
  },

  methods: {
    formatType(type) {
      return { 'multiple-choice': 'Multiple Choice', 'true-false': 'True / False', 'short-answer': 'Short Answer' }[type] || type
    },
    countByType(type) { return this.questions.filter(q => q.type === type).length },
    setCorrect(q, oi) { q.options.forEach((o, i) => (o.correct = i === oi)) },
    addOption(q) { q.options.push({ text: 'New option', correct: false }) },
    removeOption(q, i) { q.options.splice(i, 1) },
    deleteQuestion(i) { this.questions.splice(i, 1) },
    addQuestion() {
      this.questions.push({
        id: this._nextId++, type: 'multiple-choice', points: 5, expanded: true, text: '',
        options: [{ text: 'Option A', correct: true }, { text: 'Option B', correct: false }],
      })
    },
    saveDraft() { 
      this.draftSaved = true
      this.lastSynced = 'just now' 
    },
    async saveQuiz() {
      // Validate that at least one question exists
      if (!this.questions || this.questions.length === 0) {
        alert('Please add at least one question before saving.')
        return
      }

      // Validate all questions have required fields
      for (let i = 0; i < this.questions.length; i++) {
        const q = this.questions[i]
        if (!q.text || !q.text.trim()) {
          alert(`Question ${i + 1}: Please enter question text.`)
          return
        }

        if (q.type === 'multiple-choice' || q.type === 'true-false') {
          if (!q.options || q.options.length === 0) {
            alert(`Question ${i + 1}: Please add options.`)
            return
          }

          const hasCorrect = q.options.some(opt => opt.correct)
          if (!hasCorrect) {
            alert(`Question ${i + 1}: Please mark the correct answer.`)
            return
          }
        }
      }

      this.isSaving = true
      try {
        console.log('[TutorQuizEditor] Saving quiz with', this.questions.length, 'questions')
        
        const result = await saveOrUpdateQuiz(
          this.questions,
          this.settings,
          this.lessonId
        )

        if (result.success) {
          console.log('[TutorQuizEditor] ✓ Quiz saved successfully')
          this.saveDraft()
          this.$emit('quiz-saved', {
            lessonId: this.lessonId,
            questions: this.questions.map(q => ({ ...q, expanded: false })),
            settings: this.settings,
          })
          this.$emit('close')
        } else {
          console.error('[TutorQuizEditor] Quiz save failed:', result.error)
          alert(`Error saving quiz: ${result.error}`)
        }
      } catch (error) {
        console.error('[TutorQuizEditor] Error saving quiz:', error)
        alert(`Error saving quiz: ${error?.message || 'Unknown error'}`)
      } finally {
        this.isSaving = false
      }
    },
    editTitle() {
      const t = prompt('Edit quiz title:', this.quizTitle)
      if (t && t.trim()) this.quizTitle = t.trim()
    },
  },
}
</script>

<style src="./TutorQuiz.css" scoped></style>
