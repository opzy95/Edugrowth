<template>
  <div>
    <!-- Page header -->
    <div class="at-page-header">
      <div>
        <div class="at-page-title-row">
          <h1 class="at-page-title">Tutor Directory</h1>
          <span class="at-total-badge">{{ totalTutors }} Total</span>
        </div>
        <p class="at-page-subtitle">
          Manage, verify, and monitor teaching excellence across all departments.
        </p>
      </div>
      <button class="at-btn-primary" @click="inviteTutor">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <line x1="20" y1="8" x2="20" y2="14" />
          <line x1="17" y1="11" x2="23" y2="11" />
        </svg>
        Invite New Tutor
      </button>
    </div>

    <!-- Loading/Error Messages -->
    <div v-if="loading" style="margin-bottom: 12px; color: #2563eb">
      Loading tutors...
    </div>
    <div v-if="errorMessage" style="margin-bottom: 12px; padding: 10px 12px; border-radius: 8px; background: #fee2e2; color: #b91c1c;">
      {{ errorMessage }}
    </div>
    <div v-if="successMessage" style="margin-bottom: 12px; padding: 10px 12px; border-radius: 8px; background: #dcfce7; color: #166534;">
      {{ successMessage }}
    </div>

    <!-- Toolbar -->
    <div class="at-toolbar">
      <div class="at-toolbar-search">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="22" y1="3" x2="2" y2="3" />
          <path d="M5 3l6 8v7l2 1v-8l6-8" />
        </svg>
        <input type="text" v-model="searchQuery" placeholder="Quick find by name..." />
      </div>
      <div class="at-select-field" @click="toggleStatusDropdown">
        <span>{{ statusFilter }}</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="6 9 12 15 18 9" />
        </svg>
        <div v-if="showStatusDropdown" class="at-dropdown-menu">
          <button v-for="status in statuses" :key="status" @click="selectStatus(status)" class="at-dropdown-item">
            {{ status }}
          </button>
        </div>
      </div>
      <div class="at-select-field" @click="toggleSubjectDropdown">
        <span>{{ subjectFilter }}</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="6 9 12 15 18 9" />
        </svg>
        <div v-if="showSubjectDropdown" class="at-dropdown-menu">
          <button v-for="subject in subjects" :key="subject" @click="selectSubject(subject)" class="at-dropdown-item">
            {{ subject }}
          </button>
        </div>
      </div>
      <a class="at-export-link" href="#" @click.prevent="exportCSV">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        Export CSV
      </a>
    </div>
    <!-- Table -->
    <div class="at-table-card">
      <table class="at-tutor-table">
        <thead>
          <tr>
            <th class="at-col-tutor">TUTOR</th>
            <th class="at-col-subjects">SUBJECTS</th>
            <th class="at-col-performance">PERFORMANCE</th>
            <th class="at-col-students">TOTAL STUDENTS</th>
            <th class="at-col-status">STATUS</th>
            <th class="at-col-actions">ACTIONS</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="tutor in filteredTutors" :key="tutor.id">
            <td class="at-col-tutor">
              <div class="at-tutor-cell">
                <img v-if="tutor.avatar" class="at-tutor-avatar" :src="tutor.avatar" :alt="tutor.name" />
                <div v-else class="at-tutor-avatar-initials">{{ tutor.initials }}</div>
                <div>
                  <div class="at-tutor-name">{{ tutor.name }}</div>
                  <div class="at-tutor-email">{{ tutor.email }}</div>
                </div>
              </div>
            </td>
            <td class="at-col-subjects">
              <div class="at-subject-tags">
                <span v-for="subject in tutor.subjects" :key="subject" class="at-subject-tag">{{ subject }}</span>
              </div>
            </td>
            <td class="at-col-performance">
              <div class="at-performance-cell">
                <div class="at-stars">
                  <svg v-for="n in fullStars(tutor.rating)" :key="'f' + n" class="at-star-filled" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 6.91-1.01L12 2z" />
                  </svg>
                  <svg v-if="hasHalfStar(tutor.rating)" class="at-star-filled" viewBox="0 0 24 24" fill="currentColor" style="opacity: 0.5">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 6.91-1.01L12 2z" />
                  </svg>
                  <svg v-for="n in emptyStars(tutor.rating)" :key="'e' + n" class="at-star-empty" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 6.91-1.01L12 2z" />
                  </svg>
                </div>
                <span class="at-performance-score">{{ tutor.rating.toFixed(1) }}</span>
              </div>
            </td>
            <td class="at-col-students">
              <div class="at-students-cell">
                <span class="at-students-count">{{ formatStudents(tutor.students) }}</span>
                <span v-if="tutor.trend" class="at-trend-up">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                    <polyline points="17 6 23 6 23 12" />
                  </svg>
                  {{ tutor.trend }}
                </span>
              </div>
            </td>
            <td class="at-col-status">
              <span class="at-status-badge" :class="statusClass(tutor.status)">
                <span class="at-status-dot"></span>
                {{ tutor.status }}
              </span>
            </td>
            <td class="at-col-actions">
              <div class="at-actions-cell">
                <div class="at-action-menu-wrapper" :class="{ 'at-action-menu-open': activeActionMenuId === tutor.id }">
                  <button class="at-action-icon-btn" aria-label="More actions" @click.stop="toggleActionMenu(tutor)" title="More options">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <circle cx="12" cy="5" r="1.8" />
                      <circle cx="12" cy="12" r="1.8" />
                      <circle cx="12" cy="19" r="1.8" />
                    </svg>
                  </button>
                  <div v-if="activeActionMenuId === tutor.id" class="at-action-menu">
                    <button class="at-action-menu-item" @click.stop="viewTutorDetails(tutor)">View Details</button>
                    <button class="at-action-menu-item" @click.stop="setTutorApproval(tutor, !isTutorApproved(tutor))">
                      {{ isTutorApproved(tutor) ? "Unapprove" : "Approve" }}
                    </button>
                  </div>
                </div>
              </div>
            </td>
          </tr>
          <tr v-if="filteredTutors.length === 0">
            <td class="at-col-tutor" colspan="6" style="text-align: center; color: var(--color-text-muted); padding: 32px 16px;">
              No tutors match "{{ searchQuery }}".
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div class="at-pagination-bar">
      <span class="at-pagination-info">{{ paginationRangeLabel }}</span>
      <div class="at-pagination-controls">
        <button class="at-page-nav-btn" :disabled="currentPage === 1" @click="goToPage(currentPage - 1)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <button v-for="page in [1, 2, 3]" :key="page" class="at-page-num-btn" :class="{ active: currentPage === page }" @click="goToPage(page)">
          {{ page }}
        </button>
        <span class="at-page-ellipsis">&hellip;</span>
        <button class="at-page-num-btn" :class="{ active: currentPage === totalPages }" @click="goToPage(totalPages)">
          {{ totalPages }}
        </button>
        <button class="at-page-nav-btn" :disabled="currentPage === totalPages" @click="goToPage(currentPage + 1)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>
    </div>

    <!-- Stat cards -->
    <div class="at-stat-cards">
      <div class="at-stat-card">
        <div class="at-stat-label">AVERAGE SATISFACTION</div>
        <div class="at-stat-value-row">
          <span class="at-stat-value">4.6/5.0</span>
          <span class="at-stat-delta">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <line x1="12" y1="19" x2="12" y2="5" />
              <polyline points="5 12 12 5 19 12" />
            </svg>
            2%
          </span>
        </div>
        <svg class="at-stat-watermark" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 6.91-1.01L12 2z" />
        </svg>
      </div>
      <div class="at-stat-card">
        <div class="at-stat-label">TOP SUBJECT AREA</div>
        <div class="at-stat-value-row">
          <span class="at-stat-value brand">Mathematics</span>
        </div>
        <div class="at-stat-sub">124 specialized tutors</div>
        <svg class="at-stat-watermark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
        </svg>
      </div>
      <div class="at-stat-card">
        <div class="at-stat-label">ONBOARDING QUEUE</div>
        <div class="at-stat-value-row">
          <span class="at-stat-value">18</span>
        </div>
        <div class="at-stat-sub">In review</div>
        <svg class="at-stat-watermark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
          <line x1="12" y1="22.08" x2="12" y2="12" />
        </svg>
      </div>
    </div>
  </div>
