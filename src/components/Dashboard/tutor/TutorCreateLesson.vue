<template>
  <div class="modal-overlay" @click.self="goBack">
    <div class="modal-content" @click.stop>
      <!-- Breadcrumb -->
      <nav class="breadcrumb">
        <a href="#" @click.prevent="goBack">Lessons</a>
        <span class="sep">›</span>
        <span class="crumb-current">{{ currentStep === 'lesson' ? (editLesson || $route.query.lessonId ? 'Edit Lesson' : 'Create Lesson') : 'Set Quiz' }}</span>
      </nav>

      <!-- Page Header -->
      <div class="page-header">
        <h1>{{ currentStep === 'lesson' ? (editLesson || $route.query.lessonId ? 'Edit Lesson' : 'Create New Lesson') : 'Set Quiz for This Lesson' }}</h1>
        <div class="page-header-actions">
          <button class="btn-close" @click="goBack">✕ Cancel</button>
          <button v-if="currentStep === 'quiz'" class="btn-draft" @click="currentStep = 'lesson'">← Back to Lesson</button>
          <button v-else class="btn-draft" @click="saveAsDraft">Save as Draft</button>
          <button v-if="currentStep === 'lesson'" class="btn-publish" @click="goToQuizStep">
            Next: Set Quiz →
          </button>
          <button v-else class="btn-publish" @click="submitLesson">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;display:inline;vertical-align:middle;margin-right:4px">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
              <polyline points="17 21 17 13 7 13 7 21"/>
              <polyline points="7 3 7 8 15 8"/>
            </svg>
            {{ editLesson || $route.query.lessonId ? 'Update Lesson' : 'Publish Lesson' }}
          </button>
        </div>
      </div>

      <!-- Two-column layout -->
      <div class="two-col">

              <!-- Progress Panel -->
              <div class="progress-panel">
                <div class="progress-panel-title">Course Progress</div>

                <div class="progress-steps">
                  <div class="progress-step" :class="{ active: currentStep === 'lesson' }" @click="currentStep = 'lesson'">
                    <div class="step-dot"><span v-if="currentStep === 'lesson'" class="step-dot-inner"></span></div>
                    <span class="step-label">Course Information</span>
                  </div>
                  <div class="progress-step" :class="{ active: currentStep === 'lesson' }">
                    <div class="step-dot"></div>
                    <span class="step-label">Curriculum Planning</span>
                  </div>
                  <div class="progress-step" :class="{ active: currentStep === 'lesson' }">
                    <div class="step-dot"></div>
                    <span class="step-label">Resources &amp; Media</span>
                  </div>
                  <div class="progress-step" :class="{ active: currentStep === 'quiz' }" @click="goToQuizStep">
                    <div class="step-dot"><span v-if="currentStep === 'quiz'" class="step-dot-inner"></span></div>
                    <span class="step-label">Assessment &amp; Quiz</span>
                  </div>
                  <div class="progress-step" :class="{ active: currentStep === 'lesson' }">
                    <div class="step-dot"></div>
                    <span class="step-label">Course Settings</span>
                  </div>
                </div>

                <div class="profile-score">
                  <div class="profile-score-row">
                    <span class="profile-score-label">Profile Score</span>
                    <span class="profile-score-pct">{{ profileScore }}%</span>
                  </div>
                  <div class="score-bar">
                    <div class="score-fill" :style="{ width: profileScore + '%' }"></div>
                  </div>
                </div>
              </div>

              <!-- ═══════════════════════════════════
                   STEP 1 — LESSON INFO
                   ═══════════════════════════════════ -->
              <div class="sections" v-if="currentStep === 'lesson'">

                <!-- Course Information -->
                <div class="section-card">
                  <div class="section-header">
                    <div class="section-icon blue">ℹ️</div>
                    <div class="section-title-group">
                      <div class="section-title">Course Information</div>
                      <div class="section-subtitle">Define the foundational details of your course.</div>
                    </div>
                  </div>
                  <div class="section-body">
                    <div class="form-group">
                      <label class="form-label">Course Title</label>
                      <input v-model="form.title" class="form-input" type="text" placeholder="e.g. Advanced Calculus for Senior High" />
                    </div>
                    <div class="form-row form-group">
                      <div>
                        <label class="form-label">Lesson Type</label>
                        <select v-model="form.type" class="form-select">
                          <option value="text">Text Content</option>
                          <option value="video">Video</option>
                          <option value="file">File/Document</option>
                          
                        </select>
                      </div>
                      <div>
                        <label class="form-label">Subject / Course</label>
                        <select v-model="form.course_id" class="form-select" @change="onCourseSelected">
                          <option value="">Select Subject / Course</option>
                          <option v-for="course in courses" :key="course.id" :value="course.id">
                            {{ course.title }}
                          </option>
                        </select>
                      </div>
                    </div>
                    <!-- Video Type Fields -->
                    <div v-if="form.type === 'video'" class="form-group">
                      <label class="form-label">Video URL <span style="color: #dc2626;">*</span></label>
                      <input v-model="form.video_url" class="form-input" type="url" placeholder="e.g. https://youtube.com/watch?v=..." />
                      <small style="color: #6b7280;">Provide a valid URL to the video (YouTube, Vimeo, etc.)</small>
                    </div>

                    <!-- Text Type Fields -->
                    <div v-if="form.type === 'text'" class="form-group">
                      <label class="form-label">Lesson Content <span style="color: #dc2626;">*</span></label>
                      <textarea v-model="form.content" class="form-textarea" placeholder="Write your lesson content here..." rows="6"></textarea>
                      <small style="color: #6b7280;">{{ form.content.length }}/5000 characters</small>
                    </div>

                    <!-- File Type Fields -->
                    <div v-if="form.type === 'file'" class="form-group">
                      <label class="form-label">Upload Document <span style="color: #dc2626;">*</span></label>
                      <div class="upload-zone" @click="triggerFileInput('lessonFile')">
                        <span class="upload-icon">📄</span>
                        <span class="upload-primary-text">Drop File Here or Click to Upload</span>
                        <span class="upload-sub-text">Supported: PDF, DOC, DOCX, PPT, PPTX, ZIP (Max 50MB)</span>
                        <input ref="lessonFileInput" type="file" @change="onLessonFileChange" 
                          accept=".pdf,.doc,.docx,.ppt,.pptx,.zip" />
                      </div>
                      <div v-if="form.file" style="margin-top: 10px; padding: 10px; background: #f0fdf4; border-radius: 6px; color: #15803d;">
                        ✓ Selected: {{ form.file.name }}
                      </div>
                    </div>
                    <div class="form-row form-group">
                      <div>
                        <label class="form-label">Grade Level</label>
                        <select v-model="form.grade" class="form-select">
                          <option value="">Select Grade</option>
                          <optgroup label="Basic Grades">
                            <option>Basic 1</option>
                            <option>Basic 2</option>
                            <option>Basic 3</option>
                            <option>Basic 4</option>
                            <option>Basic 5</option>
                            <option>Basic 6</option>
                          </optgroup>
                          <optgroup label="Secondary">
                            <option>jSS1</option>
                            <option>jSS2</option>
                            <option>jSS3</option>
                            <option>SS1</option>
                            <option>SS2</option>
                            <option>SS3</option>
                          </optgroup>
                        </select>
                      </div>
                    </div>
                    <div class="form-group">
                      <label class="form-label">Course Description</label>
                      <textarea v-model="form.description" class="form-textarea" placeholder="Write a brief overview of what students will learn..." maxlength="500" rows="4"></textarea>
                      <div class="char-count">{{ form.description.length }}/500 characters</div>
                    </div>
                  </div>
                </div>

              </div><!-- /step lesson -->

              <!-- ═══════════════════════════════════
                   STEP 2 — QUIZ SETUP
                   ═══════════════════════════════════ -->
              <div class="sections" v-else-if="currentStep === 'quiz'">

                <!-- Quiz settings bar -->
                <div class="section-card">
                  <div class="section-header">
                    <div class="section-icon blue">📝</div>
                    <div class="section-title-group">
                      <div class="section-title">Quiz Settings</div>
                      <div class="section-subtitle">Configure time limit, passing score, and behaviour.</div>
                    </div>
                  </div>
                  <div class="section-body">
                    <div class="quiz-settings-row">
                      <div class="quiz-setting-field">
                        <label class="form-label">Time Limit (mins)</label>
                        <input v-model.number="quizSettings.timeLimit" class="form-input" type="number" min="1" max="180" />
                      </div>
                      <div class="quiz-setting-field">
                        <label class="form-label">Passing Score (%)</label>
                        <input v-model.number="quizSettings.passingScore" class="form-input" type="number" min="1" max="100" />
                      </div>
                      <div class="quiz-setting-field shuffle-field">
                        <label class="form-label">Shuffle Questions</label>
                        <input id="shuffleToggle" class="qz-toggle" type="checkbox" v-model="quizSettings.shuffle" />
                        <label for="shuffleToggle" class="toggle-pill-label">{{ quizSettings.shuffle ? 'On' : 'Off' }}</label>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Questions -->
                <div class="section-card">
                  <div class="section-header">
                    <div class="section-icon green">❓</div>
                    <div class="section-title-group">
                      <div class="section-title">Questions <span class="q-count-badge">{{ quizQuestions.length }}</span></div>
                      <div class="section-subtitle">Add questions students will answer after reading the lesson.</div>
                    </div>
                    <div class="section-header-action">
                      <button class="btn-add-module" @click="addQuestion">＋ Add Question</button>
                    </div>
                  </div>

                  <div class="section-body">

                    <!-- Empty state -->
                    <div class="quiz-empty" v-if="quizQuestions.length === 0">
                      <div class="quiz-empty-icon">📋</div>
                      <p>No questions yet. Click <strong>+ Add Question</strong> to get started.</p>
                    </div>

                    <!-- Question cards -->
                    <div
                      v-for="(q, idx) in quizQuestions"
                      :key="q.id"
                      class="q-card"
                      :class="{ 'q-card-active': q.expanded }"
                    >

                      <!-- COLLAPSED -->
                      <div v-if="!q.expanded" class="q-card-collapsed" @click="q.expanded = true">
                        <div class="q-num-sm">{{ idx + 1 }}</div>
                        <div class="q-collapsed-meta">
                          <span class="q-type-pill" :class="q.type">{{ typeLabel(q.type) }}</span>
                          <span class="q-collapsed-pts">• {{ q.points }} pts</span>
                        </div>
                        <div class="q-collapsed-text">{{ q.text || 'Untitled question' }}</div>
                        <div class="q-collapsed-actions" @click.stop>
                          <button class="icon-btn" @click.stop="q.expanded = true">✏️</button>
                          <button class="icon-btn danger" @click.stop="deleteQuestion(idx)">🗑️</button>
                        </div>
                      </div>

                      <!-- EXPANDED -->
                      <div v-else>
                        <div class="q-card-header">
                          <div class="q-num">{{ idx + 1 }}</div>
                          <select class="q-type-select" v-model="q.type" @change="onTypeChange(q)">
                            <option value="multiple-choice">Multiple Choice</option>
                            <option value="true-false">True / False</option>
                            <option value="short-answer">Short Answer</option>
                          </select>
                          <div class="q-pts-wrap">
                            <input class="q-pts-input" type="number" v-model.number="q.points" min="1" max="100" />
                            <span class="q-pts-lbl">pts</span>
                          </div>
                          <div class="q-card-actions">
                            <button class="icon-btn danger" @click="deleteQuestion(idx)">🗑️</button>
                            <button class="icon-btn" @click="q.expanded = false">∧</button>
                          </div>
                        </div>

                        <div class="q-card-body">
                          <label class="form-label">Question Text</label>
                          <textarea class="form-textarea" v-model="q.text" rows="2" placeholder="Enter your question…"></textarea>

                          <!-- Multiple Choice -->
                          <template v-if="q.type === 'multiple-choice'">
                            <label class="form-label" style="margin-top:12px">Answer Options</label>
                            <div class="q-options-list">
                              <div v-for="(opt, oi) in q.options" :key="oi" class="q-option" :class="{ correct: opt.correct }">
                                <div class="q-radio" @click="setCorrect(q, oi)">
                                  <span v-if="opt.correct" class="q-radio-dot"></span>
                                </div>
                                <input class="q-opt-input" type="text" v-model="opt.text" placeholder="Option text…" />
                                <span v-if="opt.correct" class="q-correct-badge">✓ Correct</span>
                                <button v-else class="q-remove-opt" @click="removeOption(q, oi)">✕</button>
                              </div>
                            </div>
                            <button class="dashed-add-row" style="margin-top:8px" @click="addOption(q)">⊕ Add Option</button>
                          </template>

                          <!-- True / False -->
                          <template v-else-if="q.type === 'true-false'">
                            <label class="form-label" style="margin-top:12px">Correct Answer</label>
                            <div class="q-options-list">
                              <div v-for="(opt, oi) in q.options" :key="oi" class="q-option" :class="{ correct: opt.correct }">
                                <div class="q-radio" @click="setCorrect(q, oi)">
                                  <span v-if="opt.correct" class="q-radio-dot"></span>
                                </div>
                                <span class="q-opt-input">{{ opt.text }}</span>
                                <span v-if="opt.correct" class="q-correct-badge">✓ Correct</span>
                              </div>
                            </div>
                          </template>

                          <!-- Short Answer -->
                          <template v-else-if="q.type === 'short-answer'">
                            <label class="form-label" style="margin-top:12px">Model Answer (optional)</label>
                            <input class="form-input" type="text" v-model="q.expectedAnswer" placeholder="Reference answer for grading…" />
                          </template>
                        </div>
                      </div>

                    </div><!-- /q-card -->

                    <!-- Quiz summary footer -->
                    <div class="quiz-summary-footer" v-if="quizQuestions.length > 0">
                      <span>{{ quizQuestions.length }} question{{ quizQuestions.length !== 1 ? 's' : '' }}</span>
                      <span>•</span>
                      <span>{{ totalQuizPoints }} total pts</span>
                      <span>•</span>
                      <span>Passing: {{ quizSettings.passingScore }}%</span>
                    </div>

                  </div>
                </div>

              </div><!-- /step quiz -->

            </div><!-- /two-col -->

          <!-- Bottom Bar -->
          <div class="bottom-bar">
            <div class="auto-saved-note">
              <span class="clock-icon">⏱️</span>
              {{ currentStep === 'lesson' ? 'Fill lesson info, then set the quiz.' : 'Add questions for this lesson.' }}
            </div>
            <div class="bottom-bar-steps">
              <span class="bb-step" :class="{ active: currentStep === 'lesson' }">1 Lesson Info</span>
              <span class="bb-arrow">→</span>
              <span class="bb-step" :class="{ active: currentStep === 'quiz' }">2 Quiz Setup</span>
              <span class="bb-arrow">→</span>
              <span class="bb-step">3 Publish</span>
            </div>
            <button v-if="currentStep === 'lesson'" class="btn-publish-now" @click="goToQuizStep">
              Next: Set Quiz →
            </button>
            <button v-else class="btn-publish-now" @click="submitLesson">
              {{ editLesson ? 'Update Lesson' : 'Publish Lesson' }}
            </button>
          </div>
    </div><!-- /modal-content -->
  </div><!-- /modal-overlay -->
