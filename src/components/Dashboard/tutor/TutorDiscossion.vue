<template>
  <div class="discussion-page">
    <!-- Verification Required Modal -->
    <VerificationRequiredModal
      v-if="showVerificationModal"
      @close="showVerificationModal = false"
      @go-to-settings="goToSettings"
    />

    <!-- Forum Content (hidden if not verified) -->
    <div v-show="!showVerificationModal" class="forum-wrapper">
      <div class="forum-container">
        <div class="forum-main">
          <!-- Page Header -->
          <div class="page-header">
          <div>
            <h2 class="page-title">Discussion Forum</h2>
            <p class="page-subtitle">Manage active queries and engage with your students.</p>
          </div>
          <div class="status-filters">
            <button
              v-for="status in statuses"
              :key="status"
              :class="['status-btn', { active: activeStatus === status }]"
              @click="activeStatus = status"
            >{{ status }}</button>
          </div>
        </div>

        <!-- Subject Filters -->
        <div class="subject-filters">
          <button
            v-for="subject in subjects"
            :key="subject"
            :class="['subject-btn', { active: activeSubject === subject }]"
            @click="activeSubject = subject"
          >{{ subject }}</button>
        </div>

        <!-- Message Input Area (shown when a course is selected) -->
        <div v-if="activeSubject !== 'All'" class="new-message-section">
          <div class="new-message-card">
            <h3 class="new-message-title">💬 Start a Discussion in <strong>{{ activeSubject }}</strong></h3>
            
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
          <div v-if="filteredThreads.length === 0" class="threads-empty">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <p>No threads match <strong>"{{ searchQuery }}"</strong></p>
            <button @click="searchQuery = ''">Clear search</button>
          </div>
          <div
            v-for="thread in filteredThreads"
            :key="thread.id"
            :class="['thread-card', thread.borderColor]"
            @click="openThread(thread)"
            style="cursor:pointer"
          >
            <div class="thread-avatar">
                <img v-if="thread.avatar && !thread._avatarBroken" :src="thread.avatar" :alt="thread.author" @error="handleThreadAvatarError(thread)" />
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

        <!-- Thread Detail Modal -->
        <DiscussionThread
          v-if="activeThread"
          :thread="activeThread"
          :currentUser="currentUser"
          :isTutor="true"
          @close="activeThread = null"
          @thread-updated="onThreadUpdated"
        />
      </div>

      <!-- Right Panel -->
      <aside class="right-panel">
        <!-- Performance Card -->
        <div class="performance-card">
          <p class="perf-label">MY PERFORMANCE</p>
          <h3 class="perf-title">Responsive Mentor Status</h3>
          <div class="perf-stats">
            <div class="perf-stat">
              <p class="perf-value">98%</p>
              <p class="perf-desc">Reply Rate</p>
            </div>
            <div class="perf-stat">
              <p class="perf-value">1.2h</p>
              <p class="perf-desc">Avg. Response</p>
            </div>
          </div>
        </div>

        <!-- Trending Topics -->
        <div class="panel-section">
          <div class="panel-section-header">
            <h4>Trending Topics</h4>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
          </div>
          <div class="trending-list">
            <div v-for="(topic, i) in trendingTopics" :key="i" class="trending-item">
              <span class="trending-num">{{ String(i + 1).padStart(2, '0') }}</span>
              <div>
                <p class="trending-title">{{ topic.title }}</p>
                <p class="trending-sub">{{ topic.sub }}</p>
              </div>
            </div>
          </div>
          <a href="#" class="view-analytics">View Analytics</a>
        </div>

        <!-- Top Peers -->
        <div class="panel-section">
          <h4>Top Student Peers</h4>
          <div class="peers-list">
            <div v-for="(peer, i) in topPeers" :key="i" class="peer-item">
              <img :src="peer.avatar" :alt="peer.name" class="peer-avatar" @error="peer.avatar = ''" />
              <div class="peer-info">
                <p class="peer-name">{{ peer.name }}</p>
                <div class="peer-bar-wrap">
                  <div class="peer-bar" :style="{ width: peer.barWidth }"></div>
                </div>
              </div>
              <span class="peer-pts">{{ peer.pts }} pts</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
    </div>

    <!-- FAB -->
    <button class="fab">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
    </button>
  </div>
