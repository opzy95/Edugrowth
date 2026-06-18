<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content" @click.stop>
      <div class="app-shell">

        <!-- ===== LEFT SIDEBAR ===== -->
        <aside class="sidebar">
          <div class="sidebar-brand">
            <div class="brand-name">TutorPortal</div>
            <div class="brand-sub">Academic Excellence</div>
          </div>

          <ul class="sidebar-nav">
            <li v-for="item in navItems" :key="item.label" :class="{ active: item.active }">
              <a href="#" @click.prevent="setNav(item)">
                <span class="nav-icon">{{ item.icon }}</span>
                {{ item.label }}
              </a>
            </li>
          </ul>

          <div class="sidebar-bottom">
            <div class="sidebar-links">
              <a href="#"><span class="nav-icon">⚙️</span> Settings</a>
              <a href="#"><span class="nav-icon">💬</span> Support</a>
            </div>
          </div>
        </aside>

        <!-- ===== MAIN AREA ===== -->
        <div class="main-area">

          <!-- Topbar -->
          <header class="topbar">
            <span class="topbar-brand">EduGrowth</span>
            <div class="topbar-search">
              <span class="search-icon">🔍</span>
              <input v-model="searchQuery" type="text" placeholder="Search courses, students..." />
            </div>
            <div class="topbar-actions">
              <button class="topbar-icon-btn" title="Notifications">🔔</button>
              <button class="topbar-icon-btn" title="Help">❓</button>
              <div class="avatar">JD</div>
            </div>
          </header>

          <!-- Content -->
          <div class="content-wrapper">

            <!-- Breadcrumb -->
            <nav class="breadcrumb">
              <a href="#">Dashboard</a>
              <span class="sep">›</span>
              <a href="#">Lessons</a>
              <span class="sep">›</span>
              <span class="crumb-current">{{ currentStep === 'lesson' ? (editLesson ? 'Edit Lesson' : 'Create Lesson') : 'Set Quiz' }}</span>
            </nav>

            <!-- Page Header -->
            <div class="page-header">
              <h1>{{ currentStep === 'lesson' ? (editLesson ? 'Edit Lesson' : 'Create New Lesson') : 'Set Quiz for This Lesson' }}</h1>
              <div class="page-header-actions">
                <button class="btn-close" @click="$emit('close')">✕ Cancel</button>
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
                  {{ editLesson ? 'Update Lesson' : 'Publish Lesson' }}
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
                        <label class="form-label">Subject Category</label>
                        <select v-model="form.category" class="form-select">
                          <option value="">Select Category</option>
                          <option>Mathematics</option>
                          <option>Science</option>
                          <option>English</option>
                          <option>History</option>
                          <option>Computer Science</option>
                          <option>Physics</option>
                          <option>Chemistry</option>
                          <option>Biology</option>
                          <option>Geography</option>
                        </select>
                      </div>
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
                            <option>GSS1</option>
                            <option>GSS2</option>
                            <option>GSS3</option>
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

                <!-- Curriculum Planning -->
                <!-- <div class="section-card">
                  <div class="section-header">
                    <div class="section-icon green">📋</div>
                    <div class="section-title-group">
                      <div class="section-title">Curriculum Planning</div>
                      <div class="section-subtitle">Organize your teaching materials into logical modules.</div>
                    </div>
                    <div class="section-header-action">
                      <button class="btn-add-module" @click="addModule">＋ Add Module</button>
                    </div>
                  </div>
                  <div class="section-body">
                    <div v-for="(mod, mi) in modules" :key="mod.id" class="module-card" :style="{ marginBottom: mi < modules.length - 1 ? '12px' : '0' }">
                      <div class="module-header">
                        <span class="drag-handle">⠿</span>
                        <span class="module-label"><span>Module {{ mi + 1 }}:</span> {{ mod.title }}</span>
                        <div class="module-header-actions">
                          <button class="icon-btn danger" @click="deleteModule(mi)">🗑️</button>
                          <button class="icon-btn" @click="mod.expanded = !mod.expanded">{{ mod.expanded ? '∧' : '∨' }}</button>
                        </div>
                      </div>
                      <template v-if="mod.expanded">
                        <div v-for="(lesson, li) in mod.lessons" :key="li" class="lesson-row">
                          <span class="lesson-icon">{{ lesson.type === 'Video' ? '▷' : '📄' }}</span>
                          <span class="lesson-title">{{ lesson.title }}</span>
                          <span class="lesson-type-badge">{{ lesson.type }}</span>
                          <button class="icon-btn" title="More options">⋮</button>
                        </div>
                        <button class="dashed-add-row" @click="addLessonItem(mod)">⊕ Add Lesson</button>
                      </template>
                    </div>
                  </div>
                </div> -->

                <!-- Resource Management -->
                <div class="section-card">
                  <div class="section-header">
                    <div class="section-icon orange">☁️</div>
                    <div class="section-title-group">
                      <div class="section-title">Resource Management</div>
                      <div class="section-subtitle">Upload essential documents and brand your course.</div>
                    </div>
                  </div>
                  <div class="section-body">
                    <div class="resource-grid">
                      <div>
                        <div class="resource-group-label">Featured Course Image</div>
                        <div class="upload-zone" @click="triggerFileInput('thumbnail')">
                          <span class="upload-icon">🖼️</span>
                          <span class="upload-primary-text">Upload Thumbnail</span>
                          <span class="upload-sub-text">Recommended: 1280 × 720px</span>
                          <input ref="thumbnailInput" type="file" accept="image/*" @change="onThumbnailChange" />
                        </div>
                      </div>
                      <div>
                        <div class="resource-group-label">Course Syllabus</div>
                        <div class="upload-zone">
                          <span class="upload-icon">📄</span>
                          <span class="upload-primary-text">Drop Syllabus Here</span>
                          <span class="upload-sub-text">Supported: PDF, DOCX (Max 25MB)</span>
                          <button class="btn-choose-file" @click.stop="triggerFileInput('syllabus')">Choose File</button>
                          <input ref="syllabusInput" type="file" accept=".pdf,.docx" @change="onSyllabusChange" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Course Settings -->
                <div class="section-card">
                  <div class="section-header">
                    <div class="section-icon purple">⚙️</div>
                    <div class="section-title-group">
                      <div class="section-title">Course Settings</div>
                      <div class="section-subtitle">Manage visibility, pricing, and enrollment rules.</div>
                    </div>
                  </div>
                  <div class="section-body">
                    <div class="settings-grid">
                      <div>
                        <div class="settings-group-label">Pricing Model</div>
                        <div class="radio-option" :class="{ selected: settings.pricing === 'free' }" @click="settings.pricing = 'free'">
                          <div class="radio-circle"><span v-if="settings.pricing === 'free'" class="radio-dot"></span></div>
                          <span class="radio-label">Free Course</span>
                        </div>
                        <div class="radio-option" :class="{ selected: settings.pricing === 'paid' }" @click="settings.pricing = 'paid'">
                          <div class="radio-circle"><span v-if="settings.pricing === 'paid'" class="radio-dot"></span></div>
                          <span class="radio-label">Paid Course</span>
                        </div>
                        <div v-if="settings.pricing === 'paid'" class="price-input-wrap">
                          <span class="price-symbol">$</span>
                          <input v-model="settings.price" class="price-input" type="number" min="0" step="0.01" placeholder="0.00" />
                        </div>
                      </div>
                      <div>
                        <div class="settings-group-label">Visibility</div>
                        <div class="radio-option" :class="{ selected: settings.visibility === 'private' }" @click="settings.visibility = 'private'">
                          <div class="radio-circle"><span v-if="settings.visibility === 'private'" class="radio-dot"></span></div>
                          <span class="radio-label">Private (Draft)</span>
                        </div>
                        <div class="radio-option" :class="{ selected: settings.visibility === 'public' }" @click="settings.visibility = 'public'">
                          <div class="radio-circle"><span v-if="settings.visibility === 'public'" class="radio-dot"></span></div>
                          <span class="radio-label">Public (Live)</span>
                        </div>
                      </div>
                      <div>
                        <div class="settings-group-label">Enrollment Type</div>
                        <select v-model="settings.enrollment" class="enrollment-select">
                          <option>Open Enrollment</option>
                          <option>By Invitation</option>
                          <option>Approval Required</option>
                        </select>
                        <div class="enrollment-hint">Controls how students can join your course sessions.</div>
                      </div>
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
          </div><!-- /content-wrapper -->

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

        </div><!-- /main-area -->
      </div><!-- /app-shell -->
    </div><!-- /modal-content -->
  </div><!-- /modal-overlay -->