</template>

<script>
import api from '../../../axios.js'
import { submitLessonForm, saveLessonAsDraft, getEmptyForm } from '../../../services/lessonservice.js'
import { saveOrUpdateQuiz, loadQuizByLesson } from '../../../services/quizservice.js'
import { getCourses } from '../../../services/courseservice.js'

export default {
  name: 'TutorCreateLesson',
  props: {
    editLesson: { type: Object, default: null },
    subjects: { type: Array, default: () => [] },
    initialSubject: { type: Object, default: null },
  },
  emits: ['close', 'lesson-created', 'lesson-updated'],

  watch: {
    subjects: {
      immediate: true,
      deep: true,
      handler() {
        // Sync prop changes to local courses
        if (Array.isArray(this.subjects) && this.subjects.length > 0) {
          this.courses = [...this.subjects]
          console.log('[TutorCreateLesson] Synced courses from prop:', this.courses.length)
        }
      },
    },
    initialSubject: {
      immediate: true,
      handler(subject) {
        if (subject && !this.editLesson && !this.$route.query.lessonId) {
          this.applySubjectSelection(subject)
        } else {
          this.syncSubjectSelection()
        }
      },
    },
    editLesson: {
      immediate: true,
      deep: true,
      handler(lesson) {
        if (lesson && lesson.id) {
          // Directly copy all relevant lesson fields to form
          this.form.title = lesson.title || ''
          this.form.category = lesson.subject ? this.toTitleCase(lesson.subject) : ''
          this.form.subject_id = lesson.subject_id || lesson.course_id || ''
          this.form.course_id = lesson.course_id || lesson.subject_id || ''
          this.form.grade = lesson.grade || ''
          this.form.description = lesson.description || ''
          this.form.status = lesson.status || 'PUBLISHED'
          this.form.type = lesson.type || 'text'
          this.form.video_url = lesson.video_url || ''
          this.form.content = lesson.content || ''
          this.form.order = lesson.order || 0
          
          // Store lesson ID for editing
          this.$data._editingLessonId = lesson.id
          
          // Pre-load existing quiz if editing
          if (lesson.quiz && lesson.quiz.length) {
            this.quizQuestions = lesson.quiz.map(q => ({ ...q, expanded: false }))
            console.log('[TutorCreateLesson] Quiz loaded from lesson object:', this.quizQuestions.length, 'questions')
          }
          
          // Trigger subject selection sync
          this.$nextTick(() => this.syncSubjectSelection())
        } else {
          this.resetForm()
        }
      },
    },
  },

  data() {
    return {
      currentStep:  'lesson',   // 'lesson' | 'quiz'
      isSubmitting: false,
      profileScore: 25,

      courses: [], 

      form: {
        title: '',
        category: '',
        subject_id: '',
        course_id: '',
        grade: '',
        description: '',
        type: 'text',
        video_url: '',
        content: '',
        file: null,
        order: 0,
        status: 'PUBLISHED',
      },

      thumbnailFile: null,
      syllabusFile:  null,
      
      _editingLessonId: null,

      // ── Quiz data ─────────────────────────────────
      quizSettings: { timeLimit: 30, passingScore: 70, shuffle: false },
      quizQuestions: [],
      _nextQId: 1,
    }
  },

  mounted() {
    this.loadSubjects()
    this.loadLessonFromRoute()
  },

  methods: {
    async loadLessonFromRoute() {
      const lessonId = this.$route.query.lessonId
      if (lessonId && !this.editLesson) {
        // Fetch the lesson details from backend
        try {
          console.log(`[TutorCreateLesson] Loading lesson ${lessonId} from backend...`)
          const response = await api.get(`/tutor/lessons/${lessonId}`)
          const lesson = response?.data?.lesson || response?.data?.data || response?.data
          
          if (lesson) {
            // Directly populate the form with the loaded lesson
            this.form.title = lesson.title || ''
            this.form.category = lesson.subject ? this.toTitleCase(lesson.subject) : ''
            this.form.subject_id = lesson.subject_id || lesson.course_id || ''
            this.form.course_id = lesson.course_id || lesson.subject_id || ''
            this.form.grade = lesson.grade || ''
            this.form.description = lesson.description || ''
            this.form.status = lesson.status || 'PUBLISHED'
            this.form.type = lesson.type || 'text'
            this.form.video_url = lesson.video_url || ''
            this.form.content = lesson.content || ''
            this.form.order = lesson.order || 0
            
            // Store lesson ID for editing
            this.$data._editingLessonId = lesson.id
            
            // Pre-load existing quiz if available (handle object or array shape)
            let questions = []
            if (lesson.quiz) {
              if (Array.isArray(lesson.quiz)) questions = lesson.quiz
              else if (lesson.quiz.questions && Array.isArray(lesson.quiz.questions)) questions = lesson.quiz.questions
            }

            if (questions.length) {
              this.quizQuestions = questions.map(q => ({ ...q, expanded: false }))
              console.log('[TutorCreateLesson] Quiz loaded from lesson:', this.quizQuestions.length, 'questions')
            }
            
            console.log(`[TutorCreateLesson] ✓ Lesson loaded and form populated:`, lesson)
            this.$nextTick(() => this.syncSubjectSelection())
          }
        } catch (error) {
          console.error(`[TutorCreateLesson] Error loading lesson ${lessonId}:`, error)
          alert(`Unable to load lesson details. Please try again.`)
        }
      }
    },

    // ── Navigation ──────────────────────────────────
    goBack() {
      this.$router.back()
    },

    // ── Data Loading ────────────────────────────────
    async loadSubjects() {
      try {
        console.log('[TutorCreateLesson] Loading courses...')
        const result = await getCourses()
        console.log(result, 200)
        
        if (result.success) {
          this.courses = result.data  // Use this.courses NOT this.subjects
          console.log('[TutorCreateLesson] ✓ Courses loaded:', this.courses.length, 'courses from', result.endpoint)
          
          // Auto-select first course if only one
          if (this.courses.length === 1 && !this.editLesson) {
            this.form.course_id = this.courses[0].id
            console.log('[TutorCreateLesson] Auto-selected single course:', this.form.course_id)
          }
        } else {
          console.error('[TutorCreateLesson] Error loading courses:', result.error)
          this.courses = []
        }
      } catch (error) {
        console.error('[TutorCreateLesson] Fatal error loading subjects:', error)
        this.courses = []
      }
    },

    // ── Helpers ──────────────────────────────────────
    toTitleCase(str) {
      return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
    },
    getSubjectValue(subject) {
      // Return the course ID - this is what we need for course_id field
      const value = subject?.id || subject?.course_id || subject?.subject_id || ''
      return String(value)
    },
    getSubjectLabel(subject) {
      // Return the course name for display
      return subject?.title || subject?.name || subject?.course_name || subject?.subject_name || 'Untitled Course'
    },
    resetForm() {
      this.form = {
        title: '',
        category: '',
        subject_id: '',
        course_id: '',
        grade: '',
        description: '',
        type: 'text',
        video_url: '',
        content: '',
        file: null,
        order: 0,
        status: 'PUBLISHED',
      }
      this.quizQuestions = []
      this.currentStep = 'lesson'
    },
    applySubjectSelection(subject) {
      if (!subject) return
      const courseId = subject.id || subject.course_id
      const courseName = subject.title || subject.name
      this.form.course_id = courseId
      this.form.subject_id = courseId  // Keep subject_id in sync
      this.form.category = courseName
      console.log('[TutorCreateLesson] Applied subject selection:', { courseId, courseName })
    },
    syncSubjectSelection() {
      if (!Array.isArray(this.courses) || !this.courses.length) return

      // Check if current course_id exists in courses
      const currentValue = String(this.form.course_id || '').trim()
      if (currentValue) {
        const exists = this.courses.some((course) => String(course.id).trim() === currentValue)
        if (exists) {
          console.log('[TutorCreateLesson] Current course selection is valid:', currentValue)
          return
        }
      }

      // Apply initial subject if provided
      if (this.initialSubject) {
        this.applySubjectSelection(this.initialSubject)
        return
      }

      // Auto-select first course if no selection and not editing
      if (!this.editLesson && this.courses.length === 1) {
        const firstCourse = this.courses[0]
        this.form.course_id = firstCourse.id
        this.form.subject_id = firstCourse.id
        this.form.category = firstCourse.title
        console.log('[TutorCreateLesson] Auto-selected first course:', this.form.course_id)
      }
    },
    findSubjectId(subjectValue) {
      if (!subjectValue) return ''
      const normalized = String(subjectValue).trim().toLowerCase()
      const match = this.courses.find((course) => {
        const name = String(course.title || course.name).trim().toLowerCase()
        return name === normalized || name.includes(normalized)
      })
      return match ? match.id : ''
    },
    typeLabel(type) {
      return { 'multiple-choice': 'Multiple Choice', 'true-false': 'True / False', 'short-answer': 'Short Answer' }[type] || type
    },

    // ── Step navigation ───────────────────────────────
    onCourseSelected() {
      // When user selects a course, also update subject_id to keep them in sync
      this.form.subject_id = this.form.course_id
      const selected = this.courses.find(c => c.id === this.form.course_id)
      if (selected) {
        this.form.category = selected.title
        console.log('[TutorCreateLesson] Course selected:', { courseId: this.form.course_id, name: selected.title })
      }
    },
    goToQuizStep() {
      if (!this.form.title.trim()) {
        alert('Please enter a lesson title before setting the quiz.')
        return
      }
      this.currentStep = 'quiz'
    },

    // ── Submit ────────────────────────────────────────
    async submitLesson() {
      // Validate required fields based on type
      if (!this.form.title.trim()) {
        alert('Please enter a lesson title.')
        return
      }

      if (!this.form.subject_id && !this.form.course_id) {
        alert('Please select a subject/course.')
        return
      }

      if (this.form.type === 'video' && !this.form.video_url.trim()) {
        alert('Please enter a video URL.')
        return
      }

      if (this.form.type === 'text' && !this.form.content.trim()) {
        alert('Please write lesson content.')
        return
      }

      if (this.form.type === 'file' && !this.form.file && !this.editLesson) {
        alert('Please upload a file.')
        return
      }

      this.isSubmitting = true

      try {
        const selectedSubject = this.courses.find(
          (course) => String(course.id) === String(this.form.course_id)
        ) || null

        // Determine if this is an edit operation
        const lessonIdFromRoute = this.$route.query.lessonId
        const editingLessonId = this.editLesson?.id || this.$data._editingLessonId || lessonIdFromRoute || null

        const result = await submitLessonForm(
          this.form,
          [],
          {},
          selectedSubject,
          editingLessonId
        )

        if (result.success) {
          // Get the lesson ID from response
          const lessonId = result.data?.id || this.editLesson?.id
          
          // Save/update quiz if questions exist
          if (lessonId && this.quizQuestions.length > 0) {
            console.log('[TutorCreateLesson] Saving quiz for lesson:', lessonId)
            const quizResult = await saveOrUpdateQuiz(
              this.quizQuestions,
              this.quizSettings,
              lessonId
            )

            if (!quizResult.success) {
              console.error('[TutorCreateLesson] ✗ Quiz save failed:', quizResult.error)
              alert(`Lesson saved but quiz failed to save: ${quizResult.error}`)
              this.isSubmitting = false
              return  // Stop here - don't close modal until quiz is saved
            } else {
              console.log('[TutorCreateLesson] ✓ Quiz saved successfully')
            }
          }

          // ✅ Emit event and close modal ONLY after both lesson and quiz are saved
          const isEditMode = this.editLesson || this.$route.query.lessonId || this.$data._editingLessonId
          const eventName = isEditMode ? 'lesson-updated' : 'lesson-created'
          
          console.log('[TutorCreateLesson] ✓ Publishing complete. Emitting:', eventName)
          this.$emit(eventName, result.data)
          console.log('[TutorCreateLesson] ✓ Closing modal/navigating back after successful publish')
          
          // If using router (not modal), navigate back
          if (this.$route.query.lessonId) {
            console.log('[TutorCreateLesson] ✓ Using router navigation (edit mode)')
            this.$router.back()
          } else {
            console.log('[TutorCreateLesson] ✓ Emitting close event (modal mode)')
            this.$emit('close')
          }
        } else {
          alert(result.error)
        }
      } catch (error) {
        console.error('[TutorCreateLesson] Submit error:', error)
        alert(error?.response?.data?.message || error?.message || 'Unable to save lesson.')
      } finally {
        this.isSubmitting = false
      }
    },

    saveAsDraft() {
      if (!this.form.title.trim()) {
        alert('Please enter a lesson title before saving as draft.')
        return
      }

      if (!this.form.course_id) {
        alert('Please select a subject/course before saving as draft.')
        return
      }

      this.isSubmitting = true

      const selectedCourse = this.courses.find(
        (course) => String(course.id) === String(this.form.course_id)
      ) || null

      // Determine if this is an edit operation
      const lessonIdFromRoute = this.$route.query.lessonId
      const editingLessonId = this.editLesson?.id || this.$data._editingLessonId || lessonIdFromRoute || null

      saveLessonAsDraft(
        this.form,
        [],
        {},
        selectedCourse,
        editingLessonId
      )
        .then(async (result) => {
          if (result.success) {
            // Get the lesson ID from response
            const lessonId = result.data?.id || this.editLesson?.id
            
            // Save/update quiz if questions exist - FOR DRAFT, DON'T REQUIRE SUCCESS
            if (lessonId && this.quizQuestions.length > 0) {
              console.log('[TutorCreateLesson] Saving quiz with draft for lesson:', lessonId)
              const quizResult = await saveOrUpdateQuiz(
                this.quizQuestions,
                this.quizSettings,
                lessonId
              )

              if (!quizResult.success) {
                console.warn('[TutorCreateLesson] Quiz save warning (draft):', quizResult.error)
                // Don't fail the draft save - quiz is secondary
              } else {
                console.log('[TutorCreateLesson] ✓ Quiz saved successfully with draft')
              }
            }

            // ✅ Emit event and close modal after draft + optional quiz save
            const isEditMode = this.editLesson || this.$route.query.lessonId || this.$data._editingLessonId
            const eventName = isEditMode ? 'lesson-updated' : 'lesson-created'
            
            console.log('[TutorCreateLesson] ✓ Draft save complete. Emitting:', eventName)
            this.$emit(eventName, result.data)
            console.log('[TutorCreateLesson] ✓ Closing modal/navigating back after draft save')
            
            // If using router (not modal), navigate back
            if (this.$route.query.lessonId) {
              console.log('[TutorCreateLesson] ✓ Using router navigation (edit mode)')
              this.$router.back()
            } else {
              console.log('[TutorCreateLesson] ✓ Emitting close event (modal mode)')
              this.$emit('close')
            }
          } else {
            alert(result.error || 'Unable to save as draft')
          }
        })
        .catch((error) => {
          console.error('[SaveAsDraft Error]', error)
          alert(error?.response?.data?.message || error?.message || 'Unable to save lesson as draft. Please try again.')
        })
        .finally(() => {
          this.isSubmitting = false
        })
    },

    // ── File uploads ──────────────────────────────────
    triggerFileInput(type) {
      if (type === 'lessonFile') {
        this.$refs.lessonFileInput?.click()
      }
    },
    onLessonFileChange(e) {
      const file = e.target.files[0]
      if (file) {
        // Validate file size (50MB max)
        const maxSize = 50 * 1024 * 1024 // 50MB
        if (file.size > maxSize) {
          alert('File size exceeds 50MB limit. Please choose a smaller file.')
          this.form.file = null
          return
        }
        this.form.file = file
      }
    },

    // ── Quiz loading ──────────────────────────────────
    async loadQuizForLesson(lessonId) {
      try {
        console.log(`[TutorCreateLesson] Loading quiz for lesson ${lessonId}`)
        const result = await loadQuizByLesson(lessonId)
        
        if (result.success && result.data) {
          // Populate quiz data from backend
          this.quizSettings = result.data.settings || { timeLimit: 30, passingScore: 70, shuffle: false }
          this.quizQuestions = (result.data.questions || []).map(q => ({ ...q, expanded: false }))
          console.log(`[TutorCreateLesson] Quiz loaded: ${this.quizQuestions.length} questions`)
        } else {
          console.log(`[TutorCreateLesson] No quiz found for this lesson`)
          // No quiz yet - keep empty state
        }
      } catch (error) {
        console.error(`[TutorCreateLesson] Error loading quiz:`, error)
        // Don't fail - just keep empty quiz state
      }
    },

    // ── Quiz methods ──────────────────────────────────
    addQuestion() {
      const newQuestion = {
        id: this._nextQId++,
        type: 'multiple-choice',
        points: 5,
        text: '',
        expanded: true,
        options: [
          { text: '', correct: false },
          { text: '', correct: false },
          { text: '', correct: false },
        ],
        expectedAnswer: '',
      }
      this.quizQuestions.push(newQuestion)
    },

    deleteQuestion(index) {
      if (confirm('Delete this question?')) {
        this.quizQuestions.splice(index, 1)
      }
    },

    setCorrect(question, optionIndex) {
      question.options.forEach((opt, idx) => {
        opt.correct = idx === optionIndex
      })
    },

    removeOption(question, optionIndex) {
      if (question.options.length > 2) {
        question.options.splice(optionIndex, 1)
      } else {
        alert('A question must have at least 2 options.')
      }
    },

    addOption(question) {
      question.options.push({ text: '', correct: false })
    },

    onTypeChange(question) {
      if (question.type === 'multiple-choice') {
        question.options = [
          { text: '', correct: false },
          { text: '', correct: false },
          { text: '', correct: false },
        ]
      } else if (question.type === 'true-false') {
        question.options = [
          { text: 'True', correct: false },
          { text: 'False', correct: false },
        ]
      } else if (question.type === 'short-answer') {
        question.options = []
      }
    },
  },

  computed: {
    totalQuizPoints() {
      return this.quizQuestions.reduce((s, q) => s + (q.points || 0), 0)
    },
  },
}
</script>

