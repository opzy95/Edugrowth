<template>
  <div>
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
</template>

<script>
import api from '../../../axios';

export default {
  name: 'AdminStudentsContent',
  data() {
    return {
      filterQuery: '', 
      statusFilter: 'All', 
      gradeFilter: 'All',
      currentPage: 1, 
      pageSize: 5, 
      totalStudents: 0, 
      growthRate: '+4.2%',
      loading: false,
      errorMessage: '',
      activeActionMenuId: null,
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
    exportCSV()      { alert('Exporting student directory as CSV…') },
    addStudent()     { alert('Opening add new student form…') },
    moreFilters()    { alert('Opening advanced filters…') },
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

<style>
/* Students Content Styles */

.as-page-hdr {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
  gap: 20px;
}

.as-page-title {
  font-size: 28px;
  font-weight: 800;
  color: #1a1d23;
  margin-bottom: 8px;
  letter-spacing: -0.5px;
}

.as-page-meta {
  display: flex;
  align-items: center;
  gap: 16px;
}

.as-total-badge {
  background: #dbeafe;
  color: #2563eb;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
}

.as-growth {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #16a34a;
  font-size: 13px;
  font-weight: 600;
}

.as-growth svg {
  width: 16px;
  height: 16px;
}

.as-hdr-actions {
  display: flex;
  gap: 12px;
}

.as-btn-export,
.as-btn-add {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}

.as-btn-export {
  background: #fff;
  color: #374151;
}

.as-btn-export:hover {
  border-color: #2563eb;
  color: #2563eb;
}

.as-btn-add {
  background: #2563eb;
  color: #fff;
  border-color: #2563eb;
}

.as-btn-add:hover {
  background: #1d4ed8;
}

.as-btn-export svg,
.as-btn-add svg {
  width: 16px;
  height: 16px;
}

.as-filter-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  padding: 16px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}

.as-filter-search {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 10px 14px;
}

.as-filter-search svg {
  width: 16px;
  height: 16px;
  color: #9ca3af;
}

.as-filter-search input {
  flex: 1;
  border: none;
  background: transparent;
  outline: none;
  font-size: 14px;
  color: #1f2937;
}

.as-filter-search input::placeholder {
  color: #9ca3af;
}

.as-select-wrap {
  position: relative;
}

.as-select {
  appearance: none;
  background: #fff;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  padding: 10px 32px 10px 12px;
  font-size: 13px;
  color: #374151;
  cursor: pointer;
  min-width: 140px;
}

.as-chevron {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  width: 16px;
  height: 16px;
  color: #9ca3af;
  pointer-events: none;
}

.as-btn-filter-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: #f3f4f6;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s;
}

.as-btn-filter-icon:hover {
  background: #e5e7eb;
}

.as-btn-filter-icon svg {
  width: 18px;
  height: 18px;
  color: #6b7280;
}

.as-table-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
}

.as-table-scroll {
  overflow-x: auto;
}

.as-table {
  width: 100%;
  border-collapse: collapse;
}

.as-table thead th {
  background: #f9fafb;
  padding: 12px 16px;
  text-align: left;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  color: #6b7280;
  letter-spacing: 0.5px;
  border-bottom: 1px solid #e5e7eb;
}

.as-table tbody tr {
  border-bottom: 1px solid #f3f4f6;
  transition: background-color 0.15s;
}

.as-table tbody tr:hover {
  background: #f9fafb;
}

.as-table tbody tr:last-child {
  border-bottom: none;
}

.as-table tbody td {
  padding: 16px;
  vertical-align: middle;
}

.as-student-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.as-av {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  flex-shrink: 0;
}

.as-student-name {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 2px;
}

.as-student-email {
  font-size: 12px;
  color: #6b7280;
}

.as-td-grade {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.as-courses-count {
  font-size: 16px;
  font-weight: 700;
  color: #1f2937;
}

.as-courses-lbl {
  font-size: 12px;
  color: #6b7280;
}

.as-standing {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
}

.as-standing-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.as-st-high .as-standing-dot {
  background: #10b981;
}

.as-st-high {
  color: #059669;
}

.as-st-average .as-standing-dot {
  background: #f59e0b;
}

.as-st-average {
  color: #d97706;
}

.as-st-at-risk .as-standing-dot {
  background: #ef4444;
}

.as-st-at-risk {
  color: #dc2626;
}

.as-status-badge {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
}

.as-status-active {
  background: #dcfce7;
  color: #166534;
}

.as-status-inactive {
  background: #fee2e2;
  color: #991b1b;
}

.as-actions {
  display: flex;
  justify-content: flex-end;
}

.as-action-menu-wrapper {
  position: relative;
}

.as-act-btn {
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.15s;
}

.as-act-btn:hover {
  background: #f3f4f6;
  color: #374151;
}

.as-action-menu {
  position: absolute;
  top: 100%;
  right: 0;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  z-index: 10;
  min-width: 150px;
}

.as-action-menu-item {
  display: block;
  width: 100%;
  padding: 8px 12px;
  text-align: left;
  border: none;
  background: none;
  color: #374151;
  font-size: 13px;
  cursor: pointer;
  transition: background-color 0.15s;
}

.as-action-menu-item:hover {
  background: #f9fafb;
}

.as-action-menu-item:first-child {
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
}

.as-action-menu-item:last-child {
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
}

.as-empty-row {
  text-align: center;
  padding: 40px 16px;
  color: #6b7280;
  font-style: italic;
}

.as-table-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #f9fafb;
  border-top: 1px solid #e5e7eb;
}

.as-showing {
  font-size: 13px;
  color: #6b7280;
}

.as-pagination {
  display: flex;
  align-items: center;
  gap: 4px;
}

.as-page-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 1px solid #e5e7eb;
  background: #fff;
  color: #6b7280;
  font-size: 14px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s;
}

.as-page-btn:hover:not(:disabled) {
  background: #f3f4f6;
  color: #374151;
}

.as-page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.as-page-active {
  background: #2563eb;
  color: #fff;
  border-color: #2563eb;
}

.as-page-ellipsis {
  padding: 0 8px;
  color: #9ca3af;
}

/* Responsive */
@media (max-width: 768px) {
  .as-page-hdr {
    flex-direction: column;
    align-items: stretch;
  }
  
  .as-filter-bar {
    flex-wrap: wrap;
  }
  
  .as-hdr-actions {
    justify-content: stretch;
  }
  
  .as-btn-export,
  .as-btn-add {
    flex: 1;
    justify-content: center;
  }
}
</style>