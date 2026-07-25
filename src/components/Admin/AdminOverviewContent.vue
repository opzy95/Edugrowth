<template>
  <div>
    <!-- Welcome -->
    <div>
      <h1 class="adm-welcome-title">Welcome back, Admin</h1>
      <p class="adm-welcome-sub">Here's what's happening across EduGrowth today.</p>
    </div>

    <!-- Stats -->
    <div class="adm-stats-grid">
      <div v-for="stat in stats" :key="stat.label" class="adm-stat-card">
        <div class="adm-stat-top">
          <span class="adm-stat-label">{{ stat.label }}</span>
          <div class="adm-stat-icon" :class="stat.iconBg">
            <span v-html="stat.icon"></span>
          </div>
        </div>
        <div class="adm-stat-value">{{ stat.value }}</div>
        <div class="adm-stat-sub" :class="stat.subClass">{{ stat.sub }}</div>
      </div>
    </div>

    <!-- Mid grid: Alerts + Submissions -->
    <div class="adm-mid-grid">
      <!-- Alerts -->
      <div class="adm-alerts-card">
        <div class="adm-card-header">
          <span class="adm-card-title">Alerts</span>
          <span class="adm-urgent-pill">{{ urgentCount }} URGENT</span>
        </div>
        <div class="adm-alert-list">
          <div v-for="(al, i) in alerts" :key="i" class="adm-alert-item" :class="'adm-al-' + al.color">
            <div class="adm-al-icon" :class="'adm-al-' + al.color" v-html="al.icon"></div>
            <div class="adm-al-body">
              <div class="adm-al-title">{{ al.title }}</div>
              <div class="adm-al-desc">{{ al.desc }}</div>
              <div class="adm-al-time">{{ al.time }}</div>
            </div>
          </div>
        </div>
        <a href="#" class="adm-view-all" @click.prevent="viewAllNotifications">View All Task Notifications</a>
      </div>

      <!-- Submissions -->
      <div class="adm-sub-card">
        <div class="adm-card-header">
          <span class="adm-card-title">Newest Course Submissions</span>
          <a href="#" class="adm-see-all" @click.prevent="seeFullList">See full list</a>
        </div>
        <div class="adm-table-wrap">
          <div v-if="isLoadingCourses" style="padding: 20px; text-align: center; color: #6b7280;">Loading courses...</div>
          <div v-else-if="courses.length === 0" style="padding: 20px; text-align: center; color: #6b7280;">No courses found.</div>
          <table v-else class="adm-table">
            <thead>
              <tr>
                <th>Course Name</th>
                <th>Tutor</th>
                <th>Submission Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="course in courses" :key="course.id">
                <td>
                  <div class="adm-course-cell">
                    <div class="adm-course-thumb" :class="'adm-thumb-' + course.thumbColor">{{ course.initial }}</div>
                    <div>
                      <div class="adm-course-name">{{ course.name }}</div>
                      <div class="adm-course-cat">{{ course.category }}</div>
                    </div>
                  </div>
                </td>
                <td class="adm-td-tutor">
                  <div>
                    <div style="font-weight: 600;">{{ course.tutor }}</div>
                    <div style="font-size: 12px; color: #9ca3af;">{{ course.tutorEmail }}</div>
                  </div>
                </td>
                <td class="adm-td-date">{{ course.date }}</td>
                <td><span class="adm-status-badge" :class="'adm-status-' + course.statusClass">{{ course.status }}</span></td>
                <td>
                  <div class="adm-action-cell">
                    <button class="adm-act-btn" @click="viewCourse(course)">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    </button>
                    <button class="adm-act-btn adm-act-dots" @click="moreOptions(course)">⋮</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Bottom grid: Impact + Metrics -->
    <div class="adm-bottom-grid">
      <div class="adm-impact-banner" @click="viewImpactSummary">
        <div class="adm-impact-content">
          <div class="adm-impact-title">Impact Summary</div>
          <div class="adm-impact-desc">{{ impactSummary.text }}</div>
        </div>
      </div>

      <div class="adm-metric-card">
        <div class="adm-metric-hdr">
          <span class="adm-metric-title">LMS Performance</span>
          <span class="adm-metric-val green">{{ lmsPerformance.uptime }}% Uptime</span>
        </div>
        <div class="adm-metric-track">
          <div class="adm-metric-fill green" :style="{ width: lmsPerformance.uptime + '%' }"></div>
        </div>
        <p class="adm-metric-desc">{{ lmsPerformance.desc }}</p>
      </div>

      <div class="adm-metric-card">
        <div class="adm-metric-hdr">
          <span class="adm-metric-title">Storage Capacity</span>
          <span class="adm-metric-val blue">{{ storage.percentFull }}% Full</span>
        </div>
        <div class="adm-metric-track">
          <div class="adm-metric-fill blue" :style="{ width: storage.percentFull + '%' }"></div>
        </div>
        <p class="adm-metric-desc">{{ storage.used }}GB used of {{ storage.total }} allocated for course assets.</p>
      </div>
    </div>
  </div>
