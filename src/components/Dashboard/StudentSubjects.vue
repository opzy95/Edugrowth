<template>
  <div class="subjects-dashboard">
    <!-- Reusable Sidebar Component -->
    <StudentSidebar 
      :isOpen="sidebarOpen" 
      @toggle-menu="sidebarOpen = !sidebarOpen"
      @close-menu="sidebarOpen = false"
    />

    <main class="subjects-main">
      <StudentTopbar />

      <section class="subjects-content">
        <div class="subjects-breadcrumb">
          <router-link to="/student">Dashboard</router-link>
          <span>/</span>
          <strong>My Subjects</strong>
        </div>

        <div class="subjects-title-row">
          <h2>My Subjects</h2>
          <div class="subjects-actions">
            <button type="button" @click="showLiveClassesModal = true">
              Join Live Class
            </button>
            <button type="button" @click="showCatalog = true">
              <span aria-hidden="true">+</span>Browse New Subjects
            </button>
          </div>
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
            <div class="subjects-level-badge">
              {{ subject.education_level === 'secondary' ? '📚 Secondary' : '🎓 Basic' }}
            </div>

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
              {{ subject.completed ? '✓ Completed' : '📚 Show Lessons' }}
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

    <!-- Lessons Picker Modal -->
    <StudentLessonsPicker
      v-if="showLessonsPicker && selectedCourseForLessons"
      :course="selectedCourseForLessons"
      :key="lessonPickerKey"
      @close="showLessonsPicker = false"
      @lesson-selected="onLessonSelected"
    />

    <div v-if="showLiveClassesModal" class="cat-overlay" @click.self="showLiveClassesModal = false">
      <div class="cat-modal">
        <div class="cat-header">
          <div class="cat-header-left">
            <h2 class="cat-title">Live Classes</h2>
            <p class="cat-sub">Join your tutor's live sessions instantly.</p>
          </div>
          <button class="cat-close" @click="showLiveClassesModal = false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <StudentLiveClasses />
      </div>
    </div>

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

<script setup>
import { defineComponent, ref, computed, onMounted } from 'vue'
import StudentSidebar from './student/StudentSidebar.vue'
import StudentTopbar from './student/StudentTopbar.vue'
import './StudentSubjects.css'
import CourseViewer from './tutor/CourseViewer.vue'
import StudentLessonsPicker from './student/StudentLessonsPicker.vue'
import StudentLiveClasses from './StudentLiveClasses.vue'
import { getEnrolledSubjects, getAvailableCourses, enrollInCourse, completeCourse } from '../../services/studentsubjectsservice.js'

const sidebarOpen   = ref(false)
const searchQuery   = ref('')
const viewingLesson = ref(null)
const showCatalog   = ref(false)
const catalogSearch   = ref('')
const catalogCategory = ref('All')
const loading = ref(false)
const error = ref(null)
const showLessonsPicker = ref(false)
const showLiveClassesModal = ref(false)
const selectedCourseForLessons = ref(null)
const lessonPickerKey = ref(0)

const catalogCategories = ['All', 'Mathematics', 'Sciences', 'Languages', 'Humanities', 'Technology']

// Real data from API
const subjects = ref([])
const catalog = ref([])

