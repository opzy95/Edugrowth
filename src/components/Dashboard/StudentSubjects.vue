<template>
  <div class="subjects-dashboard">
    <aside class="subjects-sidebar" :class="{ 'subjects-sidebar-open': sidebarOpen }">
      <div class="subjects-brand">
        <h1>EduGrowth</h1>
        <p>Learning Portal</p>
      </div>

      <nav class="subjects-nav" aria-label="Student navigation">
        <router-link class="subjects-nav-item" to="/student">
          <span class="subjects-nav-icon">#</span>Dashboard
        </router-link>
        <router-link class="subjects-nav-item subjects-nav-active" to="/student/subjects">
          <span class="subjects-nav-icon">[]</span>Subjects
        </router-link>
        <router-link class="subjects-nav-item" to="/student/discussions">
          <span class="subjects-nav-icon">[]</span>Discussions
        </router-link>
        <router-link class="subjects-nav-item" to="/student/profile">
          <span class="subjects-nav-icon">[]</span>Profile
        </router-link>
      </nav>

      <div class="subjects-sidebar-footer">
        <router-link to="/login" class="subjects-nav-item">
          <span class="subjects-nav-icon">-&gt;</span>Logout
        </router-link>
      </div>
    </aside>

    <div v-if="sidebarOpen" class="subjects-sidebar-backdrop" @click="sidebarOpen = false"></div>

    <main class="subjects-main">
      <header class="subjects-topbar">
        <button class="subjects-menu-btn" type="button" aria-label="Open student navigation" @click="sidebarOpen = true">
          <span></span><span></span><span></span>
        </button>
        <label class="subjects-search" for="subject-search">
          <span aria-hidden="true">Q</span>
          <input id="subject-search" v-model="searchQuery" type="search" placeholder="Search subjects or topics..." />
        </label>
        <div class="subjects-profile">
          <button type="button" aria-label="Notifications">!</button>
          <button type="button" aria-label="Help">?</button>
          <img src="https://i.pravatar.cc/80?img=12" alt="Student profile" />
        </div>
      </header>

      <section class="subjects-content">
        <div class="subjects-breadcrumb">
          <router-link to="/student">Dashboard</router-link>
          <span>/</span>
          <strong>My Subjects</strong>
        </div>

        <div class="subjects-title-row">
          <h2>My Subjects</h2>
          <button type="button" @click="showCatalog = true">
            <span aria-hidden="true">+</span>Browse New Subjects
          </button>
        </div>

        <div class="subjects-enrolled-header">
          <h3>Currently Enrolled</h3>
          <span>{{ filteredSubjects.length }} Active Course{{ filteredSubjects.length !== 1 ? 's' : '' }}</span>
        </div>

        <!-- Subject Cards -->
        <section class="subjects-card-grid" aria-label="Currently enrolled subjects">
          <article
            v-for="subject in filteredSubjects"
            :key="subject.id"
            class="subjects-course-card"
            :class="{ 'subjects-course-card-active': subject.active, 'subjects-course-card-done': subject.completed }"
          >
            <div class="subjects-course-top">
              <span class="subjects-course-icon" :class="subject.color">{{ subject.icon }}</span>
              <span v-if="subject.completed" class="subjects-done-badge">✓ DONE</span>
              <strong v-else-if="subject.active">ACTIVE</strong>
            </div>

            <h3>{{ subject.name }}</h3>
            <p>{{ subject.tutor }}</p>

            <div class="subjects-progress-label">
              <span>Progress</span>
              <strong>{{ subject.progress }}%</strong>
            </div>
            <div class="subjects-progress-track">
              <span :style="{ width: `${subject.progress}%` }"></span>
            </div>

            <button
              type="button"
              :class="{
                'subjects-primary-btn': subject.active && !subject.completed,
                'subjects-done-btn': subject.completed,
              }"
              :disabled="subject.completed"
              @click="openCourse(subject)"
            >
              {{ subject.completed ? '✓ Completed' : 'Continue Learning' }}
            </button>
          </article>

          <button class="subjects-add-card" type="button" @click="showCatalog = true">
            <span aria-hidden="true">+</span>
            <strong>Add Subject</strong>
            <small>Explore 50+ new courses</small>
          </button>
        </section>

        <!-- Syllabus for active subject -->
        <section class="subjects-syllabus" aria-labelledby="syllabus-title" v-if="activeSubject">
          <div class="subjects-syllabus-header">
            <div>
              <h3 id="syllabus-title">Course Syllabus: {{ activeSubject.name }}</h3>
              <p>Currently viewing details for {{ activeSubject.name }}</p>
            </div>
            <span
              v-if="activeSubject.completed"
              class="subjects-done-badge large"
            >✓ Course Completed</span>
          </div>

          <div class="subjects-module-list">
            <article
              v-for="module in activeSubject.modules"
              :key="module.title"
              class="subjects-module"
              :class="`subjects-module-${module.state}`"
            >
              <span class="subjects-module-badge">{{ module.badge }}</span>
              <div>
                <h4>{{ module.title }}</h4>
                <p>{{ module.description }}</p>
              </div>
              <strong v-if="module.status">{{ module.status }}</strong>
              <span v-else class="subjects-lock" aria-label="Locked">🔒</span>
            </article>
          </div>
        </section>
      </section>
    </main>

    <!-- Course Viewer Modal -->
    <CourseViewer
      v-if="viewingLesson"
      :lesson="viewingLesson"
      @close="viewingLesson = null"
      @course-completed="onCourseCompleted"
    />

    <!-- Subject Catalog Modal -->
    <div v-if="showCatalog" class="cat-overlay" @click.self="showCatalog = false">
      <div class="cat-modal">

        <!-- Header -->
        <div class="cat-header">
          <div class="cat-header-left">
            <h2 class="cat-title">Browse Subjects</h2>
            <p class="cat-sub">Enroll in new courses to expand your knowledge</p>
          </div>
          <button class="cat-close" @click="showCatalog = false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <!-- Search + Filter -->
        <div class="cat-toolbar">
          <label class="cat-search-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              v-model="catalogSearch"
              type="search"
              placeholder="Search courses, tutors..."
              class="cat-search-input"
            />
          </label>

          <div class="cat-category-tabs">
            <button
              v-for="cat in catalogCategories"
              :key="cat"
              class="cat-tab"
              :class="{ 'cat-tab-active': catalogCategory === cat }"
              @click="catalogCategory = cat"
            >{{ cat }}</button>
          </div>
        </div>

        <!-- Grid -->
        <div class="cat-grid">
          <div
            v-for="course in filteredCatalog"
            :key="course.id"
            class="cat-card"
            :class="{ 'cat-card-enrolled': isEnrolled(course.id) }"
          >
            <div class="cat-card-top">
              <span class="cat-card-icon" :class="course.color">{{ course.icon }}</span>
              <span class="cat-card-category">{{ course.category }}</span>
            </div>

            <h3 class="cat-card-name">{{ course.name }}</h3>
            <p class="cat-card-tutor">{{ course.tutor }}</p>
            <p class="cat-card-desc">{{ course.desc }}</p>

            <div class="cat-card-meta">
              <span class="cat-meta-pill">{{ course.modules }} modules</span>
              <span class="cat-meta-pill">{{ course.level }}</span>
              <span class="cat-meta-pill">⭐ {{ course.rating }}</span>
            </div>

            <button
              class="cat-enroll-btn"
              :class="{ 'cat-enrolled-btn': isEnrolled(course.id) }"
              :disabled="isEnrolled(course.id)"
              @click="enrollSubject(course)"
            >
              {{ isEnrolled(course.id) ? '✓ Enrolled' : '+ Enroll Now' }}
            </button>
          </div>

          <!-- Empty state -->
          <div v-if="filteredCatalog.length === 0" class="cat-empty">
            <div class="cat-empty-icon">📚</div>
            <p>No courses match <strong>"{{ catalogSearch }}"</strong></p>
            <button @click="catalogSearch = ''; catalogCategory = 'All'">Clear filters</button>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, computed } from 'vue'
