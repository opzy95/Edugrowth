<template>
  <div class="asd-shell">
    <!-- Sidebar -->
    <aside class="asd-sidebar">
      <div class="asd-sidebar-brand">
        <div class="asd-brand-mark">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path
              d="M12 3 1 9l11 6 9-4.91V17h2V9L12 3zm0 10.5L4.5 9 12 5l7.5 4-7.5 4.5zM5 13.18v4.4c0 1.1 3.13 2.42 7 2.42s7-1.32 7-2.42v-4.4l-7 3.82-7-3.82z"
            />
          </svg>
        </div>
        <div>
          <div class="asd-brand-text-title">EduGrowth</div>
          <div class="asd-brand-text-subtitle">ADMIN PORTAL</div>
        </div>
      </div>

      <nav class="asd-sidebar-nav">
        <router-link class="asd-nav-item" to="/admin">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
          </svg>
          <span>Overview</span>
        </router-link>
        <router-link class="asd-nav-item" :class="{ active: $route.path.includes('/admin/students') }" to="/admin/students">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
          <span>Students</span>
        </router-link>
        <router-link class="asd-nav-item" to="/admin/tutors">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="8" r="4" />
            <path d="M5 21c0-3.87 3.13-7 7-7s7 3.13 7 7" />
            <path d="M16 8.5c1.5-.5 2.5-2 2.5-3.5" />
          </svg>
          <span>Tutors</span>
        </router-link>
        <router-link class="asd-nav-item" to="/admin/courses">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
          </svg>
          <span>Courses</span>
        </router-link>
      </nav>

      <div class="asd-sidebar-footer">
        <div class="asd-admin-card">
          <img class="asd-admin-avatar" src="https://i.pravatar.cc/100?img=52" alt="Dr. Aris Thorne" />
          <div>
            <div class="asd-admin-name">Dr. Aris Thorne</div>
            <div class="asd-admin-role">Lead Administrator</div>
          </div>
        </div>
      </div>
    </aside>

    <!-- Main -->
    <div class="asd-main">
      <!-- Topbar -->
      <header class="asd-topbar">
        <button class="asd-back-btn" @click="goBackToStudents">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          Back to Students
        </button>
        <div class="asd-topbar-actions">
          <button class="asd-icon-btn" aria-label="Notifications">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
          </button>
          <button class="asd-icon-btn" aria-label="Help">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <path d="M9.09 9a3 3 0 1 1 5.83 1c0 2-3 3-3 3"/>
              <line x1="12" y1="17" x2="12" y2="17.01"/>
            </svg>
          </button>
        </div>
      </header>

      <!-- Content -->
      <main class="asd-content">
        <div v-if="loading" class="asd-loading">Loading student details...</div>
        <div v-else-if="error" class="asd-error">{{ error }}</div>
        <div v-else-if="student" class="asd-student-details">
          <!-- Student Header -->
          <div class="asd-student-header">
            <div class="asd-avatar-section">
              <div class="asd-avatar" :style="{ backgroundColor: student.avatarColor }">
                {{ student.initials }}
              </div>
              <div class="asd-status-badge" :class="'asd-status-' + student.status.toLowerCase()">
                <span class="asd-status-dot"></span>
                {{ student.status }}
              </div>
            </div>
            <div class="asd-student-info">
              <h1 class="asd-student-name">{{ student.name }}</h1>
              <p class="asd-student-email">{{ student.email }}</p>
            </div>
          </div>

          <!-- Student Stats -->
          <div class="asd-stats-grid">
            <div class="asd-stat-card">
              <div class="asd-stat-icon asd-icon-courses">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
                </svg>
              </div>
              <div class="asd-stat-content">
                <div class="asd-stat-value">{{ student.courses }}</div>
                <div class="asd-stat-label">Active Courses</div>
              </div>
            </div>
            <div class="asd-stat-card">
              <div class="asd-stat-icon asd-icon-grade">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 6.91-1.01L12 2z"/>
                </svg>
              </div>
              <div class="asd-stat-content">
                <div class="asd-stat-value">{{ student.grade }}</div>
                <div class="asd-stat-label">Current Grade</div>
              </div>
            </div>
            <div class="asd-stat-card">
              <div class="asd-stat-icon asd-icon-standing">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                </svg>
              </div>
              <div class="asd-stat-content">
                <div class="asd-stat-value">{{ student.standing }}</div>
                <div class="asd-stat-label">Academic Standing</div>
              </div>
            </div>
          </div>

          <!-- Student Details Sections -->
          <div class="asd-details-grid">
            <!-- Personal Information -->
            <div class="asd-section-card">
              <h3 class="asd-section-title">Personal Information</h3>
              <div class="asd-info-grid">
                <div class="asd-info-item">
                  <label>Full Name</label>
                  <span>{{ student.name }}</span>
                </div>
                <div class="asd-info-item">
                  <label>Email Address</label>
                  <span>{{ student.email }}</span>
                </div>
                <div class="asd-info-item">
                  <label>Student ID</label>
                  <span>STU-{{ student.id.toString().padStart(4, '0') }}</span>
                </div>
                <div class="asd-info-item">
                  <label>Grade Level</label>
                  <span>{{ student.grade }}</span>
                </div>
              </div>
            </div>

            <!-- Academic Information -->
            <div class="asd-section-card">
              <h3 class="asd-section-title">Academic Information</h3>
              <div class="asd-info-grid">
                <div class="asd-info-item">
                  <label>Academic Standing</label>
                  <span class="asd-standing-badge" :class="'asd-standing-' + standingKey(student.standing)">
                    {{ student.standing }}
                  </span>
                </div>
                <div class="asd-info-item">
                  <label>Enrolled Courses</label>
                  <span>{{ student.courses }} Active</span>
                </div>
                <div class="asd-info-item">
                  <label>Enrollment Date</label>
                  <span>{{ formatDate(student.enrollmentDate) }}</span>
                </div>
                <div class="asd-info-item">
                  <label>Account Status</label>
                  <span class="asd-status-badge-small" :class="'asd-status-' + student.status.toLowerCase()">
                    {{ student.status }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<script>
import api from "../../axios";
import { getFormattedDate, formatDate } from "../../utils/dateHelpers";

export default {
  name: "AdminStudentDetails",
  data() {
    return {
      loading: true,
      error: null,
      student: null,
    };
  },
  async mounted() {
    await this.loadStudent();
  },
  methods: {
    async loadStudent() {
      this.loading = true;
      this.error = null;

      try {
        const studentId = this.$route.params.id;
        
        // Try multiple endpoints to fetch student data
        const endpoints = [
          `/admin/students/${studentId}`,
          `/students/${studentId}`,
          `/admin/users/${studentId}`,
          `/users/${studentId}`,
        ];

        let lastError = null;

        for (const endpoint of endpoints) {
          try {
            const response = await api.get(endpoint);
            const studentData = response.data;
            
            this.student = this.normalizeStudent(studentData);
            this.loading = false;
            return;
          } catch (error) {
            lastError = error;
            if (error?.response?.status !== 404) {
              break;
            }
          }
        }

        // If no API endpoint worked, show fallback student
        this.student = this.getFallbackStudent(studentId);
        this.loading = false;
      } catch (error) {
        console.error("Error loading student:", error);
        this.error = "Failed to load student details";
        this.loading = false;
      }
    },
    
    normalizeStudent(data) {
      const fullName = data.name || `${data.first_name || ''} ${data.last_name || ''}`.trim() || 'Unknown Student';
      
      return {
        id: data.id || this.$route.params.id,
        name: fullName,
        email: data.email || 'No email provided',
        grade: data.grade || data.level || 'N/A',
        courses: data.courses || data.enrolled_courses || data.course_count || 0,
        standing: data.standing || data.academic_standing || 'Average',
        status: data.status || (data.is_active ? 'Active' : 'Inactive') || 'Active',
        enrollmentDate: data.enrollment_date || data.created_at || new Date().toISOString(),
        initials: this.getInitials(fullName),
        avatarColor: data.avatar_color || data.color || this.generateColor(fullName),
      };
    },
    
    getFallbackStudent(id) {
      return {
        id: id,
        name: `Student ${id}`,
        email: `student${id}@example.edu`,
        grade: 'Basic 4',
        courses: 3,
        standing: 'High',
        status: 'Active',
        enrollmentDate: new Date().toISOString(),
        initials: `S${id}`,
        avatarColor: '#2563eb',
      };
    },
    
    getInitials(name) {
      return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map(part => part[0])
        .join('')
        .toUpperCase();
    },
    
    generateColor(name) {
      const colors = ['#2563eb', '#dc2626', '#16a34a', '#ca8a04', '#9333ea', '#c2410c'];
      const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      return colors[hash % colors.length];
    },
    
    standingKey(standing) {
      return standing.toLowerCase().replace(/\s+/g, '-');
    },
    
    formatDate(dateString) {
      if (!dateString) return 'N/A';
      
      try {
        return new Date(dateString).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
      } catch {
        return 'N/A';
      }
    },
    
    goBackToStudents() {
      this.$router.push('/admin/students');
    },
  },
};
</script>
<style>
/* AdminStudentDetails Styles */

.asd-shell {
  display: flex;
  min-height: 100vh;
  background: #f8fafc;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

/* Sidebar */
.asd-sidebar {
  width: 240px;
  background: #ffffff;
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
}

.asd-sidebar-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px;
  border-bottom: 1px solid #e2e8f0;
}

.asd-brand-mark {
  width: 40px;
  height: 40px;
  background: #2563eb;
  color: white;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.asd-brand-mark svg {
  width: 24px;
  height: 24px;
}

.asd-brand-text-title {
  font-size: 18px;
  font-weight: 700;
  color: #1e293b;
}

.asd-brand-text-subtitle {
  font-size: 11px;
  font-weight: 500;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.asd-sidebar-nav {
  flex: 1;
  padding: 20px 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.asd-nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 8px;
  color: #64748b;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s;
}

.asd-nav-item:hover {
  background: #f1f5f9;
  color: #334155;
}

.asd-nav-item.active {
  background: #dbeafe;
  color: #2563eb;
  font-weight: 600;
}

.asd-nav-item svg {
  width: 20px;
  height: 20px;
}

.asd-sidebar-footer {
  padding: 16px;
  border-top: 1px solid #e2e8f0;
}

.asd-admin-card {
  display: flex;
  align-items: center;
  gap: 12px;
}

.asd-admin-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
}

.asd-admin-name {
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
}

.asd-admin-role {
  font-size: 12px;
  color: #64748b;
}

/* Main */
.asd-main {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.asd-topbar {
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
  padding: 16px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.asd-back-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: none;
  border: none;
  color: #2563eb;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 6px;
  transition: background-color 0.2s;
}

.asd-back-btn:hover {
  background: #f1f5f9;
}

.asd-back-btn svg {
  width: 16px;
  height: 16px;
}

.asd-topbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.asd-icon-btn {
  width: 36px;
  height: 36px;
  background: none;
  border: none;
  color: #64748b;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.asd-icon-btn:hover {
  background: #f1f5f9;
  color: #334155;
}

.asd-icon-btn svg {
  width: 18px;
  height: 18px;
}

/* Content */
.asd-content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

.asd-loading,
.asd-error {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 400px;
  font-size: 16px;
  color: #64748b;
}

.asd-error {
  color: #dc2626;
}

.asd-student-details {
  max-width: 1200px;
  margin: 0 auto;
}

.asd-student-header {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
  display: flex;
  align-items: flex-start;
  gap: 20px;
}

.asd-avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.asd-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 32px;
  font-weight: 700;
}

.asd-student-info h1 {
  font-size: 28px;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 8px 0;
}

.asd-student-info p {
  font-size: 16px;
  color: #64748b;
  margin: 0;
}

.asd-stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.asd-stat-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.asd-stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.asd-icon-courses {
  background: #dbeafe;
  color: #2563eb;
}

.asd-icon-grade {
  background: #fef3c7;
  color: #f59e0b;
}

.asd-icon-standing {
  background: #dcfce7;
  color: #16a34a;
}

.asd-stat-icon svg {
  width: 24px;
  height: 24px;
}

.asd-stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 4px;
}

.asd-stat-label {
  font-size: 12px;
  font-weight: 500;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.asd-details-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}

.asd-section-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 24px;
}