// Load enrolled subjects from API
const loadEnrolledSubjects = async () => {
  try {
    loading.value = true
    error.value = null
    
    console.log('[StudentSubjects] Loading enrolled subjects from API...')
    
    const result = await getEnrolledSubjects()
    
    console.log('[StudentSubjects] API Result:', result)
    
    if (result.success && result.data && result.data.length > 0) {
      console.log('[StudentSubjects] Mapping enrolled subjects:', result.data.length)
      
      // Map API response to component format
      subjects.value = result.data.map(course => ({
        id: course.id,
        name: course.title,
        tutor: course.tutor_name || course.tutor || 'Unknown Tutor',
        education_level: course.education_level || 'basic',
        progress: course.progress || 0,
        icon: getCourseIcon(course.title),
        color: getCourseColor(course.id),
        active: true,
        completed: course.progress >= 100,
        modules: course.modules || [
          { badge: '01', title: `Module 1: Introduction to ${course.title}`, description: `Foundational concepts of ${course.title}.`, status: 'IN PROGRESS', state: 'progress' },
          { badge: '02', title: 'Module 2: Core Concepts', description: 'Building on the foundations.', state: 'locked' },
          { badge: '03', title: 'Module 3: Advanced Topics', description: 'Deep dive into the subject.', state: 'locked' },
        ],
        lesson: {
          id: course.id,
          title: course.title,
          subject: course.title.toUpperCase(),
          date: 'Current',
          students: 0,
          status: 'PUBLISHED',
          description: course.description || `Learn ${course.title}`,
          keyPoints: [
            `Understand the foundational concepts of ${course.title}`,
            'Engage with core theory and practical examples',
            'Apply knowledge through exercises and assessments',
          ],
          body: `Welcome to ${course.title}! This course is taught by ${course.tutor_name || course.tutor || 'your tutor'}. Work through each section carefully.`,
          quiz: [
            {
              id: 1, type: 'multiple-choice', points: 10, expanded: false,
              text: `What is the primary focus of ${course.title}?`,
              options: [
                { text: `Core concepts of ${course.title}`, correct: true },
                { text: 'An unrelated field', correct: false },
                { text: 'General knowledge', correct: false },
                { text: 'Historical study', correct: false },
              ],
            },
          ],
        },
      }))
      
      console.log('[StudentSubjects] ✅ Enrolled subjects loaded successfully!')
    } else {
      console.log('[StudentSubjects] No enrolled subjects found, will show empty state')
      subjects.value = []
    }
  } catch (err) {
    error.value = err.message || 'Failed to load subjects'
    console.error('[StudentSubjects] Error:', err)
    subjects.value = []
  } finally {
    loading.value = false
  }
}

// Load available courses from API
const loadAvailableCourses = async () => {
  try {
    console.log('[StudentSubjects] Loading available courses from API...')
    
    const result = await getAvailableCourses()
    
    console.log('[StudentSubjects] Available courses result:', result)
    
    if (result.success && result.data && result.data.length > 0) {
      catalog.value = result.data.map(course => ({
        id: course.id,
        name: course.title,
        category: course.category || getCourseCategory(course.title) || 'General',
        tutor: course.tutor,
        education_level: course.education_level || 'basic',
        icon: course.icon || getCourseIcon(course.title),
        color: course.color || getCourseColor(course.id),
        desc: course.description || '',
        modules: course.modules_count || course.lesson_count || 5,
        level: course.level || 'Beginner',
        rating: course.rating || '4.5',
      }))
      
      console.log('[StudentSubjects] ✅ Available courses loaded:', catalog.value.length)
    }
  } catch (err) {
    console.error('[StudentSubjects] Error loading available courses:', err)
  }
}

// Helper functions
const getCourseIcon = (title) => {
  const icons = {
    'mathematics': 'Σ',
    'calculus': 'Σ',
    'physics': 'F',
    'chemistry': '⚗',
    'biology': '🧬',
    'english': 'B',
    'literature': '📖',
    'history': '🏛',
    'geography': '🌍',
    'economics': '📈',
    'computer': '</>',
    'web': '💻',
    'art': '🎨',
    'spanish': 'ES',
    'french': 'FR',
  }
  
  const lowerTitle = title.toLowerCase()
  for (const [key, icon] of Object.entries(icons)) {
    if (lowerTitle.includes(key)) {
      return icon
    }
  }
  return '📚'
}

const getCourseCategory = (title) => {
  const categories = {
    'mathematics': 'Mathematics',
    'math': 'Mathematics',
    'calculus': 'Mathematics',
    'algebra': 'Mathematics',
    'geometry': 'Mathematics',
    'physics': 'Sciences',
    'chemistry': 'Sciences',
    'biology': 'Sciences',
    'science': 'Sciences',
    'english': 'Languages',
    'language': 'Languages',
    'spanish': 'Languages',
    'french': 'Languages',
    'history': 'Humanities',
    'literature': 'Humanities',
    'humanities': 'Humanities',
    'computer': 'Technology',
    'programming': 'Technology',
    'web': 'Technology',
    'technology': 'Technology',
    'coding': 'Technology',
  }
  
  const lowerTitle = title.toLowerCase()
  for (const [key, category] of Object.entries(categories)) {
    if (lowerTitle.includes(key)) {
      return category
    }
  }
  return null
}