<style src="./TutorCreateSubject.css" scoped></style>
<style scoped>
/* ── Quiz step extras ── */
.quiz-settings-row {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
  align-items: flex-end;
}
.quiz-setting-field {
  flex: 1;
  min-width: 120px;
}
.shuffle-field {
  display: flex;
  align-items: center;
  gap: 10px;
}
.toggle-pill-label {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  cursor: pointer;
}
.qz-toggle {
  width: 42px; height: 24px;
  appearance: none;
  background: #d1d5db;
  border-radius: 12px;
  cursor: pointer;
  position: relative;
  outline: none;
  transition: background 0.2s;
  flex-shrink: 0;
}
.qz-toggle::after {
  content: '';
  position: absolute;
  top: 4px; left: 4px;
  width: 16px; height: 16px;
  background: #fff;
  border-radius: 50%;
  transition: transform 0.2s;
  box-shadow: 0 1px 3px rgba(0,0,0,0.2);
}
.qz-toggle:checked { background: #2563eb; }
.qz-toggle:checked::after { transform: translateX(18px); }

/* Question count badge */
.q-count-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px; height: 22px;
  background: #2563eb;
  color: #fff;
  border-radius: 50%;
  font-size: 11px;
  font-weight: 700;
  margin-left: 6px;
  vertical-align: middle;
}