</template>

<script>
import api from "../../../axios";

export default {
  name: "AdminTutorsContent",
  data() {
    return {
      searchQuery: "",
      statusFilter: "All Statuses",
      subjectFilter: "All Subjects",
      currentPage: 1,
      totalPages: 103,
      totalTutors: 412,
      tutors: [],
      showStatusDropdown: false,
      showSubjectDropdown: false,
      activeActionMenuId: null,
      loading: false,
      errorMessage: "",
      successMessage: "",
      statuses: ["All Statuses", "Active", "Pending", "Under Review"],
      subjects: [
        "All Subjects",
        "MATHEMATICS",
        "PHYSICS", 
        "CHEMISTRY",
        "BIOLOGY",
        "COMPUTER SCIENCE",
        "HISTORY",
        "ECONOMICS",
        "CALCULUS",
        "ASTRONOMY",
      ],
      initialTutors: [
        {
          id: 1,
          name: "Dr. Akinlabi Alao",
          email: "s.jenkins@edugrowth.edu",
          avatar: "https://i.pravatar.cc/100?img=43",
          subjects: ["MATHEMATICS", "CALCULUS"],
          rating: 4.8,
          students: 1204,
          trend: "+12%",
          status: "Active",
        },
        {
          id: 2,
          name: "Prof. Kazeem Adegbite",
          email: "l.hayes@edugrowth.edu",
          avatar: "https://i.pravatar.cc/100?img=57",
          subjects: ["PHYSICS", "ASTRONOMY"],
          rating: 4.2,
          students: 856,
          trend: null,
          status: "Pending",
        },
        {
          id: 3,
          name: "Prof Mrs Ngozi Eze",
          email: "m.rossi@edugrowth.edu",
          avatar: "https://i.pravatar.cc/100?img=53",
          initials: "NE",
          subjects: ["COMPUTER SCIENCE"],
          rating: 5.0,
          students: 2410,
          trend: null,
          status: "Active",
        },
      ],
    };
  },
  mounted() {
    this.loadTutors();
    document.addEventListener('click', this.handleClickOutside);
  },
  beforeUnmount() {
    document.removeEventListener('click', this.handleClickOutside);
  },
  computed: {
    filteredTutors() {
      let filtered = this.tutors;

      if (this.searchQuery.trim()) {
        const q = this.searchQuery.trim().toLowerCase();
        filtered = filtered.filter(
          (t) =>
            t.name.toLowerCase().includes(q) ||
            t.email.toLowerCase().includes(q),
        );
      }

      if (this.statusFilter !== "All Statuses") {
        filtered = filtered.filter((t) => t.status === this.statusFilter);
      }

      if (this.subjectFilter !== "All Subjects") {
        filtered = filtered.filter((t) =>
          t.subjects.includes(this.subjectFilter),
        );
      }

      return filtered;
    },
    paginationRangeLabel() {
      const start = (this.currentPage - 1) * 4 + 1;
      const end = Math.min(this.currentPage * 4, this.totalTutors);
      return `Showing ${start} to ${end} of ${this.totalTutors} tutors`;
    },
  },
  methods: {
    getInitials(name) {
      return (name || "TU")
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();
    },
    getApprovedTutorIds() {
      try {
        const saved = JSON.parse(localStorage.getItem("approvedTutors") || "[]");
        return Array.isArray(saved) ? saved : [];
      } catch {
        return [];
      }
    },
    saveApprovedTutorIds(ids) {
      localStorage.setItem("approvedTutors", JSON.stringify(ids));
    },
    applyStoredApprovals(tutors) {
      const approvedIds = this.getApprovedTutorIds();

      return tutors.map((tutor) => {
        if (approvedIds.includes(tutor.id)) {
          return {
            ...tutor,
            status: "Active",
            is_verified: true,
          };
        }

        return tutor;
      });
    },
    normalizeTutors(payload) {
      const source = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload?.users)
            ? payload.users
            : Array.isArray(payload?.tutors)
              ? payload.tutors
              : [];

      if (!Array.isArray(source)) {
        return this.initialTutors;
      }

      return source
        .map((item, index) => {
          const role = item.role || item.user_type || "";
          if (role && role.toLowerCase() !== "tutor") {
            return null;
          }

          const fullName =
            item.name ||
            item.full_name ||
            `${item.first_name || ""} ${item.last_name || ""}`.trim() ||
            `Tutor ${index + 1}`;
          const subjects = Array.isArray(item.subjects)
            ? item.subjects
            : item.subjects
              ? [item.subjects]
              : [];

          const isVerified =
            this.getApprovedTutorIds().includes(item.id || item.user_id || index + 1) ||
            item.is_approved === true ||
            item.is_verified === true ||
            item.verified === true ||
            item.status === "Active";

          return {
            id: item.id || item.user_id || index + 1,
            name: fullName,
            email: item.email || "",
            avatar: item.avatar || item.profile_photo || null,
            initials: this.getInitials(fullName),
            subjects,
            rating: Number(item.rating || item.average_rating || 4.5),
            students: Number(item.students || item.student_count || 0),
            trend: item.trend || null,
            status: isVerified
              ? "Active"
              : item.status === "Pending"
                ? "Pending"
                : "Under Review",
            is_verified: isVerified,
          };
        })
        .filter(Boolean);
    },
    fullStars(rating) {
      return Math.floor(rating);
    },
    hasHalfStar(rating) {
      return rating % 1 >= 0.5;
    },
    emptyStars(rating) {
      const total = 5;
      const filled = Math.floor(rating);
      const half = rating % 1 >= 0.5 ? 1 : 0;
      return Math.max(0, total - filled - half);
    },
    formatStudents(count) {
      if (count >= 1000) {
        return (count / 1000).toFixed(1) + 'k';
      }
      return count.toString();
    },
    statusClass(status) {
      const statusMap = {
        'Active': 'at-status-active',
        'Pending': 'at-status-pending', 
        'Under Review': 'at-status-review'
      };
      return statusMap[status] || 'at-status-default';
    },
    toggleStatusDropdown() {
      this.showStatusDropdown = !this.showStatusDropdown;
      this.showSubjectDropdown = false;
    },
    toggleSubjectDropdown() {
      this.showSubjectDropdown = !this.showSubjectDropdown;
      this.showStatusDropdown = false;
    },
    selectStatus(status) {
      this.statusFilter = status;
      this.showStatusDropdown = false;
    },
    selectSubject(subject) {
      this.subjectFilter = subject;
      this.showSubjectDropdown = false;
    },
    toggleActionMenu(tutor) {
      this.activeActionMenuId = this.activeActionMenuId === tutor.id ? null : tutor.id;
    },
    viewTutorDetails(tutor) {
      this.activeActionMenuId = null;
      this.$router.push({ name: 'AdminTutorDetails', params: { id: tutor.id } });
    },
    isTutorApproved(tutor) {
      return tutor.status === 'Active';
    },
    setTutorApproval(tutor, approved) {
      // Update tutor status
      const index = this.tutors.findIndex(t => t.id === tutor.id);
      if (index !== -1) {
        this.tutors[index].status = approved ? 'Active' : 'Pending';
        this.tutors[index].is_verified = approved;
        
        // Update localStorage
        const approvedIds = this.getApprovedTutorIds();
        if (approved && !approvedIds.includes(tutor.id)) {
          approvedIds.push(tutor.id);
        } else if (!approved) {
          const idx = approvedIds.indexOf(tutor.id);
          if (idx > -1) {
            approvedIds.splice(idx, 1);
          }
        }
        this.saveApprovedTutorIds(approvedIds);
        
        this.successMessage = `Tutor ${approved ? 'approved' : 'unapproved'} successfully`;
        setTimeout(() => this.successMessage = '', 3000);
      }
      this.activeActionMenuId = null;
    },
    inviteTutor() {
      alert('Opening invite tutor form…');
    },
    exportCSV() {
      alert('Exporting tutor directory as CSV…');
    },
    goToPage(page) {
      this.currentPage = page;
    },
    handleClickOutside(event) {
      const dropdowns = document.querySelectorAll('.at-action-menu-wrapper, .at-select-field');
      let clickedInside = false;
      
      dropdowns.forEach(dropdown => {
        if (dropdown.contains(event.target)) {
          clickedInside = true;
        }
      });
      
      if (!clickedInside) {
        this.activeActionMenuId = null;
        this.showStatusDropdown = false;
        this.showSubjectDropdown = false;
      }
    },
    async loadTutors() {
      this.loading = true;
      this.errorMessage = "";
      this.successMessage = "";

      const endpoints = [
        "/admin/tutors",
        "/tutors",
        "/admin/users?role=tutor",
        "/users?role=tutor",
        "/admin/users",
        "/users",
      ];

      let lastError = null;

      for (const endpoint of endpoints) {
        try {
          const response = await api.get(endpoint);
          const tutors = this.normalizeTutors(response?.data);
          this.tutors = this.applyStoredApprovals(tutors);
          this.totalTutors = this.tutors.length;
          this.loading = false;
          return;
        } catch (error) {
          lastError = error;
          const status = error?.response?.status;

          if (status !== 404 && status !== 400) {
            break;
          }
        }
      }

      this.tutors = this.applyStoredApprovals(this.initialTutors);
      this.totalTutors = this.initialTutors.length;

      const status = lastError?.response?.status;
      const message =
        lastError?.response?.data?.message || lastError?.response?.data?.error;

      if (status === 404) {
        this.errorMessage =
          "The tutor listing endpoint is not available on the backend yet. Showing the saved list instead.";
      } else if (message) {
        this.errorMessage = message;
      } else {
        this.errorMessage =
          "Unable to load tutors from the server. Showing the saved list instead.";
      }

      this.loading = false;
    },
  },
}
</script>
<style>
/* Tutors Content Styles */

