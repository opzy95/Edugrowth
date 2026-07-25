<template>
  <div>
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
          Showing <strong>{{ rangeStart }}-{{ rangeEnd }}</strong> of <strong>{{ totalFilteredCourses.toLocaleString() }}</strong> courses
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
</template>

<script>
import { getCourses } from '../../../services/courseservice.js'

export default {
  name: 'AdminCoursesContent',
  data() {
    return {
      filterQuery: '', 
      categoryFilter: 'All', 
      statusFilter: 'All',
      currentPage: 1, 
      pageSize: 10, 
      lastPage: 124, 
      activeCoursesTotal: 1240,
      isLoadingCourses: false,
      stats: { activeCourses: 0, pendingReview: 0, completionRate: 72, totalRevenue: 42500 },
      categoryOptions: ['Mathematics', 'Physics', 'English', 'Economics'],
      courses: [],
    }
  },
  computed: {
    filteredCourses() {
      const q = this.filterQuery.toLowerCase().trim()
      let filtered = this.courses.filter(c => {
        const textOk = !q || c.name.toLowerCase().includes(q) || c.courseId.toLowerCase().includes(q) || c.tutor.toLowerCase().includes(q)
        const catOk  = this.categoryFilter === 'All' || c.category === this.categoryFilter
        const stOk   = this.statusFilter   === 'All' || c.status   === this.statusFilter
        return textOk && catOk && stOk
      })
      
      // Apply pagination
      const start = (this.currentPage - 1) * this.pageSize
      const end = start + this.pageSize
      return filtered.slice(start, end)
    },
    totalFilteredCourses() {
      const q = this.filterQuery.toLowerCase().trim()
      return this.courses.filter(c => {
        const textOk = !q || c.name.toLowerCase().includes(q) || c.courseId.toLowerCase().includes(q) || c.tutor.toLowerCase().includes(q)
        const catOk  = this.categoryFilter === 'All' || c.category === this.categoryFilter
        const stOk   = this.statusFilter   === 'All' || c.status   === this.statusFilter
        return textOk && catOk && stOk
      }).length
    },
    rangeStart()  { return Math.min((this.currentPage - 1) * this.pageSize + 1, this.totalFilteredCourses) },
    rangeEnd()    { return Math.min(this.currentPage * this.pageSize, this.totalFilteredCourses) },
    visiblePages(){
      const total = Math.ceil(this.totalFilteredCourses / this.pageSize)
      this.lastPage = total
      return Array.from({length: Math.min(3, total)}, (_, i) => i + 1)
    },
  },
  watch: {
    filterQuery() {
      this.currentPage = 1
    },
    categoryFilter() {
      this.currentPage = 1
    },
    statusFilter() {
      this.currentPage = 1
    },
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
        let result = await getCourses(true)
        
        if (!result.data || result.data.length === 0) {
          console.log('[AdminCourse] Admin endpoint returned no data, trying tutor endpoint as fallback...')
          result = await getCourses(false)
        }
        
        if (result.data && result.data.length > 0) {
          const gradients = [
            'linear-gradient(135deg,#1e293b,#334155)',
            'linear-gradient(135deg,#082f49,#0c4a6e)',
            'linear-gradient(135deg,#78350f,#92400e)',
            'linear-gradient(135deg,#1e293b,#0f172a)',
          ]
          
          this.courses = result.data.map((course, idx) => {
            let tutorName = 'Unknown Instructor'
            let tutorEmail = 'unknown@example.com'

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
          
          this.calculateStats(this.courses)
          this.stats.activeCourses = this.courses.length
          this.activeCoursesTotal = this.courses.length
          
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

      const totalEnrolled = courses.reduce((sum, course) => sum + (course.enrolled || 0), 0)
      const uniqueTutors = new Set(courses.map(c => c.tutor)).size
      const activeCourses = courses.length

      this.stats.activeCourses = activeCourses
      this.stats.pendingReview = Math.ceil(activeCourses * 0.1)
      this.stats.totalRevenue = totalEnrolled * 50

      console.log('[AdminCourse] Stats calculated:', {
        totalEnrolled,
        uniqueTutors,
        activeCourses,
      })
    },
    statusKey(s)     { return s.toLowerCase().replace(/\s+/g, '-') },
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
<style>
/* Course Content Styles */

.ac-page-hdr {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
}

.ac-page-title {
  font-size: 28px;
  font-weight: 800;
  color: #1a1d23;
  margin-bottom: 8px;
  letter-spacing: -0.5px;
}

.ac-page-sub {
  font-size: 14px;
  color: #6b7280;
  line-height: 1.5;
}

.ac-highlight {
  color: #2563eb;
  font-weight: 700;
}

.ac-stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.ac-stat-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px;
}

.ac-stat-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 12px;
}

.ac-stat-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ac-icon-blue { background: #dbeafe; color: #2563eb; }
.ac-icon-amber { background: #fef3c7; color: #f59e0b; }
.ac-icon-green { background: #dcfce7; color: #16a34a; }
.ac-icon-navy { background: #1e3a8a; color: #fff; }

.ac-stat-icon svg {
  width: 20px;
  height: 20px;
}

.ac-pill {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 700;
}

.ac-pill-green { background: #dcfce7; color: #166534; }
.ac-pill-amber { background: #fef3c7; color: #92400e; }
.ac-pill-blue { background: #dbeafe; color: #1e40af; }

.ac-mini-bar {
  width: 60px;
  height: 6px;
  background: #e5e7eb;
  border-radius: 3px;
  overflow: hidden;
  margin-top: 4px;
}

.ac-mini-bar-fill {
  height: 100%;
  background: #16a34a;
  border-radius: 3px;
}

.ac-stat-label {
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}

.ac-stat-value {
  font-size: 24px;
  font-weight: 800;
  color: #1f2937;
}

/* Table section */
.ac-table-section {
  background: #fff;
  border: 1px solid #e8eaed;
  border-radius: 14px;
  overflow: hidden;
  margin-bottom: 24px;
}

.ac-filter-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 18px 20px;
  border-bottom: 1px solid #f0f2f5;
  flex-wrap: wrap;
}

.ac-filter-search {
  flex: 1;
  min-width: 200px;
  display: flex;
  align-items: center;
  gap: 9px;
  background: #f8f9fc;
  border: 1px solid #e8eaed;
  border-radius: 9px;
  padding: 9px 14px;
  transition: border-color 0.15s;
}

.ac-filter-search:focus-within {
  border-color: #2563eb;
  background: #fff;
}

.ac-filter-search svg {
  width: 13px;
  height: 13px;
  color: #9ca3af;
  flex-shrink: 0;
}

.ac-filter-search input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 13px;
  color: #1a1d23;
  outline: none;
  font-family: inherit;
}

.ac-filter-search input::placeholder {
  color: #9ca3af;
}

.ac-select-wrap {
  position: relative;
}

.ac-select {
  appearance: none;
  padding: 9px 32px 9px 13px;
  background: #fff;
  border: 1px solid #e2e5ec;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  outline: none;
  cursor: pointer;
  font-family: inherit;
  min-width: 130px;
  transition: border-color 0.15s;
}

.ac-select:focus {
  border-color: #2563eb;
}

.ac-chevron {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  width: 12px;
  height: 12px;
  color: #6b7280;
  pointer-events: none;
}

.ac-btn-filters {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 9px 15px;
  background: #fff;
  border: 1px solid #e2e5ec;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  cursor: pointer;
  font-family: inherit;
  transition: border-color 0.15s, color 0.15s;
}

.ac-btn-filters svg {
  width: 13px;
  height: 13px;
}

.ac-btn-filters:hover {
  border-color: #2563eb;
  color: #2563eb;
}

/* Table */
.ac-table-scroll {
  overflow-x: auto;
}

.ac-table {
  width: 100%;
  border-collapse: collapse;
}

.ac-table thead th {
  text-align: left;
  font-size: 11px;
  font-weight: 700;
  color: #6b7280;
  padding: 12px 20px;
  border-bottom: 1px solid #f0f2f5;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  white-space: nowrap;
}

.ac-table thead th:last-child {
  text-align: right;
}

.ac-table tbody tr {
  border-bottom: 1px solid #f0f2f5;
  transition: background 0.1s;
}

.ac-table tbody tr:last-child {
  border-bottom: none;
}

.ac-table tbody tr:hover {
  background: #fafbfc;
}

.ac-table tbody td {
  padding: 15px 20px;
  vertical-align: middle;
  font-size: 13.5px;
}

.ac-course-cell {
  display: flex;
  align-items: center;
  gap: 13px;
}

.ac-thumb {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  flex-shrink: 0;
}

.ac-course-name {
  font-size: 14px;
  font-weight: 700;
  color: #1a1d23;
  line-height: 1.3;
}

.ac-course-id {
  font-size: 11.5px;
  color: #9ca3af;
  margin-top: 2px;
}

.ac-td-tutor {
  color: #374151;
  font-weight: 500;
  line-height: 1.4;
}

.ac-tutor-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.ac-tutor-avatar {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: #e0e7ff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  color: #2563eb;
  flex-shrink: 0;
}

.ac-tutor-name {
  font-size: 13px;
  font-weight: 600;
  color: #1a1d23;
}

.ac-tutor-email {
  font-size: 12px;
  color: #9ca3af;
  margin-top: 2px;
}

.ac-cat-badge {
  font-size: 12px;
  font-weight: 600;
  color: #4338ca;
  background: #e0e7ff;
  padding: 4px 11px;
  border-radius: 12px;
  display: inline-block;
}

.ac-enrolled-count {
  font-size: 14px;
  font-weight: 700;
  color: #1a1d23;
}

.ac-enrolled-lbl {
  font-size: 11.5px;
  color: #9ca3af;
}

.ac-status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 700;
  padding: 5px 12px;
  border-radius: 14px;
}

.ac-status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}

.ac-s-published {
  background: #dcfce7;
  color: #15803d;
}

.ac-s-published .ac-status-dot {
  background: #16a34a;
}

.ac-s-under-review {
  background: #fef3c7;
  color: #92400e;
}

.ac-s-under-review .ac-status-dot {
  background: #d97706;
}

.ac-s-draft {
  background: #f3f4f6;
  color: #6b7280;
}

.ac-s-draft .ac-status-dot {
  background: #9ca3af;
}

.ac-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
}

.ac-act-btn {
  background: none;
  border: none;
  padding: 4px;
  display: flex;
  align-items: center;
  cursor: pointer;
  border-radius: 5px;
  transition: opacity 0.12s;
}

.ac-act-btn svg {
  width: 16px;
  height: 16px;
}

.ac-act-view {
  color: #2563eb;
}

.ac-act-edit {
  color: #6b7280;
}

.ac-act-more {
  color: #9ca3af;
  font-size: 16px;
}

.ac-act-btn:hover {
  opacity: 0.6;
}

.ac-empty-row {
  text-align: center;
  padding: 32px !important;
  color: #9ca3af;
  font-size: 13.5px;
}

/* Pagination */
.ac-table-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  flex-wrap: wrap;
  gap: 12px;
  border-top: 1px solid #f0f2f5;
}

.ac-showing {
  font-size: 13px;
  color: #6b7280;
}

.ac-showing strong {
  color: #1a1d23;
  font-weight: 700;
}

.ac-pagination {
  display: flex;
  align-items: center;
  gap: 6px;
}

.ac-page-btn {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: #fff;
  border: 1px solid #e2e5ec;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  cursor: pointer;
  transition: all 0.15s;
  font-family: inherit;
}

.ac-page-btn:hover:not(:disabled) {
  border-color: #2563eb;
  color: #2563eb;
}

.ac-page-btn:disabled {
  color: #d1d5db;
  cursor: not-allowed;
}

.ac-page-active {
  background: #2563eb !important;
  border-color: #2563eb !important;
  color: #fff !important;
}

.ac-page-ellipsis {
  font-size: 13px;
  color: #9ca3af;
  padding: 0 2px;
}

/* Footer */
.ac-footer {
  text-align: center;
  padding: 16px 0 8px;
  font-size: 12px;
  color: #9ca3af;
  border-top: 1px solid #e8eaed;
}

/* Responsive */
@media (max-width: 1200px) {
  .ac-stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .ac-stats-grid {
    grid-template-columns: 1fr 1fr;
  }
  
  .ac-page-hdr {
    flex-direction: column;
  }
  
  .ac-filter-row {
    flex-direction: column;
    align-items: stretch;
  }
  
  .ac-filter-search {
    min-width: auto;
  }
}

@media (max-width: 480px) {
  .ac-stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>