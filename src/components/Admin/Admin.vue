<template>
  <div class="adm-shell">

    <!-- ── SIDEBAR ── -->
    <aside class="adm-sidebar">
      <div class="adm-brand">
        <div class="adm-brand-name">EduGrowth</div>
        <div class="adm-brand-sub">Admin Portal</div>
      </div>

      <ul class="adm-nav">
        <li v-for="item in navItems" :key="item.label" :class="{ 'adm-nav-active': item.active }">
          <a href="#" @click.prevent="navigate(item)">
            <span class="adm-nav-icon" v-html="item.icon"></span>
            {{ item.label }}
          </a>
        </li>
      </ul>

      <div class="adm-sidebar-footer">
        <div class="adm-divider"></div>
       
        <a href="#" class="adm-footer-link adm-logout" @click.prevent="logout">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          Logout
        </a>
      </div>
    </aside>

    <!-- ── MAIN ── -->
    <div class="adm-main">

      <!-- Topbar -->
      <header class="adm-topbar">
        <span class="adm-page-heading">Overview</span>

        <div class="adm-search-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input v-model="searchQuery" type="text" placeholder="Search data..." />
        </div>

        <div class="adm-topbar-right">
          <button class="adm-icon-btn" title="Notifications">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
            <span class="adm-notif-dot"></span>
          </button>
          <button class="adm-icon-btn" title="Help">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          </button>
          <div class="adm-user-chip">
            <div class="adm-user-av">
              <img src="https://i.pravatar.cc/80?img=12" alt="Admin" />
            </div>
            <div>
              <div class="adm-user-name">{{ adminUser.name }}</div>
              <div class="adm-user-role">{{ adminUser.role }}</div>
            </div>
          </div>
        </div>
      </header>

      <!-- Page body -->
      <div class="adm-body">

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
              <table class="adm-table">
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
                    <td class="adm-td-tutor">{{ course.tutor }}</td>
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
    </div>
  </div>
</template>

<script>
export default {
  name: 'AdminOverview',
  data() {
    return {
      searchQuery: '',
      adminUser: { name: 'Admin User', role: 'SUPER ADMIN' },
      navItems: [
        { label: 'Overview', route: '/admin',          active: true,  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>' },
        { label: 'Students', route: '/admin/students', active: false, icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>' },
        { label: 'Tutors',   route: '/admin/tutors',   active: false, icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' },
        { label: 'Courses',  route: '/admin/courses',  active: false, icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>' },
      ],
      stats: [
        { label: 'Total Students',   value: '12,842',     sub: '↗ +8.4% this month',      subClass: 'adm-sub-green', iconBg: 'adm-icon-blue',  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>' },
        { label: 'Total Tutors',     value: '412',         sub: '↗ +12 new applicants',    subClass: 'adm-sub-green', iconBg: 'adm-icon-amber', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' },
        { label: 'Active Courses',   value: '86',          sub: '✓ 94% completion rate',   subClass: '',              iconBg: 'adm-icon-green', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>' },
        { label: 'Platform Revenue', value: '$54,210.00',  sub: '↑ 15% increase',          subClass: 'adm-sub-blue',  iconBg: 'adm-icon-navy',  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>' },
      ],
      alerts: [
        { title: 'Pending Verification', desc: "Dr. Aris Thorne submitted credentials for 'Advanced Physics'.", time: '2 hours ago', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>', color: 'red' },
        { title: 'Flagged Content',      desc: "Module 4 in 'Modern History' contains broken external links.",  time: '5 hours ago', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>', color: 'amber' },
        { title: 'High Volume Tickets',  desc: 'Student login issues reported in the APAC region.',             time: 'Yesterday',   icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>', color: 'blue' },
      ],
      courses: [
        { id:1, name:'Quantum Mechanics 101', category:'Science & Tech',  tutor:'Prof. Sarah Jenkins', date:'Oct 24, 2023', status:'Pending Review', statusClass:'pending',   initial:'Q', thumbColor:'blue'  },
        { id:2, name:'Mastering Watercolor',  category:'Creative Arts',   tutor:'Elena Rodriguez',     date:'Oct 22, 2023', status:'Published',      statusClass:'published', initial:'M', thumbColor:'green' },
        { id:3, name:'Economics for Teens',   category:'Social Sciences', tutor:'Marcus T. Lee',       date:'Oct 21, 2023', status:'Draft',          statusClass:'draft',     initial:'E', thumbColor:'gray'  },
        { id:4, name:'Linear Algebra Prep',   category:'Mathematics',     tutor:'Dr. Simon Ng',        date:'Oct 20, 2023', status:'Pending Review', statusClass:'pending',   initial:'L', thumbColor:'navy'  },
      ],
      impactSummary: { text: 'EduGrowth reached 1M lesson minutes this week.' },
      lmsPerformance: { uptime: 99.9, desc: 'All server clusters operating normally in us-east-1.' },
      storage: { percentFull: 64, used: 420, total: '1TB' },
    }
  },
  computed: {
    urgentCount() { return this.alerts.length },
  },
  methods: {
    setNav(item) { this.navItems.forEach(n => (n.active = false)); item.active = true },
    navigate(item) { this.navItems.forEach(n => (n.active = false)); item.active = true; if (item.route) this.$router.push(item.route) },
    newCourse()          { alert('Opening new course wizard…') },
    logout()             { if (confirm('Log out?')) this.$router.push('/login') },
    inviteTutor()        { alert('Opening invite tutor form…') },
    generateReport()     { alert('Generating report…') },
    globalAnnouncement() { alert('Opening global announcement composer…') },
    viewAllNotifications(){ alert('Navigating to all task notifications…') },
    seeFullList()        { alert('Navigating to full course submissions list…') },
    viewCourse(course)   { alert(`Viewing: ${course.name}`) },
    moreOptions(course)  { alert(`More options for: ${course.name}`) },
    viewImpactSummary()  { alert('Opening impact summary report…') },
  },
}
</script>

<style src="./Admin.css"></style>