</template>

<script>
import api from '../../axios.js'

export default {
  name: 'AdminOverviewContent',
  data() {
    return {
      isLoadingCourses: false,
      stats: [
        { label: 'Total Students',   value: '0',           sub: '↗ +8.4% this month',      subClass: 'adm-sub-green', iconBg: 'adm-icon-blue',  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>' },
        { label: 'Total Tutors',     value: '0',           sub: '↗ +12 new applicants',    subClass: 'adm-sub-green', iconBg: 'adm-icon-amber', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' },
        { label: 'Active Courses',   value: '0',           sub: '✓ 94% completion rate',   subClass: '',              iconBg: 'adm-icon-green', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>' },
        { label: 'Platform Revenue', value: '$0.00',       sub: '↑ 15% increase',          subClass: 'adm-sub-blue',  iconBg: 'adm-icon-navy',  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>' },
      ],
      alerts: [
        { title: 'Pending Verification', desc: "Dr. Aris Thorne submitted credentials for 'Advanced Physics'.", time: '2 hours ago', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>', color: 'red' },
        { title: 'Flagged Content',      desc: "Module 4 in 'Modern History' contains broken external links.",  time: '5 hours ago', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>', color: 'amber' },
        { title: 'High Volume Tickets',  desc: 'Student login issues reported in the APAC region.',             time: 'Yesterday',   icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>', color: 'blue' },
      ],
      courses: [],
      impactSummary: { text: 'EduGrowth reached 1M lesson minutes this week.' },
      lmsPerformance: { uptime: 99.9, desc: 'All server clusters operating normally in us-east-1.' },
      storage: { percentFull: 64, used: 420, total: '1TB' },
    }
  },
  computed: {
    urgentCount() { return this.alerts.length },
  },
  async mounted() {
    await this.loadDashboardStats()
  },
  methods: {
    async loadDashboardStats() {
      try {
        console.log('[AdminOverview] Loading dashboard stats from /admin/stats...')
        const response = await api.get('/admin/stats')
        
        console.log('[AdminOverview] Stats response:', response.data)
        
        if (response.data && response.data.stats) {
          const statsData = response.data.stats
          const recentSubs = response.data.recent_submissions || []
          
          // Update stats cards with correct values
          this.stats[0].value = String(statsData.total_students?.value || 0).toLocaleString()
          this.stats[0].sub = statsData.total_students?.change_label ? `${statsData.total_students.change_label} this month` : '↗ +8.4% this month'
          
          this.stats[1].value = String(statsData.total_tutors?.value || 0).toString()
          this.stats[1].sub = statsData.total_tutors?.label || '↗ +12 new applicants'
          
          this.stats[2].value = String(statsData.active_courses?.value || 0).toString()
          this.stats[2].sub = statsData.active_courses?.label || '✓ 94% completion rate'
          
          this.stats[3].value = statsData.platform_revenue?.value || '$0.00'
          this.stats[3].sub = statsData.platform_revenue?.change_label || '↑ 15% increase'
          
          console.log('[AdminOverview] ✓ Stats updated:', {
            students: this.stats[0].value,
            tutors: this.stats[1].value,
            courses: this.stats[2].value,
            revenue: this.stats[3].value,
          })
          
          // Map recent submissions to display format
          if (recentSubs && recentSubs.length > 0) {
            this.courses = recentSubs.slice(0, 4).map((course, idx) => {
              const colors = ['blue', 'green', 'gray', 'navy']
              const initial = (course.title || 'C').charAt(0).toUpperCase()
              
              return {
                id: course.id || idx + 1,
                name: course.title || 'Untitled Course',
                category: course.subject || 'General',
                tutor: course.tutor || 'Unknown',
                tutorEmail: course.tutor_email || 'no-email@example.com',
                date: course.submission_date || 'Recently added',
                status: course.status || 'Published',
                statusClass: (course.status || 'published').toLowerCase().replace(/\s+/g, ''),
                initial: initial,
                thumbColor: colors[idx % colors.length],
              }
            })
            
            console.log('[AdminOverview] ✓ Recent submissions loaded:', this.courses.length)
          }
        }
      } catch (error) {
        console.error('[AdminOverview] Error loading dashboard stats:', error)
        console.log('[AdminOverview] Error details:', error.response?.data || error.message)
      }
    },
    viewAllNotifications(){ alert('Navigating to all task notifications…') },
    seeFullList()        { alert('Navigating to full course submissions list…') },
    viewCourse(course)   { alert(`Viewing: ${course.name}`) },
    moreOptions(course)  { alert(`More options for: ${course.name}`) },
    viewImpactSummary()  { alert('Opening impact summary report…') },
  },
}
</script>

<style src="../Admin/Admin.css"></style>