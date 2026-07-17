<template>
  <div class="ac-shell">

    <!-- ── SIDEBAR ── -->
    <aside class="ac-sidebar">
      <div class="ac-brand">
        <div class="ac-brand-name">EduGrowth</div>
        <div class="ac-brand-sub">Admin Console</div>
      </div>

      <ul class="ac-nav">
        <li v-for="item in navItems" :key="item.label" :class="{ 'ac-nav-active': item.active }">
          <a href="#" @click.prevent="navigate(item)">
            <span class="ac-nav-icon" v-html="item.icon"></span>
            {{ item.label }}
          </a>
        </li>
      </ul>

      <div class="ac-sidebar-footer">
        <!-- <button class="ac-btn-new" @click="createCourse">＋ New Course</button> -->
        <div class="ac-divider"></div>
       
        <a href="/login" class="ac-footer-link ac-logout" @click.prevent="logout">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          Logout
        </a>
      </div>
    </aside>

    <!-- ── MAIN ── -->
    <div class="ac-main">

      <!-- Topbar -->
      <header class="ac-topbar">
        <div class="ac-search-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input v-model="globalSearch" type="text" placeholder="Search courses, tutors, or IDs..." />
        </div>
        <div class="ac-topbar-right">
          <button class="ac-icon-btn" title="Notifications">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
            <span class="ac-notif-dot"></span>
          </button>
          <button class="ac-icon-btn" title="Help">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          </button>
          <div class="ac-user-chip">
            <div class="ac-user-info">
              <div class="ac-user-name">{{ adminUser.name }}</div>
              <div class="ac-user-role">{{ adminUser.role }}</div>
            </div>
            <div class="ac-user-av">
              <img src="https://i.pravatar.cc/80?img=12" alt="Admin" />
            </div>
          </div>
        </div>
      </header>

      <!-- Body -->
      <div class="ac-body">

        <!-- Page header -->
        <div class="ac-page-hdr">
          <div>
            <h1 class="ac-page-title">Course Management</h1>
            <p class="ac-page-sub">
              Manage and monitor the academic performance of
              <span class="ac-highlight">{{ activeCoursesTotal.toLocaleString() }}</span>
              active courses across all departments.
            </p>
          </div>
          <!-- <button class="ac-btn-create" @click="createCourse">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
            <span>Create New<br>Course</span>
          </button> -->
        </div>

        <!-- Stats -->
        <div class="ac-stats-grid">
          <!-- Active Courses -->
          <div class="ac-stat-card">
            <div class="ac-stat-top">
              <div class="ac-stat-icon ac-icon-blue">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
              </div>
              <span class="ac-pill ac-pill-green">+4.2%</span>
            </div>
            <div class="ac-stat-label">Active Courses</div>
            <div class="ac-stat-value">{{ stats.activeCourses }}</div>
          </div>
          <!-- Pending Review -->
          <div class="ac-stat-card">
            <div class="ac-stat-top">
              <div class="ac-stat-icon ac-icon-amber">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              </div>
              <span class="ac-pill ac-pill-amber">Urgent</span>
            </div>
            <div class="ac-stat-label">Pending Review</div>
            <div class="ac-stat-value">{{ stats.pendingReview }}</div>
          </div>
          <!-- Completion Rate -->
          <div class="ac-stat-card">
            <div class="ac-stat-top">
              <div class="ac-stat-icon ac-icon-green">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/></svg>
              </div>
              <div class="ac-mini-bar"><div class="ac-mini-bar-fill" :style="{ width: stats.completionRate + '%' }"></div></div>
            </div>
            <div class="ac-stat-label">Avg. Completion Rate</div>
            <div class="ac-stat-value">{{ stats.completionRate }}%</div>
          </div>
          <!-- Revenue -->
          <div class="ac-stat-card">
            <div class="ac-stat-top">
              <div class="ac-stat-icon ac-icon-navy">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
              </div>
              <span class="ac-pill ac-pill-blue">This Month</span>
            </div>
            <div class="ac-stat-label">Total Revenue</div>
            <div class="ac-stat-value">#{{ stats.totalRevenue.toLocaleString() }}</div>
          </div>
        </div>

        <!-- Table section -->
        <div class="ac-table-section">

          <!-- Filters -->
          <div class="ac-filter-row">
            <div class="ac-filter-search">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
              <input v-model="filterQuery" type="text" placeholder="Filter by course name..." />
            </div>
            <div class="ac-select-wrap">
              <select v-model="categoryFilter" class="ac-select">
                <option value="All">All Categories</option>
                <option v-for="c in categoryOptions" :key="c" :value="c">{{ c }}</option>
              </select>
              <svg class="ac-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
            </div>
            <div class="ac-select-wrap">
              <select v-model="statusFilter" class="ac-select">
                <option value="All">All Statuses</option>
                <option value="Published">Published</option>
                <option value="Under Review">Under Review</option>
                <option value="Draft">Draft</option>
              </select>
              <svg class="ac-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
            </div>
            <button class="ac-btn-filters" @click="moreFilters">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
              More Filters
            </button>
          </div>

          <!-- Table -->
          <div class="ac-table-scroll">
            <div v-if="isLoadingCourses" style="padding: 20px; text-align: center; color: #6b7280;">Loading courses...</div>
            <div v-else-if="courses.length === 0" style="padding: 20px; text-align: center; color: #6b7280;">
              <p>No courses found. Please check that:</p>
              <ul style="text-align: left; display: inline-block; margin-top: 10px; color: #9ca3af; font-size: 12px;">
                <li>Backend admin courses endpoint exists (/api/admin/courses)</li>
                <li>You are logged in as an admin user</li>
                <li>There are courses in the database</li>
              </ul>
            </div>
            <table v-else class="ac-table">
              <thead>
                <tr>
                  <th>Course Name</th>
                  <th>Tutor</th>
                  <th>Category</th>
                  <th>Enrolled</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="course in filteredCourses" :key="course.id">
                  <td>
                    <div class="ac-course-cell">
                      <div class="ac-thumb" :style="{ background: course.thumbGradient }"></div>
                      <div>
                        <div class="ac-course-name">{{ course.name }}</div>
                        <div class="ac-course-id">ID: {{ course.courseId }}</div>
                      </div>
                    </div>
                  </td>
                  <td class="ac-td-tutor">
                    <div class="ac-tutor-cell">
                      <div class="ac-tutor-avatar">{{ getTutorInitials(course.tutor) }}</div>
                      <div>
                        <div class="ac-tutor-name">{{ course.tutor }}</div>
                        <div class="ac-tutor-email">{{ course.tutorEmail }}</div>
                      </div>
                    </div>
                  </td>
                  <td><span class="ac-cat-badge">{{ course.category }}</span></td>
                  <td>
                    <div class="ac-enrolled-count">{{ course.enrolled.toLocaleString() }}</div>
                    <div class="ac-enrolled-lbl">students</div>
                  </td>
                  <td>
                    <span class="ac-status-badge" :class="'ac-s-' + statusKey(course.status)">
                      <span class="ac-status-dot"></span>{{ course.status }}
                    </span>
                  </td>
                  <td>
                    <div class="ac-actions">
                      <button class="ac-act-btn ac-act-view" title="View" @click="viewCourse(course)">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                      </button>
                      <button class="ac-act-btn ac-act-edit" title="Edit" @click="editCourse(course)">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      </button>
                      <button class="ac-act-btn ac-act-more" title="More" @click="moreOptions(course)">⋮</button>
                    </div>
                  </td>
                </tr>
                <tr v-if="filteredCourses.length === 0">
                  <td colspan="6" class="ac-empty-row">No courses match your filters.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Pagination -->
          <div class="ac-table-footer">
            <span class="ac-showing">
              Showing <strong>{{ rangeStart }}-{{ rangeEnd }}</strong> of <strong>{{ activeCoursesTotal.toLocaleString() }}</strong> courses
            </span>
            <div class="ac-pagination">
              <button class="ac-page-btn" :disabled="currentPage === 1" @click="prevPage">‹</button>
              <button v-for="p in visiblePages" :key="p" class="ac-page-btn" :class="{ 'ac-page-active': p === currentPage }" @click="goToPage(p)">{{ p }}</button>
              <span class="ac-page-ellipsis">…</span>
              <button class="ac-page-btn" @click="goToPage(lastPage)">{{ lastPage }}</button>
              <button class="ac-page-btn" :disabled="currentPage === lastPage" @click="nextPage">›</button>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="ac-footer">© 2024 EduGrowth Learning Systems. All rights reserved. Platform version 2.4.0-stable</div>

      </div>
    </div>
  </div>