/* Empty state */
.quiz-empty {
  text-align: center;
  padding: 32px 20px;
  color: #9ca3af;
}
.quiz-empty-icon { font-size: 36px; margin-bottom: 10px; }
.quiz-empty p    { font-size: 14px; }

/* Question card */
.q-card {
  background: #f9fafb;
  border: 1.5px solid #e4e7ec;
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 10px;
  transition: border-color 0.15s;
}
.q-card-active { border-color: #2563eb; }

/* Collapsed */
.q-card-collapsed {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  cursor: pointer;
  transition: background 0.12s;
}
.q-card-collapsed:hover { background: #f0f2f5; }

.q-num-sm {
  width: 26px; height: 26px;
  background: #e4e7ec; color: #5a6173;
  border-radius: 6px;
  display: flex; align-items: center; justify-content: center;
  font-size: 12px; font-weight: 700; flex-shrink: 0;
}

.q-collapsed-meta {
  display: flex; align-items: center; gap: 8px;
}
.q-type-pill {
  display: inline-flex; align-items: center;
  padding: 2px 8px; border-radius: 4px;
  font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.4px;
  background: #f3f4f6; color: #374151;
}
.q-type-pill.true-false   { background: #fef3c7; color: #92400e; }
.q-type-pill.short-answer { background: #ede9fe; color: #5b21b6; }

.q-collapsed-pts { font-size: 12px; color: #6b7280; }

.q-collapsed-text {
  flex: 1; font-size: 13px; font-weight: 500; color: #1a1d23;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  min-width: 0;
}

.q-collapsed-actions { display: flex; gap: 4px; flex-shrink: 0; }

/* Expanded header */
.q-card-header {
  display: flex; align-items: center; gap: 10px;
  padding: 12px 16px;
  border-bottom: 1px solid #e4e7ec;
  background: #fff;
}

.q-num {
  width: 28px; height: 28px;
  background: #2563eb; color: #fff;
  border-radius: 6px;
  display: flex; align-items: center; justify-content: center;
  font-size: 13px; font-weight: 700; flex-shrink: 0;
}

.q-type-select {
  padding: 6px 10px;
  border: 1.5px solid #e4e7ec; border-radius: 6px;
  font-size: 12px; font-weight: 600; color: #374151;
  outline: none; cursor: pointer;
  transition: border-color 0.15s;
}
.q-type-select:focus { border-color: #2563eb; }

.q-pts-wrap { display: flex; align-items: center; gap: 5px; margin-left: auto; }
.q-pts-input {
  width: 52px; padding: 5px 8px;
  border: 1.5px solid #e4e7ec; border-radius: 6px;
  font-size: 13px; font-weight: 700; color: #1a1d23;
  text-align: center; outline: none;
  transition: border-color 0.15s;
}
.q-pts-input:focus { border-color: #2563eb; }
.q-pts-lbl { font-size: 11px; color: #9ca3af; font-weight: 600; }

.q-card-actions { display: flex; gap: 4px; }

/* Expanded body */
.q-card-body { padding: 14px 16px; background: #fff; }

/* Options */
.q-options-list { display: flex; flex-direction: column; gap: 8px; }

.q-option {
  display: flex; align-items: center; gap: 10px;
  padding: 9px 12px;
  border: 1.5px solid #e4e7ec; border-radius: 8px;
  transition: border-color 0.15s;
}
.q-option.correct { border-color: #16a34a; background: #f0fdf4; }

.q-radio {
  width: 18px; height: 18px; border-radius: 50%;
  border: 2px solid #d1d5db; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; transition: border-color 0.12s;
}
.q-option.correct .q-radio { border-color: #16a34a; background: #16a34a; }
.q-radio-dot { width: 8px; height: 8px; border-radius: 50%; background: #fff; }

.q-opt-input {
  flex: 1; border: none; outline: none;
  font-size: 13px; color: #1a1d23; background: transparent;
  font-weight: 500;
}
.q-option.correct .q-opt-input { color: #15803d; }

.q-correct-badge { font-size: 10px; font-weight: 700; color: #16a34a; white-space: nowrap; }

.q-remove-opt {
  background: none; border: none; color: #d1d5db; font-size: 13px; cursor: pointer;
  transition: color 0.12s;
}
.q-remove-opt:hover { color: #ef4444; }

/* Quiz summary footer */
.quiz-summary-footer {
  display: flex; align-items: center; gap: 10px;
  padding: 12px 16px;
  background: #f5f6fa; border-top: 1px solid #e4e7ec;
  font-size: 12px; font-weight: 600; color: #6b7280;
  border-radius: 0 0 10px 10px;
  margin-top: 4px;
}

/* Bottom bar step indicator */
.bottom-bar-steps {
  display: flex; align-items: center; gap: 8px;
  font-size: 12px; font-weight: 600;
}
.bb-step { color: #9ca3af; }
.bb-step.active { color: #2563eb; }
.bb-arrow { color: #d1d5db; }
</style>