import './StudentSubjects.css'
import CourseViewer from './tutor/CourseViewer.vue'

export default defineComponent({
  name: 'StudentSubjects',
  components: { CourseViewer },

  setup() {
    const sidebarOpen   = ref(false)
    const searchQuery   = ref('')
    const viewingLesson = ref(null)
    const showCatalog   = ref(false)
    const catalogSearch   = ref('')
    const catalogCategory = ref('All')

    const catalogCategories = ['All', 'Mathematics', 'Sciences', 'Languages', 'Humanities', 'Technology']

    // Full catalog of available subjects
    const catalog = [
      { id: 10, name: 'Statistics & Probability',    category: 'Mathematics', tutor: 'Dr. Sarah Jenkins',   icon: '∑', color: 'subjects-blue',   desc: 'Data analysis, probability distributions, hypothesis testing, and regression.',    modules: 6,  level: 'Intermediate', rating: '4.8' },
      { id: 11, name: 'Linear Algebra',              category: 'Mathematics', tutor: 'Prof. Alan Turing',    icon: 'M', color: 'subjects-blue',   desc: 'Vectors, matrices, eigenvalues, and transformations for engineering and AI.',       modules: 5,  level: 'Intermediate', rating: '4.7' },
      { id: 12, name: 'Chemistry',                   category: 'Sciences',    tutor: 'Dr. Maria Santos',    icon: '⚗', color: 'subjects-purple', desc: 'Organic and inorganic chemistry, reactions, and the periodic table.',               modules: 7,  level: 'Beginner',     rating: '4.6' },
      { id: 13, name: 'Biology',                     category: 'Sciences',    tutor: 'Prof. James Okafor',  icon: '🧬', color: 'subjects-green',  desc: 'Cell biology, genetics, evolution, and human anatomy.',                            modules: 8,  level: 'Beginner',     rating: '4.9' },
      { id: 14, name: 'Computer Science',            category: 'Technology',  tutor: 'Ms. Priya Kapoor',    icon: '</>', color: 'subjects-indigo', desc: 'Algorithms, data structures, programming fundamentals, and software design.',      modules: 10, level: 'Beginner',     rating: '4.9' },
      { id: 15, name: 'French Language',             category: 'Languages',   tutor: 'Mme. Claire Dubois',  icon: 'FR', color: 'subjects-gold',   desc: 'Speaking, writing, and comprehension from A1 to B2 level.',                       modules: 9,  level: 'Beginner',     rating: '4.7' },
      { id: 16, name: 'History',                     category: 'Humanities',  tutor: 'Dr. Noah Williams',   icon: '🏛', color: 'subjects-amber',  desc: 'World history from ancient civilisations to modern geopolitics.',                 modules: 6,  level: 'Beginner',     rating: '4.5' },
      { id: 17, name: 'Economics',                   category: 'Humanities',  tutor: 'Prof. Aisha Mensah',  icon: '📈', color: 'subjects-green',  desc: 'Micro and macroeconomics, market structures, and fiscal policy.',                 modules: 7,  level: 'Intermediate', rating: '4.6' },
      { id: 18, name: 'Geography',                   category: 'Humanities',  tutor: 'Mr. Liam Carter',     icon: '🌍', color: 'subjects-teal',   desc: 'Physical geography, human geography, climate, and environmental studies.',        modules: 5,  level: 'Beginner',     rating: '4.4' },
      { id: 19, name: 'Web Development',             category: 'Technology',  tutor: 'Ms. Priya Kapoor',    icon: '💻', color: 'subjects-indigo', desc: 'HTML, CSS, JavaScript, and modern frameworks for building web applications.',     modules: 12, level: 'Beginner',     rating: '4.9' },
      { id: 20, name: 'Spanish Language',            category: 'Languages',   tutor: 'Sr. Carlos Ruiz',     icon: 'ES', color: 'subjects-gold',   desc: 'Conversational Spanish, grammar, and cultural immersion.',                        modules: 8,  level: 'Beginner',     rating: '4.8' },
      { id: 21, name: 'Art & Design',                category: 'Humanities',  tutor: 'Ms. Yuki Tanaka',     icon: '🎨', color: 'subjects-pink',   desc: 'Colour theory, typography, and fundamentals of visual communication.',           modules: 5,  level: 'Beginner',     rating: '4.7' },
    ]

    const subjects = ref([
      {
        id: 1,
        name: 'Mathematics',
        tutor: 'Dr. Sarah Jenkins',
        progress: 74,
        icon: 'Σ',
        color: 'subjects-blue',
        active: true,
        completed: false,
        modules: [
          { badge: '✓', title: 'Module 1: Limits & Continuity',        description: 'Foundational concepts of infinite limits and continuity theorems.', status: 'COMPLETED', state: 'complete' },
          { badge: '02', title: 'Module 2: Derivatives & Applications',  description: 'Chain rule, implicit differentiation, and optimization problems.',  status: 'IN PROGRESS', state: 'progress' },
          { badge: '03', title: 'Module 3: Integration Techniques',      description: 'Integration by parts, partial fractions, and trigonometric substitution.', state: 'locked' },
          { badge: '04', title: 'Module 4: Multivariable Calculus',      description: 'Partial derivatives, multiple integrals, and vector calculus.', state: 'locked' },
        ],
        lesson: {
          id: 1,
          title: 'Advanced Calculus',
          subject: 'MATHEMATICS',
          date: 'Current',
          students: 18,
          status: 'PUBLISHED',
          description: 'This course covers differentiation and integration with a focus on real-world applications.',
          keyPoints: [
            'Understand limits and continuity rigorously',
            'Master differentiation rules including chain rule, product rule, and quotient rule',
            'Apply derivatives to optimization and curve sketching',
            'Understand the Fundamental Theorem of Calculus',
            'Compute definite and indefinite integrals using multiple techniques',
          ],
          body: 'Calculus is the mathematical study of continuous change. In this module we deep-dive into derivatives — the instantaneous rate of change of a function. You will learn how to differentiate polynomial, trigonometric, exponential, and logarithmic functions. We will then apply these tools to solve real-world optimization problems and sketch complex curves. By the end of this module you should be able to find and classify critical points, compute related rates, and use the mean value theorem confidently.',
          summary: 'Ensure you can compute derivatives using all standard rules before proceeding. The quiz will test chain rule applications, implicit differentiation, and optimization — so work through the practice problems first.',
          quiz: [
            {
              id: 1, type: 'multiple-choice', points: 10, expanded: false,
              text: "What is the derivative of f(x) = 3x² + 5x − 7?",
              options: [
                { text: '6x + 5',  correct: true  },
                { text: '3x + 5',  correct: false },
                { text: '6x − 7', correct: false },
                { text: '3x²',    correct: false },
              ],
            },
            {
              id: 2, type: 'true-false', points: 10, expanded: false,
              text: 'The derivative of a constant is always zero.',
              options: [{ text: 'True', correct: true }, { text: 'False', correct: false }],
            },
            {
              id: 3, type: 'multiple-choice', points: 10, expanded: false,
              text: "Using the chain rule, what is d/dx [sin(x²)]?",
              options: [
                { text: 'cos(x²)',          correct: false },
                { text: '2x·cos(x²)',       correct: true  },
                { text: '2cos(x)',          correct: false },
                { text: 'sin(2x)',          correct: false },
              ],
            },
            {
              id: 4, type: 'true-false', points: 10, expanded: false,
              text: 'If f\'(c) = 0, then x = c is always a local maximum.',
              options: [{ text: 'True', correct: false }, { text: 'False', correct: true }],
            },
            {
              id: 5, type: 'multiple-choice', points: 10, expanded: false,
              text: "What is ∫2x dx?",
              options: [
                { text: '2',        correct: false },
                { text: 'x² + C',  correct: true  },
                { text: '2x + C',  correct: false },
                { text: 'x²',      correct: false },
              ],
            },
          ],
        },
      },
      {
        id: 2,
        name: 'Physics',
        tutor: 'Prof. Michael Chen',
        progress: 42,
        icon: 'F',
        color: 'subjects-green',
        active: true,
        completed: false,
        modules: [
          { badge: '✓',  title: 'Module 1: Mechanics',          description: 'Newton\'s laws of motion and kinematics.',          status: 'COMPLETED', state: 'complete' },
          { badge: '02', title: 'Module 2: Thermodynamics',     description: 'Heat, energy, and the laws of thermodynamics.',     status: 'IN PROGRESS', state: 'progress' },
          { badge: '03', title: 'Module 3: Electromagnetism',   description: 'Electric and magnetic fields, circuits.',           state: 'locked' },
          { badge: '04', title: 'Module 4: Quantum Mechanics',  description: 'Wave-particle duality and quantum states.',         state: 'locked' },
        ],
        lesson: {
          id: 2,
          title: "Newton's Laws & Kinematics",
          subject: 'PHYSICS',
          date: 'Current',
          students: 12,
          status: 'PUBLISHED',
          description: "An in-depth study of Newton's three laws and their applications to real-world motion problems.",
          keyPoints: [
            "Newton's First Law: An object at rest stays at rest unless acted on by a net force",
            "Newton's Second Law: F = ma",
            "Newton's Third Law: Every action has an equal and opposite reaction",
            'Kinematics equations for uniform acceleration',
            'Free body diagrams and force analysis',
          ],
          body: "Newton's laws form the foundation of classical mechanics. In this module you will learn how to draw free body diagrams, resolve forces into components, and apply F = ma to solve for acceleration, tension, and friction. We will work through inclined plane problems, pulley systems, and projectile motion. Mastery of these topics is essential before progressing to energy and thermodynamics.",
          summary: "Practice drawing free body diagrams for at least 5 different scenarios before taking the quiz. Pay particular attention to the direction of friction and the normal force.",
          quiz: [
            {
              id: 1, type: 'multiple-choice', points: 10, expanded: false,
              text: "A 5 kg object experiences a net force of 20 N. What is its acceleration?",
              options: [
                { text: '2 m/s²',  correct: false },
                { text: '4 m/s²',  correct: true  },
                { text: '100 m/s²', correct: false },
                { text: '0.25 m/s²', correct: false },
              ],
            },
            {
              id: 2, type: 'true-false', points: 10, expanded: false,
              text: "According to Newton's First Law, a moving object with no net force will eventually come to rest.",
              options: [{ text: 'True', correct: false }, { text: 'False', correct: true }],
            },
            {
              id: 3, type: 'multiple-choice', points: 10, expanded: false,
              text: "Which equation correctly describes Newton's Second Law?",
              options: [
                { text: 'F = mv',  correct: false },
                { text: 'F = ma',  correct: true  },
                { text: 'F = m/a', correct: false },
                { text: 'F = v/t', correct: false },
              ],
            },
          ],
        },
      },
      {
        id: 3,
        name: 'English Literature',
        tutor: 'Ms. Elena Rodriguez',
        progress: 15,
        icon: 'B',
        color: 'subjects-gold',
        active: false,
        completed: false,
        modules: [
          { badge: '01', title: 'Module 1: Introduction to Literary Analysis', description: 'Themes, tone, and narrative structure.', status: 'IN PROGRESS', state: 'progress' },
          { badge: '02', title: 'Module 2: Poetry Interpretation',  description: 'Metre, rhyme scheme, and figurative language.', state: 'locked' },
          { badge: '03', title: 'Module 3: Shakespearean Drama',    description: 'Othello, Hamlet — character and context.',       state: 'locked' },
        ],
        lesson: {
          id: 3,
          title: 'Introduction to Literary Analysis',
          subject: 'ENGLISH LITERATURE',
          date: 'Current',
          students: 9,
          status: 'PUBLISHED',
          description: 'Learn how to identify and analyse literary devices, themes, and narrative techniques in prose and poetry.',
          keyPoints: [
            'Identify theme, tone, mood, and voice in a text',
            'Recognise and explain common literary devices (metaphor, simile, irony, etc.)',
            'Analyse narrative structure: exposition, rising action, climax, falling action, resolution',
            'Understand the difference between implicit and explicit meaning',
            'Write a structured literary analysis paragraph using PEE (Point, Evidence, Explanation)',
          ],
          body: 'Literary analysis is the practice of examining a text closely to understand how an author uses language to create meaning. In this module we focus on prose fiction. You will learn to identify the narrative point of view, characterisation techniques, and how imagery contributes to theme. Working through close-reading exercises, you will practise quoting evidence precisely and explaining how it supports an argument. By the end of this lesson you should be able to write a structured analytical paragraph independently.',
          summary: 'Review the key literary terms before the quiz. Focus especially on the difference between theme and subject, and be ready to identify narrative perspective.',
          quiz: [
            {
              id: 1, type: 'multiple-choice', points: 10, expanded: false,
              text: "What is the term for a comparison using 'like' or 'as'?",
              options: [
                { text: 'Metaphor', correct: false },
                { text: 'Simile',   correct: true  },
                { text: 'Irony',    correct: false },
                { text: 'Allusion', correct: false },
              ],
            },
            {
              id: 2, type: 'true-false', points: 10, expanded: false,
              text: "The theme of a story is the same as its plot.",
              options: [{ text: 'True', correct: false }, { text: 'False', correct: true }],
            },
            {
              id: 3, type: 'multiple-choice', points: 10, expanded: false,
              text: "Which narrative perspective uses 'I' and 'me'?",
              options: [
                { text: 'Third-person omniscient', correct: false },
                { text: 'First-person',            correct: true  },
                { text: 'Second-person',           correct: false },
                { text: 'Third-person limited',    correct: false },
              ],
            },
          ],
        },
      },
    ])

    const activeSubject = computed(() => subjects.value.find(s => s.active) || subjects.value[0])

    const filteredSubjects = computed(() => {
      const q = searchQuery.value.trim().toLowerCase()
      if (!q) return subjects.value
      return subjects.value.filter(s =>
        s.name.toLowerCase().includes(q) || s.tutor.toLowerCase().includes(q)
      )
    })

    const enrolledIds = computed(() => new Set(subjects.value.map(s => s.id)))

    const filteredCatalog = computed(() => {
      const q   = catalogSearch.value.trim().toLowerCase()
      const cat = catalogCategory.value
      return catalog.filter(c => {
        const matchCat  = cat === 'All' || c.category === cat
        const matchText = !q || c.name.toLowerCase().includes(q) || c.tutor.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q)
        return matchCat && matchText
      })
    })

    function isEnrolled(id) { return enrolledIds.value.has(id) }

    // Icon/color maps for new subjects
    const colorMap = {
      Mathematics: 'subjects-blue',
      Sciences:    'subjects-green',
      Languages:   'subjects-gold',
      Humanities:  'subjects-amber',
      Technology:  'subjects-indigo',
    }

    function enrollSubject(course) {
      if (isEnrolled(course.id)) return
      subjects.value.push({
        id:        course.id,
        name:      course.name,
        tutor:     course.tutor,
        progress:  0,
        icon:      course.icon,
        color:     colorMap[course.category] || 'subjects-blue',
        active:    true,
        completed: false,
        modules:   [
          { badge: '01', title: `Module 1: Introduction to ${course.name}`, description: `Foundational concepts of ${course.name}.`, status: 'IN PROGRESS', state: 'progress' },
          { badge: '02', title: 'Module 2: Core Concepts',    description: 'Building on the foundations.',  state: 'locked' },
          { badge: '03', title: 'Module 3: Advanced Topics',  description: 'Deep dive into the subject.',   state: 'locked' },
        ],
        lesson: {
          id:          course.id,
          title:       course.name,
          subject:     course.name.toUpperCase(),
          date:        'Current',
          students:    0,
          status:      'PUBLISHED',
          description: course.desc,
          keyPoints:   [
            `Understand the foundational concepts of ${course.name}`,
            'Engage with core theory and practical examples',
            'Apply knowledge through exercises and assessments',
            'Review and consolidate understanding before the quiz',
          ],
          body: `Welcome to ${course.name}! This course is taught by ${course.tutor} and is designed for ${course.level.toLowerCase()} learners. Work through each section carefully, taking notes on key concepts. By the end you will have a solid foundation to progress to more advanced material. Read all sections before attempting the quiz.`,
          summary: `Review the key concepts above before starting the quiz. Make sure you understand each section — the quiz will test your comprehension of all material covered in this lesson.`,
          quiz: [
            {
              id: 1, type: 'multiple-choice', points: 10, expanded: false,
              text: `Which of the following best describes the core focus of ${course.name}?`,
              options: [
                { text: course.desc.split(',')[0] || `The study of ${course.name}`, correct: true  },
                { text: 'An unrelated field of study',                              correct: false },
                { text: 'A branch of physical education',                           correct: false },
                { text: 'A purely historical discipline',                           correct: false },
              ],
            },
            {
              id: 2, type: 'true-false', points: 10, expanded: false,
              text: `${course.name} is relevant to real-world problem solving and critical thinking.`,
              options: [{ text: 'True', correct: true }, { text: 'False', correct: false }],
            },
          ],
        },
      })
      // Close the catalog after short delay so user sees the "Enrolled" badge
      setTimeout(() => { showCatalog.value = false }, 600)
    }

    function openCourse(subject) {
      if (subject.completed) return
      viewingLesson.value = { ...subject.lesson }
    }

    function onCourseCompleted(lessonId) {
      const subject = subjects.value.find(s => s.lesson.id === lessonId)
      if (subject) {
        subject.completed = true
        subject.progress  = 100
        subject.modules.forEach(m => {
          m.state  = 'complete'
          m.status = 'COMPLETED'
          m.badge  = '✓'
        })
      }
      viewingLesson.value = null
    }

    return {
      sidebarOpen, searchQuery, subjects, filteredSubjects, activeSubject,
      viewingLesson, openCourse, onCourseCompleted,
      showCatalog, catalogSearch, catalogCategory, catalogCategories,
      filteredCatalog, isEnrolled, enrollSubject,
    }
  },
})
</script>
