<template>
  <div class="as-shell">

    <!-- ── SIDEBAR ── -->
    <aside class="as-sidebar">
      <div class="as-brand">
        <div class="as-brand-name">EduGrowth</div>
        <div class="as-brand-sub">Admin Console</div>
      </div>

      <ul class="as-nav">
        <li v-for="item in navItems" :key="item.label" :class="{ 'as-nav-active': item.active }">
          <a href="#" @click.prevent="navigate(item)">
            <span class="as-nav-icon" v-html="item.icon"></span>
            {{ item.label }}
          </a>
        </li>
      </ul>

      <div class="as-sidebar-footer">
       
        <a href="/login" class="as-footer-link as-logout" @click.prevent="logout">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          Logout
        </a>
      </div>
    </aside>

    <!-- ── MAIN ── -->
    <div class="as-main">

      <!-- Topbar -->
      <header class="as-topbar">
        <div class="as-search-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input v-model="globalSearch" type="text" placeholder="Search students, courses, or analytics..." />
        </div>
        <div class="as-topbar-right">
          <button class="as-icon-btn" title="Notifications">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
            <span class="as-notif-dot"></span>
          </button>
          <button class="as-icon-btn" title="Help">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          </button>
          <div class="as-topbar-divider"></div>
          <div class="as-user-chip">
            <div class="as-user-info">
              <div class="as-user-name">{{ adminUser.name }}</div>
              <div class="as-user-role">{{ adminUser.role }}</div>
            </div>
            <div class="as-user-av">
              <img src="https://i.pravatar.cc/80?img=14" alt="Admin" />
            </div>
          </div>
        </div>
      </header>

      <!-- Body -->
      <div class="as-body">

        <div class="as-breadcrumb">Admin Console</div>

        <!-- Page header -->
        <div class="as-page-hdr">
          <div>
            <h1 class="as-page-title">Student Directory</h1>
            <div class="as-page-meta">
              <span class="as-total-badge">{{ totalStudents.toLocaleString() }} Total Students</span>
              <span class="as-growth">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
                {{ growthRate }} this month
              </span>
            </div>
          </div>
          <div class="as-hdr-actions">
            <button class="as-btn-export" @click="exportCSV">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Export CSV
            </button>
            <button class="as-btn-add" @click="addStudent">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>
              Add New Student
            </button>
          </div>
        </div>

        <!-- Filter bar -->
        <div class="as-filter-bar">
          <div class="as-filter-search">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input v-model="filterQuery" type="text" placeholder="Filter by name, email or ID..." />
          </div>
          <div class="as-select-wrap">
            <select v-model="statusFilter" class="as-select">
              <option value="All">Status: All</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
            <svg class="as-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
          </div>
          <div class="as-select-wrap">
            <select v-model="gradeFilter" class="as-select">
              <option value="All">Grade: All</option>
              <option v-for="g in gradeOptions" :key="g" :value="g">{{ g }}</option>
            </select>
            <svg class="as-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
          </div>
          <button class="as-btn-filter-icon" title="More filters" @click="moreFilters">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
          </button>
        </div>

        <!-- Table -->
        <div class="as-table-card">
          <div class="as-table-scroll">
            <table class="as-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Grade</th>
                  <th>Enrolled Courses</th>
                  <th>Academic Standing</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="student in filteredStudents" :key="student.id">
                  <td>
                    <div class="as-student-cell">
                      <div class="as-av" :style="{ background: student.avatarColor }">{{ student.initials }}</div>
                      <div>
                        <div class="as-student-name">{{ student.name }}</div>
                        <div class="as-student-email">{{ student.email }}</div>
                      </div>
                    </div>
                  </td>
                  <td class="as-td-grade">{{ student.grade }}</td>
                  <td>
                    <span class="as-courses-count">{{ student.courses }}</span>
                    <span class="as-courses-lbl"> Active</span>
                  </td>
                  <td>
                    <span class="as-standing" :class="'as-st-' + standingKey(student.standing)">
                      <span class="as-standing-dot"></span>{{ student.standing }}
                    </span>
                  </td>
                  <td>
                    <span class="as-status-badge" :class="'as-status-' + student.status.toLowerCase()">{{ student.status }}</span>
                  </td>
                  <td>
                    <div class="as-actions">
                      <div class="as-action-menu-wrapper" :class="{ 'as-action-menu-open': activeActionMenuId === student.id }">
                        <button class="as-act-btn as-act-more" title="More" @click.stop="toggleActionMenu(student)">⋮</button>
                        <div v-if="activeActionMenuId === student.id" class="as-action-menu">
                          <button class="as-action-menu-item" @click.stop="viewStudentDetails(student)">
                            View Details
                          </button>
                        </div>
                      </div>
                    </div>
                  </td>
                </tr>
                <tr v-if="filteredStudents.length === 0">
                  <td colspan="6" class="as-empty-row">No students match your filters.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Pagination -->
          <div class="as-table-footer">
            <span class="as-showing">
              Showing <strong>{{ rangeStart }}-{{ rangeEnd }}</strong> of <strong>{{ totalStudents.toLocaleString() }}</strong> students
            </span>
            <div class="as-pagination">
              <button class="as-page-btn" :disabled="currentPage === 1" @click="prevPage">‹</button>
              <button v-for="p in visiblePages" :key="p" class="as-page-btn" :class="{ 'as-page-active': p === currentPage }" @click="goToPage(p)">{{ p }}</button>
              <span class="as-page-ellipsis">…</span>
              <button class="as-page-btn" @click="goToPage(lastPage)">{{ lastPage }}</button>
              <button class="as-page-btn" :disabled="currentPage === lastPage" @click="nextPage">›</button>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script>