.at-page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
  gap: 20px;
}

.at-page-title-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.at-page-title {
  font-size: 28px;
  font-weight: 800;
  color: #1a1d23;
  letter-spacing: -0.5px;
}

.at-total-badge {
  background: #dbeafe;
  color: #2563eb;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
}

.at-page-subtitle {
  font-size: 14px;
  color: #6b7280;
  line-height: 1.5;
}

.at-btn-primary {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: #2563eb;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s;
}

.at-btn-primary:hover {
  background: #1d4ed8;
}

.at-btn-primary svg {
  width: 18px;
  height: 18px;
}

.at-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  padding: 16px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}

.at-toolbar-search {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 10px 14px;
}

.at-toolbar-search svg {
  width: 16px;
  height: 16px;
  color: #9ca3af;
}

.at-toolbar-search input {
  flex: 1;
  border: none;
  background: transparent;
  outline: none;
  font-size: 14px;
  color: #1f2937;
}

.at-toolbar-search input::placeholder {
  color: #9ca3af;
}

.at-select-field {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: #fff;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  cursor: pointer;
  min-width: 150px;
  font-size: 14px;
  color: #374151;
}

.at-select-field svg {
  width: 16px;
  height: 16px;
  color: #9ca3af;
}

.at-dropdown-menu {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  z-index: 50;
  max-height: 200px;
  overflow-y: auto;
}

