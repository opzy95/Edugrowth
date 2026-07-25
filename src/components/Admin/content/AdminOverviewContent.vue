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
import api from '../../../axios.js'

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

<style>
/* Overview Content Styles */

/* ── Welcome + actions ───────────────────────── */
.adm-welcome { display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 16px; }
.adm-welcome-title { font-size: 30px; font-weight: 700; color: #1a1d23; letter-spacing: -0.5px; margin-bottom: 4px; }
.adm-welcome-sub   { font-size: 14px; color: #6b7280; }

.adm-action-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }

/* ── Stats grid ──────────────────────────────── */
.adm-stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.adm-stat-card {
  background: #fff; border: 1px solid #e8eaed;
  border-radius: 14px; padding: 18px 20px;
}

.adm-stat-top {
  display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;
}
.adm-stat-label { font-size: 13px; font-weight: 600; color: #374151; }

.adm-stat-icon {
  width: 34px; height: 34px; border-radius: 9px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.adm-stat-icon svg { width: 16px; height: 16px; }
.adm-icon-blue  { background: #dbeafe; color: #2563eb; }
.adm-icon-amber { background: #fef3c7; color: #b45309; }
.adm-icon-green { background: #dcfce7; color: #16a34a; }
.adm-icon-navy  { background: #2563eb; color: #fff; }

.adm-stat-value { font-size: 26px; font-weight: 800; color: #1a1d23; letter-spacing: -0.4px; line-height: 1; margin-bottom: 8px; }
.adm-stat-sub   { font-size: 12px; font-weight: 600; color: #6b7280; }
.adm-sub-green  { color: #16a34a; }
.adm-sub-blue   { color: #2563eb; }

/* ── Mid grid ────────────────────────────────── */
.adm-mid-grid {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 18px;
  align-items: start;
}

.adm-card-header {
  display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px;
}
.adm-card-title { font-size: 16px; font-weight: 700; color: #1a1d23; }

/* Alerts */
.adm-alerts-card { background: #fff; border: 1px solid #e8eaed; border-radius: 14px; padding: 20px; }
.adm-urgent-pill  { background: #fee2e2; color: #dc2626; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 12px; }
.adm-alert-list   { display: flex; flex-direction: column; gap: 16px; margin-bottom: 16px; }

.adm-alert-item {
  display: flex; gap: 12px;
  border-left: 3px solid transparent; padding-left: 12px;
}
.adm-al-red   { border-left-color: #dc2626; }
.adm-al-amber { border-left-color: #b45309; }
.adm-al-blue  { border-left-color: #2563eb; }

.adm-al-icon {
  width: 32px; height: 32px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.adm-al-icon svg { width: 14px; height: 14px; }
.adm-al-icon.adm-al-red   { background: #fee2e2; color: #dc2626; }
.adm-al-icon.adm-al-amber { background: #fef3c7; color: #b45309; }
.adm-al-icon.adm-al-blue  { background: #dbeafe; color: #2563eb; }

.adm-al-title { font-size: 13.5px; font-weight: 700; color: #1a1d23; margin-bottom: 2px; }
.adm-al-desc  { font-size: 12px; color: #6b7280; line-height: 1.5; margin-bottom: 4px; }
.adm-al-time  { font-size: 11px; color: #9ca3af; font-weight: 500; }

.adm-view-all {
  display: block; text-align: center; color: #2563eb;
  font-size: 13px; font-weight: 600; padding-top: 14px;
  border-top: 1px solid #f0f2f5; text-decoration: none; transition: opacity 0.12s;
}
.adm-view-all:hover { opacity: 0.7; }

/* Submissions */
.adm-sub-card { background: #fff; border: 1px solid #e8eaed; border-radius: 14px; overflow: hidden; }
.adm-sub-card .adm-card-header { padding: 18px 22px 0; }
.adm-see-all  { font-size: 13px; font-weight: 600; color: #2563eb; text-decoration: none; transition: opacity 0.12s; }
.adm-see-all:hover { opacity: 0.7; }

.adm-table-wrap { overflow-x: auto; }

.adm-table { width: 100%; border-collapse: collapse; }
.adm-table thead th {
  text-align: left; padding: 10px 20px 10px;
  font-size: 10px; font-weight: 700; color: #9ca3af;
  text-transform: uppercase; letter-spacing: 0.5px;
  border-bottom: 1px solid #f0f2f5; white-space: nowrap;
}
.adm-table thead th:last-child { text-align: right; }
.adm-table tbody tr { border-bottom: 1px solid #f0f2f5; transition: background 0.1s; }
.adm-table tbody tr:last-child { border-bottom: none; }
.adm-table tbody tr:hover { background: #fafbfc; }
.adm-table tbody td { padding: 14px 20px; vertical-align: middle; font-size: 13px; }

.adm-course-cell { display: flex; align-items: center; gap: 11px; }
.adm-course-thumb {
  width: 36px; height: 36px; border-radius: 9px;
  display: flex; align-items: center; justify-content: center;
  font-size: 14px; font-weight: 700; flex-shrink: 0;
}
.adm-thumb-blue  { background: #dbeafe; color: #2563eb; }
.adm-thumb-green { background: #dcfce7; color: #16a34a; }
.adm-thumb-gray  { background: #f3f4f6; color: #6b7280; }
.adm-thumb-navy  { background: #dbeafe; color: #1e3a8a; }

.adm-course-name { font-size: 13px; font-weight: 700; color: #1a1d23; }
.adm-course-cat  { font-size: 11.5px; color: #9ca3af; margin-top: 1px; }
.adm-td-tutor    { color: #374151; font-weight: 500; }
.adm-td-date     { color: #6b7280; font-weight: 500; white-space: nowrap; }

.adm-status-badge {
  font-size: 11px; font-weight: 700; padding: 4px 11px;
  border-radius: 12px; display: inline-block; white-space: nowrap;
}
.adm-status-pending   { background: #fef3c7; color: #92400e; }
.adm-status-published { background: #dcfce7; color: #15803d; }
.adm-status-draft     { background: #e5e7eb; color: #4b5563; }

.adm-action-cell { display: flex; align-items: center; justify-content: flex-end; gap: 10px; }
.adm-act-btn {
  background: none; border: none; color: #2563eb;
  font-size: 15px; padding: 3px; display: flex; align-items: center;
  cursor: pointer; transition: opacity 0.12s; border-radius: 5px;
}
.adm-act-btn svg { width: 16px; height: 16px; }
.adm-act-dots { color: #9ca3af; }
.adm-act-btn:hover { opacity: 0.65; }

/* ── Bottom grid ─────────────────────────────── */
.adm-bottom-grid {
  display: grid;
  grid-template-columns: 300px 1fr 1fr;
  gap: 18px;
  align-items: start;
}

.adm-impact-banner {
  border-radius: 14px; overflow: hidden; position: relative;
  min-height: 190px;
  background: linear-gradient(160deg, #0a1628 0%, #1a3a6b 50%, #2c5aa8 100%);
  display: flex; align-items: flex-end; cursor: pointer;
}
.adm-impact-banner::after {
  content: '';
  position: absolute; inset: 0;
  background: linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 55%);
}
.adm-impact-content { position: relative; z-index: 2; padding: 18px; color: #fff; }
.adm-impact-title   { font-size: 18px; font-weight: 800; margin-bottom: 5px; }
.adm-impact-desc    { font-size: 12px; color: rgba(255,255,255,0.82); line-height: 1.5; }

.adm-metric-card { background: #fff; border: 1px solid #e8eaed; border-radius: 14px; padding: 20px; }
.adm-metric-hdr  { display: flex; align-items: baseline; gap: 8px; margin-bottom: 14px; flex-wrap: wrap; }
.adm-metric-title { font-size: 14px; font-weight: 700; color: #1a1d23; }
.adm-metric-val   { font-size: 14px; font-weight: 700; }
.adm-metric-val.green { color: #16a34a; }
.adm-metric-val.blue  { color: #2563eb; }
.adm-metric-track { height: 7px; background: #e8eaed; border-radius: 4px; overflow: hidden; margin-bottom: 12px; }
.adm-metric-fill  { height: 100%; border-radius: 4px; transition: width 0.4s; }
.adm-metric-fill.green { background: #16a34a; }
.adm-metric-fill.blue  { background: #2563eb; }
.adm-metric-desc { font-size: 12px; color: #6b7280; line-height: 1.5; }

/* ── Responsive ──────────────────────────────── */
@media (max-width: 1200px) {
  .adm-stats-grid  { grid-template-columns: repeat(2, 1fr); }
  .adm-mid-grid    { grid-template-columns: 1fr; }
  .adm-bottom-grid { grid-template-columns: 1fr 1fr; }
}

@media (max-width: 900px) {
  .adm-bottom-grid { grid-template-columns: 1fr; }
}

@media (max-width: 480px) {
  .adm-stats-grid { grid-template-columns: 1fr; }
}
</style>