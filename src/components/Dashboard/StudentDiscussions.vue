<template>
  <div class="discussion-page">
    <!-- Sidebar -->
    <StudentSidebar />

    <!-- Forum Content -->
    <div class="forum-wrapper">
      <!-- Topbar -->
      <StudentTopbar />

      <div class="forum-main">
        <!-- Page Header -->
        <div class="page-header">
          <div>
            <h2 class="page-title">Community Discussions</h2>
            <p class="page-subtitle">Connect and learn with fellow students.</p>
          </div>
        </div>

        <!-- EMPTY STATE: No enrolled courses -->
        <div v-if="enrolledCourses.length === 0" class="discussion-empty-state">
          <div class="empty-icon">📚</div>
          <h2>No Courses Enrolled Yet</h2>
          <p>Enroll in a course to start discussions with your peers and tutors.</p>
          <router-link to="/student/subjects" class="btn-enroll">
            Browse Available Courses
          </router-link>
        </div>

        <!-- MAIN CONTENT: Has enrolled courses -->
        <template v-else>
          <!-- Course Filter Tabs (subjects) -->
          <div class="subject-filters">
            <button
              :class="['subject-btn', { active: activeSubject === 'All' }]"
              @click="activeSubject = 'All'"
            >All Courses</button>
            <button
              v-for="course in enrolledCourses"
              :key="course.id"
              :class="['subject-btn', { active: activeSubject === course.id }]"
              @click="activeSubject = course.id"
            >{{ course.title || course.name }}</button>
          </div>

          <!-- Search Bar -->
          <div class="discussion-toolbar">
            <div class="discussion-tabs"></div>
            <label class="discussion-filter" for="discussion-filter">
              <span aria-hidden="true">Q</span>
              <input
                id="discussion-filter"
                v-model="searchQuery"
                type="search"
                placeholder="Filter discussions..."
              />
            </label>
          </div>

          <!-- Create Discussion Form (shown when specific course selected) -->
          <div v-if="activeSubject !== 'All'" class="new-message-section">
            <div class="new-message-card">
              <h3 class="new-message-title">💬 Start a Discussion in <strong>{{ getSelectedCourseName() }}</strong></h3>
              
              <!-- Lesson Selector -->
              <div class="lesson-selector">
                <label for="lesson-select" class="lesson-label">Select a Lesson (Required)</label>
                <select 
                  id="lesson-select"
                  v-model="newMessageLesson" 
                  class="lesson-dropdown"
                >
                  <option :value="null">-- Choose a lesson --</option>
                  <option v-for="lesson in lessons" :key="lesson.id" :value="lesson.id">
                    {{ lesson.title }}
                  </option>
                </select>
                <p v-if="lessons.length === 0" class="lesson-help-text">
                  ⚠️ No lessons found. Please create a lesson first.
                </p>
                <div v-if="lessons.length === 0" class="lesson-debug">
                  <button class="btn-debug" @click="debugLessonsVisible = !debugLessonsVisible">
                    {{ debugLessonsVisible ? 'Hide' : 'Show' }} API response
                  </button>
                  <pre v-if="debugLessonsVisible && lastLessonsPayload" class="debug-payload" style="max-height:200px;overflow:auto;background:#f8f8f8;padding:8px;border:1px solid #eee">{{ JSON.stringify(lastLessonsPayload, null, 2) }}</pre>
                </div>
              </div>

              <textarea
                v-model="newMessageTitle"
                class="new-message-input"
                placeholder="Type your question or discussion topic here (minimum 5 characters)..."
                rows="4"
              ></textarea>
              <div class="new-message-bottom">
                <div class="new-message-actions">
                  <button class="btn-cancel-msg" @click="clearMessageForm">Cancel</button>
                  <button 
                    class="btn-send-message" 
                    :disabled="!newMessageTitle.trim() || !newMessageLesson || isPosting || newMessageTitle.trim().length < 5" 
                    @click="postNewMessage"
                  >
                    <span v-if="isPosting" class="spinner"></span>
                    <span v-if="isPosting">⏳ Posting...</span>
                    <span v-else>
                      <svg viewBox="0 0 24 24" fill="currentColor" style="width:20px;height:20px;display:inline;vertical-align:middle;margin-right:8px;">
                        <path d="M16.6915026,12.4744748 L3.50612381,13.2599618 C3.19218622,13.2599618 3.03521743,13.4170592 3.03521743,13.5741566 L1.15159189,20.0151496 C0.8376543,20.8006365 0.99,21.89 1.77946707,22.52 C2.41,22.99 3.50612381,23.1 4.13399899,22.8429026 L21.714504,14.0454487 C22.6563168,13.5741566 23.1272231,12.6315722 22.9702544,11.6889879 L4.13399899,1.16151496 C3.50612381,0.9 2.40987166,0.9 1.77946707,1.4429026 C0.994623095,2.10604706 0.837654326,3.0486314 1.15159189,3.98499575 L3.03521743,10.4259888 C3.03521743,10.5830862 3.34915502,10.7401835 3.50612381,10.7401835 L16.6915026,11.5256704 C16.6915026,11.5256704 17.1624089,11.5256704 17.1624089,12.0000000 C17.1624089,12.4743296 16.6915026,12.4744748 16.6915026,12.4744748 Z"/>
                      </svg>
                      SEND MESSAGE
                    </span>
                  </button>
                </div>
                <p v-if="newMessageTitle.length > 0" class="char-count">
                  {{ newMessageTitle.length }} characters
                  <span v-if="newMessageTitle.trim().length < 5" class="char-warning">(minimum 5 required)</span>
                </p>
              </div>
            </div>
          </div>

          <!-- Thread List -->
          <div class="thread-list">
            <!-- Empty state -->
            <div v-if="filteredThreads.length === 0 && !isLoading" class="threads-empty">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <p v-if="searchQuery">No discussions match <strong>"{{ searchQuery }}"</strong></p>
              <p v-else>Be the first to start a discussion! 🚀</p>
              <button v-if="searchQuery" @click="searchQuery = ''">Clear search</button>
            </div>

            <!-- Loading state -->
            <div v-if="isLoading" class="discussion-loading">
              <p>Loading discussions...</p>
            </div>

            <!-- Discussion threads -->
            <div
              v-for="thread in filteredThreads"
              :key="thread.id"
              :class="['thread-card', thread.borderColor]"
              @click="openThread(thread)"
              style="cursor:pointer"
            >
              <div class="thread-avatar">
                <template v-if="thread.avatar && !thread._avatarBroken">
                  <img :src="thread.avatar" :alt="thread.author" />
                </template>
                <div v-else class="thread-avatar-fallback">
                  {{ thread.author ? thread.author.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase() : '??' }}
                </div>
                <span v-if="thread.online" class="online-dot"></span>
              </div>
              <div class="thread-body">
                <div class="thread-meta">
                  <span :class="['subject-tag', thread.subjectColor]">{{ thread.subject }}</span>
                  <span class="thread-asked">Asked by <strong>{{ thread.author }}</strong></span>
                </div>
                <h3 class="thread-title">{{ thread.title }}</h3>
                <p class="thread-preview">{{ thread.preview }}</p>
              </div>
              <div class="thread-right">
                <span v-if="thread.badge && thread.badge !== 'New Activity'" :class="['thread-badge', thread.badgeClass]">
                  {{ thread.badge }}
                </span>
                <div class="thread-stats">
                  <span class="stat">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                    {{ thread.comments }}
                  </span>
                  <span class="stat">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    {{ thread.time }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </template>

        <!-- Thread Detail Modal -->
        <DiscussionThread
          v-if="activeThread"
          :thread="activeThread"
          :currentUser="currentUser"
          :isTutor="false"
          @close="activeThread = null"
        />
      </div>
    </div>
  </div>
</template>

<script>
import StudentSidebar from './student/StudentSidebar.vue'
import StudentTopbar from './student/StudentTopbar.vue'
import DiscussionThread from './DiscussionThread.vue'
import './StudentDiscussions.css'
import { getStudentDiscussions, createDiscussionThread } from '../../services/discussionservice.js'
import api from '../../axios.js'

export default {
  name: 'StudentDiscussions',
  components: { 
    StudentSidebar, 
    StudentTopbar, 
    DiscussionThread 
  },

  data() {
    return {
      sidebarOpen: false,
      activeThread: null,
      searchQuery: '',
      activeSubject: 'All', // 'All' or course ID
      enrolledCourses: [],
      threads: [],
      isLoading: false,
      newMessageTitle: '',
      newMessageLesson: null, // NEW: lesson selection
      isPosting: false,
      lessons: [], // NEW: store lessons for selected course
      lastLessonsPayload: null,
      debugLessonsVisible: false,
      currentUser: { name: 'Alex Jensen', initials: 'AJ', role: 'student' },
    }
  },

  computed: {
    filteredThreads() {
      console.log('[StudentDiscussions] Computing filteredThreads. Total threads:', this.threads.length)
      console.log('[StudentDiscussions] Active subject:', this.activeSubject)
      
      const q = this.searchQuery.trim().toLowerCase()
      const filtered = this.threads.filter(t => {
        // Ensure thread has required properties
        if (!t || !t.title || !t.subject) {
          console.warn('[StudentDiscussions] Skipping malformed thread:', t)
          return false
        }

        // Filter by course if specific course selected
        if (this.activeSubject !== 'All' && t.courseId !== this.activeSubject) {
          return false
        }

        // Text search — title, preview, author
        if (q) {
          const matches = (
            t.title.toLowerCase().includes(q) ||
            (t.preview && t.preview.toLowerCase().includes(q)) ||
            (t.author && t.author.toLowerCase().includes(q)) ||
            t.subject.toLowerCase().includes(q)
          )
          if (!matches) return false
        }
        return true
      })

      console.log('[StudentDiscussions] Filtered threads:', filtered.length)
      return filtered
    },
  },

  watch: {
    activeSubject(newSubject) {
      if (newSubject === 'All') {
        this.loadAllDiscussions()
        this.lessons = []
        this.newMessageTitle = ''
        this.newMessageLesson = null
      } else {
        this.loadCourseDiscussions(newSubject)
        this.loadLessons(newSubject)
        this.newMessageTitle = ''
        this.newMessageLesson = null
      }
    }
  },

  async mounted() {
    await this.loadEnrolledCourses()
    console.log('[StudentDiscussions] Component mounted, courses loaded:', this.enrolledCourses.length)
  },

  methods: {
    /**
     * Get name of selected course
     */
    getSelectedCourseName() {
      if (this.activeSubject === 'All') return 'All Courses'
      const course = this.enrolledCourses.find(c => c.id === this.activeSubject)
      return course ? (course.title || course.name) : 'Unknown Course'
    },

    /**
     * Load enrolled courses for discussions
     * Uses /api/student/enrolled-courses endpoint
     * Only shows courses the student is enrolled in
     */
    async loadEnrolledCourses() {
      try {
        console.log('[StudentDiscussions] Loading enrolled courses from /api/student/enrolled-courses...')
        
        const response = await api.get('/student/enrolled-courses')
        
        console.log('[StudentDiscussions] Enrolled courses response:', response.data)
        
        let courses = []
        
        // Handle different response formats
        if (response.data?.data && Array.isArray(response.data.data)) {
          courses = response.data.data
        } else if (response.data?.courses && Array.isArray(response.data.courses)) {
          courses = response.data.courses
        } else if (Array.isArray(response.data)) {
          courses = response.data
        }
        
        if (courses && courses.length > 0) {
          // Normalize courses so each has an `id` field used by the UI
          this.enrolledCourses = courses.map(c => ({
            id: c.id || c.course_id || c.enrollment_id,
            title: c.title || c.name || c.course_title,
            ...c,
          }))
          console.log('[StudentDiscussions] ✓ Loaded', this.enrolledCourses.length, 'enrolled courses')
          
          // Load discussions from enrolled courses
          await this.loadAllDiscussions()
        } else {
          console.warn('[StudentDiscussions] No enrolled courses found')
          this.enrolledCourses = []
          this.threads = []
        }
      } catch (error) {
        console.error('[StudentDiscussions] Error loading enrolled courses:', error?.response?.data || error?.message)
        this.enrolledCourses = []
        this.threads = []
      }
    },

    /**
     * Load discussions from all enrolled courses
     */
    async loadAllDiscussions() {
      if (!this.enrolledCourses || this.enrolledCourses.length === 0) {
        console.log('[StudentDiscussions] No enrolled courses to load discussions from')
        this.threads = []
        return
      }

      this.isLoading = true
      try {
        console.log('[StudentDiscussions] Loading discussions from all enrolled courses')
        let allThreads = []

        // Loop through each course and load its discussions
        for (const course of this.enrolledCourses) {
          try {
            const courseId = course.id
            console.log(`[StudentDiscussions] Loading discussions for course ${courseId}`)
            
            const result = await getStudentDiscussions(courseId)
            
            if (result.success && result.data && Array.isArray(result.data)) {
              const threadsWithCourse = result.data.map(thread => ({
                ...thread,
                courseId: courseId,
                courseName: course.title || course.name,
              }))
              allThreads = allThreads.concat(threadsWithCourse)
              console.log(`[StudentDiscussions] Loaded ${threadsWithCourse.length} threads from ${course.title}`)
            }
          } catch (error) {
            console.warn(`[StudentDiscussions] Error loading discussions for course ${course.id}:`, error?.message)
            // Continue with other courses
          }
        }

        this.threads = this.normalizeThreads(allThreads)
        console.log('[StudentDiscussions] ✓ Loaded', this.threads.length, 'total discussions')
      } catch (error) {
        console.error('[StudentDiscussions] Error loading all discussions:', error)
        this.threads = []
      } finally {
        this.isLoading = false
      }
    },

    /**
     * Load discussions for a specific course
     */
    async loadCourseDiscussions(courseId) {
      if (!courseId || courseId === 'All') {
        await this.loadAllDiscussions()
        return
      }

      this.isLoading = true
      try {
        console.log(`[StudentDiscussions] Loading discussions for course ${courseId}`)
        const result = await getStudentDiscussions(courseId)
        
        if (result.success && result.data && Array.isArray(result.data)) {
          const course = this.enrolledCourses.find(c => c.id === courseId)
          const threadsWithCourse = result.data.map(thread => ({
            ...thread,
            courseId: courseId,
            courseName: course ? (course.title || course.name) : 'Unknown',
          }))
          this.threads = this.normalizeThreads(threadsWithCourse)
          console.log('[StudentDiscussions] ✓ Loaded', this.threads.length, 'discussions for course')
        } else {
          this.threads = []
        }
      } catch (error) {
        console.error('[StudentDiscussions] Error loading course discussions:', error)
        this.threads = []
      } finally {
        this.isLoading = false
      }
    },

    /**
     * Normalize threads to component format
     */
    normalizeThreads(threads) {
      return threads.map(thread => {
        const author = thread.author
          || thread.asked_by
          || thread.user?.name
          || thread.user?.full_name
          || thread.user?.username
          || 'Anonymous'

        const avatar = thread.avatar
          || thread.avatar_url
          || thread.user?.avatar
          || thread.user?.avatar_url
          || thread.user?.profile_photo
          || thread.user?.profile_picture
          || ''

        return {
          id: thread.id || thread.thread_id,
          courseId: thread.courseId,
          courseName: thread.courseName,
          subject: thread.subject || thread.lesson_title || thread.courseName || 'General',
          subjectColor: 'tag-default',
          author,
          avatar,
          online: false,
          title: thread.title || thread.question || 'Discussion Thread',
          preview: thread.preview || thread.body || thread.description || '',
          badge: thread.badge || 'New Activity',
          badgeClass: 'badge-new',
          badgeIcon: true,
          comments: thread.comments ?? thread.replies_count ?? (Array.isArray(thread.messages) ? thread.messages.length : 0),
          time: thread.time || 'Today',
          borderColor: 'border-blue',
          messages: Array.isArray(thread.messages) ? thread.messages : [],
        }
      })
    },

    /**
     * Post new discussion - LESSON REQUIRED FOR STUDENTS
     */
    async postNewMessage() {
      if (!this.newMessageTitle.trim()) {
        alert('Please enter a discussion topic.')
        return
      }

      if (this.newMessageTitle.trim().length < 5) {
        alert('Discussion must be at least 5 characters.')
        return
      }

      if (this.activeSubject === 'All') {
        alert('Please select a course first.')
        return
      }

      if (!this.newMessageLesson) {
        alert('Please select a lesson for this discussion.')
        return
      }

      const selectedCourse = this.enrolledCourses.find(c => c.id === this.activeSubject)
      if (!selectedCourse) {
        alert('Could not find the selected course.')
        return
      }

      this.isPosting = true
      try {
        console.log('[StudentDiscussions] Creating new discussion in course', this.activeSubject)
        console.log('[StudentDiscussions] Lesson ID:', this.newMessageLesson)
        
        const threadData = {
          courseId: selectedCourse.id,
          title: this.newMessageTitle.trim(),
          question: this.newMessageTitle.trim(),
          preview: this.newMessageTitle.trim(),
          lessonId: this.newMessageLesson, // Include lesson ID
        }
        
        const result = await createDiscussionThread(threadData)
        
        if (result.success) {
          console.log('[StudentDiscussions] ✓ Discussion created successfully')
          this.clearMessageForm()
          await this.loadCourseDiscussions(selectedCourse.id)
          alert('✓ Discussion posted successfully!')
        } else {
          console.error('[StudentDiscussions] Error creating discussion:', result.error)
          alert(`Error posting discussion: ${result.error}`)
        }
      } catch (error) {
        console.error('[StudentDiscussions] Exception during post:', error)
        alert(`Error posting discussion: ${error?.message || 'Unknown error'}`)
      } finally {
        this.isPosting = false
      }
    },

    /**
     * Clear message form
     */
    clearMessageForm() {
      this.newMessageTitle = ''
      this.newMessageLesson = null
    },

    /**
     * Load lessons for a specific course
     */
    async loadLessons(courseId) {
      if (!courseId) {
        console.log('[StudentDiscussions] No course ID provided, skipping lessons load')
        this.lessons = []
        return
      }

      try {
        console.log('[StudentDiscussions] Loading lessons for course', courseId)
        const response = await api.get(`/student/courses/${courseId}/lessons`)
        console.log('[StudentDiscussions] Lessons response:', response?.data)

        const payload = response?.data || {}
        // Save payload for debugging when dropdown is empty
        this.lastLessonsPayload = payload

        // Try common response shapes first
        let candidates = []
        if (Array.isArray(payload)) candidates.push(payload)
        if (Array.isArray(payload.data)) candidates.push(payload.data)
        if (Array.isArray(payload.lessons)) candidates.push(payload.lessons)
        if (payload.data && Array.isArray(payload.data.lessons)) candidates.push(payload.data.lessons)
        if (payload.data && payload.data.data && Array.isArray(payload.data.data)) candidates.push(payload.data.data)
        if (payload.course && Array.isArray(payload.course.lessons)) candidates.push(payload.course.lessons)

        // Pick the first candidate array that looks like lessons (objects with id/title)
        let lessons = []
        const looksLikeLessons = arr => Array.isArray(arr) && arr.length > 0 && arr.every(item => item && typeof item === 'object')
        for (const c of candidates) {
          if (looksLikeLessons(c)) {
            lessons = c
            break
          }
        }

        // Fallback: shallow scan payload for the first array of objects
        if (lessons.length === 0) {
          const queue = [payload]
          while (queue.length && lessons.length === 0) {
            const node = queue.shift()
            if (Array.isArray(node) && node.length > 0 && node.every(it => typeof it === 'object')) {
              lessons = node
              break
            }
            if (node && typeof node === 'object') {
              for (const k in node) {
                if (Object.prototype.hasOwnProperty.call(node, k)) queue.push(node[k])
              }
            }
          }
        }

        // Normalize lesson objects to ensure `id` and `title` exist
        lessons = (lessons || []).map(l => ({
          id: l.id || l.lesson_id || l._id,
          title: l.title || l.name || l.lesson_title || 'Untitled Lesson',
          ...l,
        }))

        this.lessons = lessons
        console.log('[StudentDiscussions] ✓ Loaded', this.lessons.length, 'lessons')
        if (this.lessons.length === 0) console.warn('[StudentDiscussions] No lessons found in response — payload logged above for inspection')
      } catch (error) {
        console.error('[StudentDiscussions] Fatal error loading lessons:', error?.response?.data || error?.message)
        this.lessons = []
      }
    },

    /**
     * Open discussion thread
     */
    openThread(thread) {
      this.activeThread = {
        id: thread.id,
        subject: thread.subject.toUpperCase(),
        subjectColor: 'tag-default',
        author: thread.author,
        avatar: thread.avatar,
        title: thread.title,
        preview: '',
        badge: thread.comments > 0 ? 'New Activity' : 'Open',
        badgeClass: 'badge-new',
        time: thread.time,
        comments: thread.comments,
        online: false,
        borderColor: 'border-blue',
        messages: thread.messages || [],
      }
    },
  },
}
</script>

<style src="./StudentDiscussions.css" scoped></style>