</template>

<script>
export default {
  name: 'TutorCreateLesson',
  props: {
    editLesson: { type: Object, default: null },
  },
  emits: ['close', 'lesson-created', 'lesson-updated'],

  watch: {
    editLesson: {
      immediate: true,
      handler(lesson) {
        if (lesson) {
          this.form.title       = lesson.title       || ''
          this.form.category    = lesson.subject ? this.toTitleCase(lesson.subject) : ''
          this.form.grade       = lesson.grade        || ''
          this.form.description = lesson.description  || ''
          this.form.status      = lesson.status       || 'PUBLISHED'
          // Pre-load existing quiz if editing
          if (lesson.quiz && lesson.quiz.length) {
            this.quizQuestions = lesson.quiz.map(q => ({ ...q, expanded: false }))
          }
        } else {
          this.resetForm()
        }
      },
    },
  },

  data() {
    return {
      currentStep:  'lesson',   // 'lesson' | 'quiz'
      searchQuery:  '',

      navItems: [
        { label: 'Dashboard',   icon: '⊞',  active: false },
        { label: 'My Subjects', icon: '📋', active: true  },
        { label: 'Lessons',     icon: '📅', active: false },
        { label: 'Discussions', icon: '💬', active: false },
        { label: 'Quizzes',     icon: '📝', active: false },
      ],

      profileScore: 25,

      form: {
        title: '', category: '', grade: '', description: '', status: 'PUBLISHED',
      },

      modules: [
        {
          id: 1, title: 'Introduction to Linear Algebra', expanded: true,
          lessons: [
            { title: 'Lesson 1: Vector Spaces Fundamentals', type: 'Video' },
            { title: 'Reading: Historical Context of Algebra', type: 'PDF' },
          ],
        },
      ],
      _nextModuleId: 2,

      settings: {
        pricing: 'paid', price: 49.99, visibility: 'private', enrollment: 'Open Enrollment',
      },

      thumbnailFile: null,
      syllabusFile:  null,

      // ── Quiz data ─────────────────────────────────
      quizSettings: { timeLimit: 30, passingScore: 70, shuffle: false },
      quizQuestions: [],
      _nextQId: 1,
    }
  },

  computed: {
    totalQuizPoints() {
      return this.quizQuestions.reduce((s, q) => s + (q.points || 0), 0)
    },
  },

  methods: {
    // ── Helpers ──────────────────────────────────────
    toTitleCase(str) {
      return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
    },
    resetForm() {
      this.form = { title: '', category: '', grade: '', description: '', status: 'PUBLISHED' }
      this.quizQuestions = []
      this.currentStep = 'lesson'
    },
    typeLabel(type) {
      return { 'multiple-choice': 'Multiple Choice', 'true-false': 'True / False', 'short-answer': 'Short Answer' }[type] || type
    },

    // ── Step navigation ───────────────────────────────
    goToQuizStep() {
      if (!this.form.title.trim()) {
        alert('Please enter a lesson title before setting the quiz.')
        return
      }
      this.currentStep = 'quiz'
    },

    // ── Submit ────────────────────────────────────────
    submitLesson() {
      if (!this.form.title.trim()) {
        alert('Please enter a lesson title before saving.')
        return
      }
      const lesson = {
        id:          this.editLesson ? this.editLesson.id : Date.now(),
        title:       this.form.title.trim(),
        subject:     this.form.category ? this.form.category.toUpperCase() : 'GENERAL',
        grade:       this.form.grade,
        description: this.form.description,
        date:        this.editLesson
                       ? this.editLesson.date
                       : new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        students:    this.editLesson ? this.editLesson.students : 0,
        status:      this.form.status || 'PUBLISHED',
        quiz:        this.quizQuestions.map(q => ({ ...q, expanded: false })),
        quizSettings: { ...this.quizSettings },
      }
      this.$emit(this.editLesson ? 'lesson-updated' : 'lesson-created', lesson)
      this.$emit('close')
    },

    saveAsDraft() {
      if (!this.form.title.trim()) {
        alert('Please enter a lesson title before saving as draft.')
        return
      }
      this.form.status = 'DRAFT'
      this.submitLesson()
    },

    // ── Nav ───────────────────────────────────────────
    setNav(item) {
      this.navItems.forEach(n => (n.active = false))
      item.active = true
    },

    // ── Modules ───────────────────────────────────────
    addModule() {
      this.modules.push({ id: this._nextModuleId++, title: 'New Module', expanded: true, lessons: [] })
    },
    deleteModule(i) { this.modules.splice(i, 1) },
    addLessonItem(mod) {
      mod.lessons.push({ title: `Lesson ${mod.lessons.length + 1}: New Lesson`, type: 'Video' })
    },

    // ── File uploads ──────────────────────────────────
    triggerFileInput(type) {
      this.$refs[type === 'thumbnail' ? 'thumbnailInput' : 'syllabusInput'].click()
    },
    onThumbnailChange(e) {
      this.thumbnailFile = e.target.files[0] || null
      if (this.thumbnailFile) this.profileScore = Math.min(this.profileScore + 10, 100)
    },
    onSyllabusChange(e) {
      this.syllabusFile = e.target.files[0] || null
      if (this.syllabusFile) this.profileScore = Math.min(this.profileScore + 10, 100)
    },

    // ── Quiz questions ────────────────────────────────
    addQuestion() {
      this.quizQuestions.push({
        id: this._nextQId++,
        type: 'multiple-choice',
        points: 5,
        text: '',
        expanded: true,
        options: [
          { text: 'Option A', correct: true  },
          { text: 'Option B', correct: false },
        ],
        expectedAnswer: '',
      })
    },
    deleteQuestion(i) { this.quizQuestions.splice(i, 1) },
    setCorrect(q, oi) { q.options.forEach((o, i) => (o.correct = i === oi)) },
    addOption(q) { q.options.push({ text: 'New option', correct: false }) },
    removeOption(q, i) { q.options.splice(i, 1) },
    onTypeChange(q) {
      if (q.type === 'true-false') {
        q.options = [{ text: 'True', correct: true }, { text: 'False', correct: false }]
      } else if (q.type === 'multiple-choice') {
        q.options = [{ text: 'Option A', correct: true }, { text: 'Option B', correct: false }]
      } else {
        q.options = []
      }
    },

    previewCourse() { alert('Opening course preview...') },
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