.at-dropdown-item {
  display: block;
  width: 100%;
  padding: 8px 12px;
  text-align: left;
  border: none;
  background: none;
  color: #374151;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.15s;
}

.at-dropdown-item:hover {
  background: #f9fafb;
}

.at-export-link {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  color: #6b7280;
  text-decoration: none;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  transition: all 0.15s;
}

.at-export-link:hover {
  color: #374151;
  border-color: #9ca3af;
}

.at-export-link svg {
  width: 16px;
  height: 16px;
}

.at-table-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 20px;
}

.at-tutor-table {
  width: 100%;
  border-collapse: collapse;
}

.at-tutor-table th {
  background: #f9fafb;
  padding: 16px;
  text-align: left;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  color: #6b7280;
  letter-spacing: 0.5px;
  border-bottom: 1px solid #e5e7eb;
}

.at-tutor-table td {
  padding: 16px;
  vertical-align: middle;
  border-bottom: 1px solid #f3f4f6;
}

.at-tutor-table tbody tr:hover {
  background: #f9fafb;
}

.at-tutor-table tbody tr:last-child td {
  border-bottom: none;
}

.at-tutor-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.at-tutor-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.at-tutor-avatar-initials {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #e5e7eb;
  color: #6b7280;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
}

.at-tutor-name {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 2px;
}