import api from '../../axios';

export default {
  name: 'AdminStudent',
  data() {
    return {
      globalSearch: '', filterQuery: '', statusFilter: 'All', gradeFilter: 'All',
      currentPage: 1, pageSize: 5, totalStudents: 0, growthRate: '+4.2%',
      adminUser: { name: 'Director Admin', role: 'PREMIUM PLAN' },
      loading: false,
      errorMessage: '',
      activeActionMenuId: null,
      navItems: [
        { label: 'Overview', route: '/admin',          active: false, icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>' },
        { label: 'Students', route: '/admin/students', active: true,  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>' },
        { label: 'Tutors',   route: '/admin/tutors',   active: false, icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' },
        { label: 'Courses',  route: '/admin/courses',  active: false, icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>' },
      ],
      gradeOptions: ['Basic 1', 'Basic 2', 'Basic 3', 'Basic 4', 'Basic 5', 'Basic 6', 'GSS1', 'GSS2', 'GSS3', 'SS1', 'SS2', 'SS3'],
      students: [],
      initialStudents: [
        { id:1, name:'Adewale Titi',  email:'titi.j@example.edu',    grade:'Basic 4', courses:6, standing:'High',    status:'Active',   initials:'AJ', avatarColor:'#5b6ee8' },
        { id:2, name:'Akin wale',    email:'wale.p@example.edu',    grade:'SS2', courses:4, standing:'High',    status:'Active',   initials:'MP', avatarColor:'#d97706' },
        { id:3, name:'Sodiq salam',     email:'l.salam@example.edu',    grade:'Basic 2',  courses:5, standing:'Average', status:'Inactive', initials:'LC', avatarColor:'#0ea5e9' },
        { id:4, name:'Sarah James', email:'s.jenkins@example.edu', grade:'GSS3', courses:7, standing:'At-Risk', status:'Active',   initials:'SJ', avatarColor:'#c2410c' },
        { id:5, name:'David Okoro',   email:'d.okoro@example.edu',   grade:'Basic 6', courses:5, standing:'High',    status:'Active',   initials:'DO', avatarColor:'#1e293b' },
      ],
    }
  },
  computed: {
    filteredStudents() {
      const q = this.filterQuery.toLowerCase().trim()
      return this.students.filter(s => {
        const textOk   = !q || s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q) || String(s.id).includes(q)
        const statusOk = this.statusFilter === 'All' || s.status === this.statusFilter
        const gradeOk  = this.gradeFilter  === 'All' || s.grade  === this.gradeFilter
        return textOk && statusOk && gradeOk
      })
    },
    rangeStart()  { return (this.currentPage - 1) * this.pageSize + 1 },
    rangeEnd()    { return Math.min(this.currentPage * this.pageSize, this.totalStudents) },
    visiblePages() {
      const pages = []
      const last = this.lastPage
      for (let i = 1; i <= Math.min(3, last); i += 1) {
        pages.push(i)
      }
      return pages
    },
    lastPage() {
      return Math.max(1, Math.ceil(this.totalStudents / this.pageSize))
    },
  },
  methods: {
    standingKey(s)   { return s.toLowerCase().replace(/\s+/g, '-') },
    navigate(item)   { this.navItems.forEach(n => (n.active = false)); item.active = true; this.$router.push(item.route) },
    async loadStudents() {
      this.loading = true;
      this.errorMessage = '';

      try {
        const response = await api.get('/admin/students');
        const payload = response?.data;
        const students = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.data)
            ? payload.data
            : Array.isArray(payload?.students)
              ? payload.students
              : [];

        this.students = students.map((item, index) => {
          const fullName = item.name || `${item.first_name || ''} ${item.last_name || ''}`.trim() || `Student ${index + 1}`;
          const email = item.email || item.user_email || item.username || '';
          const grade = item.grade || item.level || 'N/A';
          const status = item.status || (item.is_active ? 'Active' : 'Inactive') || 'Active';
          const standing = item.standing || item.academic_standing || 'Average';
          const courses = Number(item.courses || item.enrolled_courses || item.course_count || 0);
          const initials = fullName.split(' ').map(part => part[0] || '').slice(0, 2).join('').toUpperCase();
          const avatarColor = item.avatar_color || item.color || '#4f46e5';

          return {
            id: item.id || item.student_id || index + 1,
            name: fullName,
            email,
            grade,
            courses,
            standing,
            status,
            initials,
            avatarColor,
          };
        });

        this.totalStudents = this.students.length;
      } catch (error) {
        this.students = this.initialStudents;
        this.totalStudents = this.initialStudents.length;

        const status = error?.response?.status;
        const message = error?.response?.data?.message || error?.response?.data?.error;

        if (status === 404) {
          this.errorMessage = 'Student endpoint not found. Showing local fallback data.';
        } else if (message) {
          this.errorMessage = message;
        } else {
          this.errorMessage = 'Unable to load students from the backend. Showing fallback data.';
        }
      } finally {
        this.loading = false;
      }
    },
    newCourse()      { alert('Opening new course wizard…') },
    logout()         { this.$router.push('/login') },
    exportCSV()      { alert('Exporting student directory as CSV…') },
    addStudent()     { alert('Opening add new student form…') },
    moreFilters()    { alert('Opening advanced filters…') },
    viewStudent(s)   { alert(`Viewing profile: ${s.name}`) },
    editStudent(s)   { alert(`Editing: ${s.name}`) },
    moreOptions(s)   { alert(`More options for: ${s.name}`) },
    toggleActionMenu(student) {
      this.activeActionMenuId = this.activeActionMenuId === student.id ? null : student.id;
    },
    viewStudentDetails(student) {
      this.activeActionMenuId = null;
      this.$router.push({ name: 'AdminStudentDetails', params: { id: student.id } });
    },
    goToPage(p)      { this.currentPage = p },
    prevPage()       { if (this.currentPage > 1) this.currentPage-- },
    nextPage()       { if (this.currentPage < this.lastPage) this.currentPage++ },
    handleClickOutside(event) {
      // Close dropdown if clicking outside
      const dropdowns = document.querySelectorAll('.as-action-menu-wrapper');
      let clickedInside = false;
      
      dropdowns.forEach(dropdown => {
        if (dropdown.contains(event.target)) {
          clickedInside = true;
        }
      });
      
      if (!clickedInside) {
        this.activeActionMenuId = null;
      }
    },
  },
  mounted() {
    this.loadStudents();
    document.addEventListener('click', this.handleClickOutside);
  },
  beforeUnmount() {
    document.removeEventListener('click', this.handleClickOutside);
  }
};
</script>

<style src="./AdminStudent.css"></style>