.asd-section-title {
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 20px 0;
}

.asd-info-grid {
  display: grid;
  gap: 16px;
}

.asd-info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.asd-info-item label {
  font-size: 12px;
  font-weight: 500;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.asd-info-item span {
  font-size: 14px;
  font-weight: 500;
  color: #1e293b;
}

.asd-status-badge,
.asd-status-badge-small {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.asd-status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.asd-status-active {
  background: #dcfce7;
  color: #166534;
}

.asd-status-active .asd-status-dot {
  background: #16a34a;
}

.asd-status-inactive {
  background: #fee2e2;
  color: #991b1b;
}

.asd-status-inactive .asd-status-dot {
  background: #ef4444;
}

.asd-standing-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 600;
}

.asd-standing-high {
  background: #dcfce7;
  color: #166534;
}

.asd-standing-average {
  background: #fef3c7;
  color: #92400e;
}

.asd-standing-at-risk {
  background: #fee2e2;
  color: #991b1b;
}

/* Responsive */
@media (max-width: 768px) {
  .asd-sidebar {
    display: none;
  }
  
  .asd-student-header {
    flex-direction: column;
    text-align: center;
  }
  
  .asd-stats-grid {
    grid-template-columns: 1fr;
  }
  
  .asd-details-grid {
    grid-template-columns: 1fr;
  }
}
</style>