.at-tutor-email {
  font-size: 12px;
  color: #6b7280;
}

.at-subject-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.at-subject-tag {
  background: #f3f4f6;
  color: #374151;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
}

.at-performance-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.at-stars {
  display: flex;
  gap: 2px;
}

.at-star-filled {
  width: 16px;
  height: 16px;
  color: #fbbf24;
}

.at-star-empty {
  width: 16px;
  height: 16px;
  color: #e5e7eb;
}

.at-performance-score {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
}

.at-students-cell {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.at-students-count {
  font-size: 16px;
  font-weight: 700;
  color: #1f2937;
}

.at-trend-up {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #16a34a;
  font-size: 12px;
  font-weight: 500;
}

.at-trend-up svg {
  width: 12px;
  height: 12px;
}

.at-status-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.at-status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.at-status-active {
  background: #dcfce7;
  color: #166534;
}

.at-status-active .at-status-dot {
  background: #16a34a;
}

.at-status-pending {
  background: #fef3c7;
  color: #92400e;
}

.at-status-pending .at-status-dot {
  background: #f59e0b;
}

.at-status-review {
  background: #fee2e2;
  color: #991b1b;
}

.at-status-review .at-status-dot {
  background: #ef4444;
}

.at-actions-cell {
  display: flex;
  justify-content: flex-end;
}

.at-action-menu-wrapper {
  position: relative;
}

.at-action-icon-btn {
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 6px;
  border-radius: 6px;
  transition: all 0.15s;
}

.at-action-icon-btn:hover {
  background: #f3f4f6;
  color: #374151;
}

.at-action-icon-btn svg {
  width: 16px;
  height: 16px;
}

.at-action-menu {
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

.at-action-menu-item {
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

.at-action-menu-item:hover {
  background: #f9fafb;
}

.at-pagination-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #f9fafb;
  border-top: 1px solid #e5e7eb;
  margin-bottom: 20px;
}

.at-pagination-info {
  font-size: 13px;
  color: #6b7280;
}

.at-pagination-controls {
  display: flex;
  align-items: center;
  gap: 4px;
}

.at-page-nav-btn,
.at-page-num-btn {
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

.at-page-nav-btn:hover:not(:disabled),
.at-page-num-btn:hover {
  background: #f3f4f6;
  color: #374151;
}

.at-page-nav-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.at-page-num-btn.active {
  background: #2563eb;
  color: #fff;
  border-color: #2563eb;
}

.at-page-ellipsis {
  padding: 0 8px;
  color: #9ca3af;
}

.at-stat-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.at-stat-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px;
  position: relative;
  overflow: hidden;
}

.at-stat-label {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  color: #6b7280;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}

.at-stat-value-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 4px;
}

.at-stat-value {
  font-size: 24px;
  font-weight: 800;
  color: #1f2937;
}

.at-stat-value.brand {
  color: #2563eb;
}

.at-stat-delta {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #16a34a;
  font-size: 14px;
  font-weight: 600;
}

.at-stat-delta svg {
  width: 16px;
  height: 16px;
}

.at-stat-sub {
  font-size: 12px;
  color: #6b7280;
}

.at-stat-watermark {
  position: absolute;
  bottom: -10px;
  right: -10px;
  width: 60px;
  height: 60px;
  color: #f3f4f6;
  opacity: 0.5;
}

/* Responsive */
@media (max-width: 768px) {
  .at-page-header {
    flex-direction: column;
    align-items: stretch;
  }
  
  .at-toolbar {
    flex-wrap: wrap;
  }
  
  .at-stat-cards {
    grid-template-columns: 1fr;
  }
}
</style>