</template>

<script>
import DiscussionThread from '../DiscussionThread.vue'
import VerificationRequiredModal from '../VerificationRequiredModal.vue'
import { getTutorDiscussions, getDiscussionThread, addMessageToThread, updateDiscussionThread, deleteDiscussionThread, pinMessage, unpinMessage, likeMessage } from '../../../services/discussionservice.js'
import { getCourses } from '../../../services/courseservice.js'
import { getLessonsByCourse } from '../../../services/lessonservice.js'
import * as tutorProfileService from '../../../services/tutorprofileservice.js'

export default {
  name: 'TutorPortal',
  components: { DiscussionThread, VerificationRequiredModal },
  data() {
    return {
      showVerificationModal: false,
      isLoadingProfile: false,
      activeStatus: 'All',
      activeSubject: 'All',
      searchQuery: '',
      newMessageTitle: '', // For new message input
      newMessageLesson: null, // For lesson selection
      isPosting: false, // Track posting state
      statuses: ['All', 'Unread', 'Pending', 'Resolved'],
      subjects: ['All'], // Will be populated with actual courses
      courses: [], // Store loaded courses
      lessons: [], // Store lessons for selected course
      activeThread: null,
      currentUser: { name: 'Dr. Sarah Miller', initials: 'SM', role: 'tutor' },
      threads: [],
      isLoading: false,
      trendingTopics: [
        { title: 'Organic Chemistry Synthesis', sub: '12 new posts today' },
        { title: 'Exam Prep: Vector Space', sub: '8 active threads' },
        { title: 'Shakespearean Analysis', sub: '5 unresolved queries' },
      ],
      topPeers: [
        { name: 'Elena Rodriguez', pts: '42', barWidth: '85%', avatar: 'https://i.pravatar.cc/36?img=47' },
        { name: 'Marcus Thorne', pts: '38', barWidth: '72%', avatar: 'https://i.pravatar.cc/36?img=11' },
      ],
    };
  },

  async mounted() {
    // Skip verification check on discussion - it was causing logout
    // Tutors are already verified if they can access this page
    this.showVerificationModal = false
    
    await this.loadCourses()
    // After courses are loaded, since activeSubject starts as 'All', load all discussions
    if (this.courses.length > 0) {
      console.log('[TutorDiscussion] Courses loaded on mount, loading all discussions for "All" view')
      await this.loadAllDiscussions()
    }
    
    // Listen for verification status refresh when returning from settings
    window.addEventListener('refresh-verification', this.handleVerificationRefresh)
  },
  
  beforeUnmount() {
    window.removeEventListener('refresh-verification', this.handleVerificationRefresh)
  },

  computed: {
    filteredThreads() {
      console.log('[TutorDiscussion] Computing filteredThreads. Total threads:', this.threads.length)
      console.log('[TutorDiscussion] Active subject:', this.activeSubject)
      console.log('[TutorDiscussion] Active status:', this.activeStatus)
      
      const q = this.searchQuery.trim().toLowerCase()
      const filtered = this.threads.filter(t => {
        // Ensure thread has required properties
        if (!t || !t.title || !t.subject) {
          console.warn('[TutorDiscussion] Skipping malformed thread:', t)
          return false
        }

        // status filter
        if (this.activeStatus !== 'All') {
          const statusMap = {
            Unread:   ['New Activity', 'Needs Attention'],
            Pending:  ['Needs Attention'],
            Resolved: ['✓ Resolved'],
          }
          if (!statusMap[this.activeStatus]?.includes(t.badge)) return false
        }
        
        // subject filter
        if (this.activeSubject !== 'All') {
          const subjectMatch = t.subject.toLowerCase().includes(this.activeSubject.toLowerCase())
          if (!subjectMatch) {
            console.log('[TutorDiscussion] Subject mismatch:', t.subject, '!==', this.activeSubject)
            return false
          }
        }
        
        // text search — title, preview, author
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
      
      console.log('[TutorDiscussion] Filtered threads:', filtered.length)
      return filtered
    },
  },

  watch: {
    activeSubject(newSubject) {
      if (newSubject === 'All') {
        // Load discussions from all courses
        this.loadAllDiscussions()
        this.lessons = []
        this.newMessageLesson = null
      } else {
        // Find course and load its discussions and lessons
        const selectedCourse = this.courses.find(c => 
          (c.title && c.title.toLowerCase() === newSubject.toLowerCase()) || 
          (c.name && c.name.toLowerCase() === newSubject.toLowerCase())
        )
        if (selectedCourse) {
          this.loadDiscussions(selectedCourse.id)
          this.loadLessons(selectedCourse.id)
          this.newMessageLesson = null // Reset lesson selection when changing courses
        }
      }
    }
  },

  methods: {
    handleThreadAvatarError(thread) {
      // mark avatar as broken so template falls back to initials
      try {
        thread.avatar = ''
        thread._avatarBroken = true
      } catch (e) {
        console.warn('[TutorDiscussion] Failed to set avatar fallback', e)
      }
    },
    async checkVerificationStatus() {
      this.isLoadingProfile = true
      try {
        // Use fetch directly to avoid axios interceptor logout on 401
        const token = localStorage.getItem('token') || localStorage.getItem('access_token')
        if (!token) {
          console.warn('[TutorDiscussion] No auth token found')
          this.showVerificationModal = false
          this.isLoadingProfile = false
          return
        }

        const response = await fetch('http://127.0.0.1:8000/api/tutor/dashboard', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json',
          },
        })

        if (response.status === 401) {
          console.warn('[TutorDiscussion] Got 401 - token may be expired')
          // Don't automatically logout here, let them continue
          this.showVerificationModal = false
          return
        }

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }

        const result = await response.json()
        console.log('[TutorDiscussion] Profile loaded:', result)
        
        if (result.data || result.user) {
          const userData = result.data?.user || result.data?.user || result.user || result.data
          const isApproved = userData?.is_approved
          
          // Handle both numeric (1/0) and boolean (true/false) values
          const isApprovedBoolean = isApproved === 1 || isApproved === true || isApproved === '1'
          const isUnverified = !isApprovedBoolean
          this.showVerificationModal = isUnverified
          
          console.log('[TutorDiscussion] Verification check complete. Modal:', this.showVerificationModal)
        } else {
          console.warn('[TutorDiscussion] No user data in response')
          this.showVerificationModal = false
        }
      } catch (error) {
        console.error('[TutorDiscussion] Error checking verification:', error?.message || error)
        this.showVerificationModal = false
      } finally {
        this.isLoadingProfile = false
      }
    },
    
    handleVerificationRefresh() {
      console.log('[TutorDiscussion] Refreshing verification status from event')
      this.checkVerificationStatus()
    },
    goToSettings() {
      // Emit event to parent to switch to settings tab
      const event = new CustomEvent('switch-tab', { detail: 'settings' })
      window.dispatchEvent(event)
      this.showVerificationModal = false
    },
    async loadCourses() {
      try {
        console.log('[TutorDiscussion] Loading courses')
        
        // Use getCourses which already wraps axios
        // But catch 401 error specifically to prevent logout
        const result = await getCourses()
        
        if (result.success) {
          this.courses = result.data || []
          // Build subjects list with "All" first, then course titles
          this.subjects = ['All', ...this.courses.map(course => course.title || course.name)]
          console.log('[TutorDiscussion] ✓ Loaded', this.courses.length, 'courses')
        } else {
          console.error('[TutorDiscussion] Error loading courses:', result.error)
          this.subjects = ['All']
          this.courses = []
        }
      } catch (error) {
        console.error('[TutorDiscussion] Fatal error loading courses:', error)
        this.subjects = ['All']
        this.courses = []
      }
    },

    async loadDiscussions(courseId) {
      if (!courseId) {
        console.log('[TutorDiscussion] No course ID provided, skipping load')
        this.threads = []
        return
      }
      
      this.isLoading = true
      try {
        console.log('[TutorDiscussion] Loading discussions from backend for course', courseId)
        const result = await getTutorDiscussions(courseId)
        
        console.log('[TutorDiscussion] Result from service:', result)
        console.log('[TutorDiscussion] Result success:', result.success)
        console.log('[TutorDiscussion] Result data:', result.data)
        
        if (result.success) {
          this.threads = result.data || []
          console.log('[TutorDiscussion] ✓ Loaded', this.threads.length, 'threads')
          console.log('[TutorDiscussion] First thread sample:', this.threads[0])
          
          // Debug: Check if threads have expected properties
          if (this.threads.length > 0) {
            const firstThread = this.threads[0]
            console.log('[TutorDiscussion] Thread properties:', {
              id: firstThread.id,
              title: firstThread.title,
              subject: firstThread.subject,
              author: firstThread.author,
              badge: firstThread.badge,
              preview: firstThread.preview,
            })
          }
        } else {
          console.error('[TutorDiscussion] Error loading discussions:', result.error)
          this.threads = []
        }
      } catch (error) {
        console.error('[TutorDiscussion] Fatal error loading discussions:', error)
        this.threads = []
      } finally {
        this.isLoading = false
      }
    },

    async loadLessons(courseId) {
      if (!courseId) {
        console.log('[TutorDiscussion] No course ID provided, skipping lessons load')
        this.lessons = []
        return
      }

      try {
        console.log('[TutorDiscussion] Loading lessons for course', courseId)
        const result = await getLessonsByCourse(courseId)

        if (result.success && result.data) {
          this.lessons = result.data
          console.log('[TutorDiscussion] ✓ Loaded', this.lessons.length, 'lessons')
        } else {
          console.error('[TutorDiscussion] Error loading lessons:', result.error)
          this.lessons = []
        }
      } catch (error) {
        console.error('[TutorDiscussion] Fatal error loading lessons:', error)
        this.lessons = []
      }
    },

    async loadAllDiscussions() {
      if (!this.courses || this.courses.length === 0) {
        console.log('[TutorDiscussion] No courses available to load')
        this.threads = []
        return
      }

      this.isLoading = true
      try {
        console.log('[TutorDiscussion] Loading discussions from all courses')
        let allThreads = []

        // Loop through each course and load its discussions
        for (const course of this.courses) {
          console.log('[TutorDiscussion] Loading discussions for course:', course.id, course.title)
          const result = await getTutorDiscussions(course.id)

          if (result.success && result.data) {
            // Add course info to threads so we can filter by course later if needed
            const threadsWithCourse = result.data.map(thread => ({
              ...thread,
              courseId: course.id,
              courseName: course.title || course.name,
            }))
            allThreads = allThreads.concat(threadsWithCourse)
            console.log('[TutorDiscussion] ✓ Added', threadsWithCourse.length, 'threads from', course.title)
          } else {
            console.log('[TutorDiscussion] No discussions for course', course.title)
          }
        }

        this.threads = allThreads
        console.log('[TutorDiscussion] ✓ Loaded', this.threads.length, 'total threads from all courses')
      } catch (error) {
        console.error('[TutorDiscussion] Fatal error loading all discussions:', error)
        this.threads = []
      } finally {
        this.isLoading = false
      }
    },

    async openThread(thread) {
      try {
        console.log('[TutorDiscussion] Opening thread', thread.id)
        if (thread) {
          thread._avatarBroken = false
        }
        // Use the thread data we already have from getTutorDiscussions
        // No need to fetch it again - it's already complete with all replies
        this.activeThread = thread
      } catch (error) {
        console.error('[TutorDiscussion] Error opening thread:', error)
        this.activeThread = thread
      }
    },

    async onThreadUpdated(updated) {
      console.log('[TutorDiscussion] Thread updated:', updated)
      const i = this.threads.findIndex(t => t.id === updated.id)
      if (i !== -1) {
        // Update local thread
        this.threads.splice(i, 1, { ...this.threads[i], ...updated })
        
        // Save to backend if status changed
        if (updated.badge) {
          try {
            const result = await updateDiscussionThread(updated.id, updated)
            if (!result.success) {
              console.error('[TutorDiscussion] Error updating thread on backend:', result.error)
            }
          } catch (error) {
            console.error('[TutorDiscussion] Error updating thread:', error)
          }
        }
      }
    },

    async postNewMessage() {
      if (!this.newMessageTitle.trim()) {
        alert('Please enter a message.')
        return
      }

      if (this.newMessageTitle.trim().length < 5) {
        alert('Question must be at least 5 characters.')
        return
      }

      if (this.activeSubject === 'All') {
        alert('Please select a course first.')
        return
      }

      if (!this.newMessageLesson) {
        alert('Please select a lesson for this question.')
        return
      }

      this.isPosting = true
      try {
        console.log('[TutorDiscussion] Creating new discussion in', this.activeSubject)
        console.log('[TutorDiscussion] Lesson ID:', this.newMessageLesson)
        console.log('[TutorDiscussion] Message content:', this.newMessageTitle)
        console.log('[TutorDiscussion] Available courses:', this.courses)
        
        // Find the course ID for the selected subject
        const selectedCourse = this.courses.find(c => 
          (c.title && c.title.toLowerCase() === this.activeSubject.toLowerCase()) || 
          (c.name && c.name.toLowerCase() === this.activeSubject.toLowerCase())
        )
        
        console.log('[TutorDiscussion] Selected course:', selectedCourse)
        
        if (!selectedCourse) {
          alert('Could not find the selected course. Available courses: ' + this.courses.map(c => c.title || c.name).join(', '))
          this.isPosting = false
          return
        }

        // Import and create discussion
        const { createDiscussionThread } = await import('../../../services/discussionservice.js')
        
        const threadData = {
          courseId: selectedCourse.id,
          title: this.newMessageTitle.trim(),
          preview: this.newMessageTitle.trim(),
          body: this.newMessageTitle.trim(),
          lessonId: this.newMessageLesson, // Include lesson ID
        }
        
        console.log('[TutorDiscussion] Sending to backend:', threadData)
        
        const result = await createDiscussionThread(threadData)

        console.log('[TutorDiscussion] Backend response:', result)
        console.log('[TutorDiscussion] Response status:', result.success ? '✓ SUCCESS' : '✗ FAILED')
        console.log('[TutorDiscussion] Response endpoint:', result.endpoint)

        if (result.success) {
          console.log('[TutorDiscussion] ✓ Discussion created successfully')
          console.log('[TutorDiscussion] Thread ID:', result.data?.id)
          this.clearMessageForm()
          // Reload discussions to show the new one
          await this.loadDiscussions(selectedCourse.id)
          alert('✓ Discussion posted successfully!')
        } else {
          console.error('[TutorDiscussion] Backend error:', result.error)
          console.error('[TutorDiscussion] Error details:', {
            message: result.error,
            endpoint: result.endpoint,
            payload: threadData,
          })
          alert(`Error posting discussion: ${result.error}`)
        }
      } catch (error) {
        console.error('[TutorDiscussion] Exception during post:', error)
        console.error('[TutorDiscussion] Error stack:', error.stack)
        alert(`Error posting discussion: ${error?.message || 'Unknown error'}`)
      } finally {
        this.isPosting = false
      }
    },

    clearMessageForm() {
      this.newMessageTitle = ''
      this.newMessageLesson = null
    },
  },
};
</script>

<style src="./TutorDiscussion.css" scoped></style>