</template>

<script>
import { getCourses } from '../../services/courseservice.js'

export default {
  name: 'AdminCourse',
  data() {
    return {
      globalSearch: '', filterQuery: '', categoryFilter: 'All', statusFilter: 'All',
      currentPage: 1, pageSize: 10, lastPage: 124, activeCoursesTotal: 1240,
      adminUser: { name: 'Alex Rivera', role: 'CHIEF ADMINISTRATOR' },
      isLoadingCourses: false,
      navItems: [
        { label: 'Overview', route: '/admin',          active: false, icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>' },
        { label: 'Students', route: '/admin/students', active: false, icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>' },
        { label: 'Tutors',   route: '/admin/tutors',   active: false, icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' },
        { label: 'Courses',  route: '/admin/courses',  active: true,  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>' },
      ],
      stats: { activeCourses: 0, pendingReview: 0, completionRate: 72, totalRevenue: 42500 },
      categoryOptions: ['Mathematics', 'Physics', 'English', 'Economics'],
      courses: [],
    }
  },
  computed: {
    filteredCourses() {
      const q = this.filterQuery.toLowerCase().trim()
      return this.courses.filter(c => {
        const textOk = !q || c.name.toLowerCase().includes(q) || c.courseId.toLowerCase().includes(q) || c.tutor.toLowerCase().includes(q)
        const catOk  = this.categoryFilter === 'All' || c.category === this.categoryFilter
        const stOk   = this.statusFilter   === 'All' || c.status   === this.statusFilter
        return textOk && catOk && stOk
      })
    },
    rangeStart()  { return (this.currentPage - 1) * this.pageSize + 1 },
    rangeEnd()    { return Math.min(this.currentPage * this.pageSize, this.activeCoursesTotal) },
    visiblePages(){ return [1, 2, 3] },
  },
  async mounted() {
    await this.loadCourses()
  },
  methods: {
    getTutorInitials(name) {
      return (name || 'T')
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map(part => part[0])
        .join('')
        .toUpperCase()
    },
    async loadCourses() {
      this.isLoadingCourses = true
      try {
        console.log('[AdminCourse] Loading courses...')
        // Try admin endpoints first
        let result = await getCourses(true)
        
        // If admin endpoints failed completely, try tutor endpoint as fallback
        if (!result.data || result.data.length === 0) {
          console.log('[AdminCourse] Admin endpoint returned no data, trying tutor endpoint as fallback...')
          result = await getCourses(false)
        }
        
        if (result.data && result.data.length > 0) {
          // Map backend courses to display format
          const gradients = [
            'linear-gradient(135deg,#1e293b,#334155)',
            'linear-gradient(135deg,#082f49,#0c4a6e)',
            'linear-gradient(135deg,#78350f,#92400e)',
            'linear-gradient(135deg,#1e293b,#0f172a)',
          ]
          
          this.courses = result.data.map((course, idx) => {
            // Extract tutor data - ensure it's clean text, not an object
            let tutorName = 'Unknown Instructor'
            let tutorEmail = 'unknown@example.com'

            // Handle multiple possible field names from backend
            if (course.tutor_name) {
              tutorName = String(course.tutor_name).trim()
            } else if (course.tutor && typeof course.tutor === 'string') {
              tutorName = course.tutor.trim()
            } else if (course.tutor && typeof course.tutor === 'object' && course.tutor.name) {
              tutorName = String(course.tutor.name).trim()
            }

            if (course.tutor_email) {
              tutorEmail = String(course.tutor_email).trim()
            } else if (course.email) {
              tutorEmail = String(course.email).trim()
            } else if (course.tutor && typeof course.tutor === 'object' && course.tutor.email) {
              tutorEmail = String(course.tutor.email).trim()
            }

            console.log(`[AdminCourse] Course ${idx + 1}: tutor="${tutorName}", email="${tutorEmail}"`)

            return {
              id: course.id,
              name: course.name || course.title || 'Untitled Course',
              courseId: course.code || course.course_code || `EDU-${idx + 1}`,
              tutor: tutorName,
              tutorEmail: tutorEmail,
              category: course.category || 'General',
              enrolled: course.students_count || course.enrollment_count || 0,
              status: course.status || 'Published',
              thumbGradient: gradients[idx % gradients.length],
            }
          })
          
          // Calculate stats dynamically
          this.calculateStats(this.courses)
          
          // Update pagination info
          this.stats.activeCourses = this.courses.length
          this.activeCoursesTotal = this.courses.length
          this.lastPage = Math.ceil(this.courses.length / this.pageSize)
          
          console.log('[AdminCourse] ✓ Courses loaded:', this.courses.length)
        } else {
          console.warn('[AdminCourse] No courses found from any endpoint')
          this.courses = []
        }
      } catch (error) {
        console.error('[AdminCourse] Error loading courses:', error)
        this.courses = []
      } finally {
        this.isLoadingCourses = false
      }
    },
    calculateStats(courses) {
      if (!courses || courses.length === 0) {
        return
      }

      // Calculate stats from loaded courses
      const totalEnrolled = courses.reduce((sum, course) => sum + (course.enrolled || 0), 0)
      const uniqueTutors = new Set(courses.map(c => c.tutor)).size
      const activeCourses = courses.length

      // Update stats
      this.stats.activeCourses = activeCourses
      this.stats.pendingReview = Math.ceil(activeCourses * 0.1) // Approximate 10% pending
      this.stats.totalRevenue = totalEnrolled * 50 // Approximate revenue calculation

      console.log('[AdminCourse] Stats calculated:', {
        totalEnrolled,
        uniqueTutors,
        activeCourses,
      })
    },
    statusKey(s)     { return s.toLowerCase().replace(/\s+/g, '-') },
    navigate(item)   { this.navItems.forEach(n => (n.active = false)); item.active = true; this.$router.push(item.route) },
    createCourse()   { alert('Opening new course wizard…') },
    logout()         { this.$router.push('/login') },
    moreFilters()    { alert('Opening advanced filters…') },
    viewCourse(c)    { alert(`Viewing: ${c.name}`) },
    editCourse(c)    { alert(`Editing: ${c.name}`) },
    moreOptions(c)   { alert(`More options: ${c.name}`) },
    goToPage(p)      { this.currentPage = p },
    prevPage()       { if (this.currentPage > 1) this.currentPage-- },
    nextPage()       { if (this.currentPage < this.lastPage) this.currentPage++ },
  },
}
</script>

<style src="./AdminCourse.css"></style>