const getCourseColor = (courseId) => {
  const colors = ['subjects-blue', 'subjects-green', 'subjects-gold', 'subjects-purple', 'subjects-indigo', 'subjects-pink']
  return colors[(courseId - 1) % colors.length] || 'subjects-blue'
}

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
  const q = catalogSearch.value.trim().toLowerCase()
  const cat = catalogCategory.value
  return catalog.value.filter(c => {
    const matchCat  = cat === 'All' || c.category === cat
    const matchText = !q || c.name.toLowerCase().includes(q) || c.tutor.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q)
    return matchCat && matchText
  })
})

function isEnrolled(id) { return enrolledIds.value.has(id) }

async function enrollSubject(course) {
  if (isEnrolled(course.id)) return
  
  console.log('[StudentSubjects] Enrolling in course:', course.name)
  
  const result = await enrollInCourse(course.id)
  
  if (result.success) {
    // Add to enrolled subjects
    subjects.value.push({
      id: course.id,
      name: course.name,
      tutor: course.tutor,
      progress: 0,
      icon: course.icon,
      color: course.color,
      active: true,
      completed: false,
      modules: [
        { badge: '01', title: `Module 1: Introduction to ${course.name}`, description: `Foundational concepts of ${course.name}.`, status: 'IN PROGRESS', state: 'progress' },
        { badge: '02', title: 'Module 2: Core Concepts', description: 'Building on the foundations.', state: 'locked' },
        { badge: '03', title: 'Module 3: Advanced Topics', description: 'Deep dive into the subject.', state: 'locked' },
      ],
      lesson: {
        id: course.id,
        title: course.name,
        subject: course.name.toUpperCase(),
        date: 'Current',
        students: 0,
        status: 'PUBLISHED',
        description: course.desc,
        keyPoints: [
          `Understand the foundational concepts of ${course.name}`,
          'Engage with core theory and practical examples',
          'Apply knowledge through exercises and assessments',
        ],
        body: `Welcome to ${course.name}! This course is taught by ${course.tutor}.`,
        quiz: [
          {
            id: 1, type: 'multiple-choice', points: 10, expanded: false,
            text: `What is the primary focus of ${course.name}?`,
            options: [
              { text: `Core concepts of ${course.name}`, correct: true },
              { text: 'An unrelated field', correct: false },
              { text: 'General knowledge', correct: false },
              { text: 'Historical study', correct: false },
            ],
          },
        ],
      },
    })
    
    console.log('[StudentSubjects] ✅ Enrollment successful!')
    setTimeout(() => { showCatalog.value = false }, 600)
  } else {
    console.error('[StudentSubjects] Enrollment failed:', result.error)
  }
}

function openCourse(subject) {
  if (subject.completed) return
  console.log('[StudentSubjects] Opening lessons picker for:', subject.name)
  selectedCourseForLessons.value = subject
  showLessonsPicker.value = true
}

function onLessonSelected(lesson) {
  console.log('[StudentSubjects] Lesson selected:', lesson.title)
  // Open the lesson in the course viewer
  viewingLesson.value = {
    ...lesson,
    // Fallback to subject data if lesson doesn't have all fields
    title: lesson.title,
    subject: selectedCourseForLessons.value.name.toUpperCase(),
    description: lesson.description || `Learn ${selectedCourseForLessons.value.name}`,
  }
}

async function onCourseCompleted(lessonId) {
  const subject = subjects.value.find(s => s.lesson.id === lessonId)
  if (subject) {
    // Call API to mark course as complete
    const result = await completeCourse(subject.id)
    
    if (result.success) {
      subject.completed = true
      subject.progress  = 100
      subject.modules.forEach(m => {
        m.state  = 'complete'
        m.status = 'COMPLETED'
        m.badge  = '✓'
      })
      console.log('[StudentSubjects] ✅ Course marked as completed!')
    }
  }
  viewingLesson.value = null
  // Refresh lessons picker by changing key
  lessonPickerKey.value++
}

// Load data on component mount
onMounted(() => {
  loadEnrolledSubjects()
  loadAvailableCourses()
})
</script>
