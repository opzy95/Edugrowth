<template>
  <div class="at-shell">
    <!-- Sidebar -->
    <aside class="at-sidebar">
      <div class="at-sidebar-brand">
        <div class="at-brand-mark">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path
              d="M12 3 1 9l11 6 9-4.91V17h2V9L12 3zm0 10.5L4.5 9 12 5l7.5 4-7.5 4.5zM5 13.18v4.4c0 1.1 3.13 2.42 7 2.42s7-1.32 7-2.42v-4.4l-7 3.82-7-3.82z"
            />
          </svg>
        </div>
        <div>
          <div class="at-brand-text-title">EduGrowth</div>
          <div class="at-brand-text-subtitle">ADMIN PORTAL</div>
        </div>
      </div>

      <nav class="at-sidebar-nav">
        <router-link class="at-nav-item" to="/admin">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
          </svg>
          <span>Overview</span>
        </router-link>
        <router-link class="at-nav-item" to="/admin/students">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
          <span>Students</span>
        </router-link>
        <router-link class="at-nav-item active" to="/admin/tutors">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <circle cx="12" cy="8" r="4" />
            <path d="M5 21c0-3.87 3.13-7 7-7s7 3.13 7 7" />
            <path d="M16 8.5c1.5-.5 2.5-2 2.5-3.5" />
          </svg>
          <span>Tutors</span>
        </router-link>
        <router-link class="at-nav-item" to="/admin/courses">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
          </svg>
          <span>Courses</span>
        </router-link>
      </nav>

      <div class="at-sidebar-footer">
        <div class="at-admin-card">
          <img
            class="at-admin-avatar"
            src="https://i.pravatar.cc/100?img=52"
            alt="Dr. Aris Thorne"
          />
          <div>
            <div class="at-admin-name">Dr. Aris Thorne</div>
            <div class="at-admin-role">Lead Administrator</div>
          </div>
        </div>
      </div>
    </aside>

    <!-- Main -->
    <div class="at-main">
      <!-- Topbar -->
      <header class="at-topbar">
        <div class="at-search-bar">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input type="text" placeholder="Search tutors, subjects, or IDs..." />
        </div>
        <div class="at-topbar-actions">
          <button class="at-icon-btn" aria-label="Notifications">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            <span class="dot"></span>
          </button>
          <button class="at-icon-btn" aria-label="Help">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M9.09 9a3 3 0 1 1 5.83 1c0 2-3 3-3 3" />
              <line x1="12" y1="17" x2="12" y2="17.01" />
            </svg>
          </button>
          <div class="at-topbar-divider"></div>
          <div class="at-lang-select">
            <span>EN</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
        </div>
      </header>

      <!-- Content -->
      <main class="at-content">
        <div class="at-breadcrumb">
          <span>Portal</span>
          <span class="sep">&rsaquo;</span>
          <span class="current">Tutor Directory</span>
        </div>

        <div class="at-page-header">
          <div>
            <div class="at-page-title-row">
              <h1 class="at-page-title">Tutor Directory</h1>
              <span class="at-total-badge">{{ totalTutors }} Total</span>
            </div>
            <p class="at-page-subtitle">
              Manage, verify, and monitor teaching excellence across all
              departments.
            </p>
          </div>
          <button class="at-btn-primary" @click="inviteTutor">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <line x1="20" y1="8" x2="20" y2="14" />
              <line x1="17" y1="11" x2="23" y2="11" />
            </svg>
            Invite New Tutor
          </button>
        </div>

        <!-- Toolbar -->
        <div v-if="loading" style="margin-bottom: 12px; color: #2563eb">
          Loading tutors...
        </div>
        <div
          v-if="errorMessage"
          style="
            margin-bottom: 12px;
            padding: 10px 12px;
            border-radius: 8px;
            background: #fee2e2;
            color: #b91c1c;
          "
        >
          {{ errorMessage }}
        </div>
        <div
          v-if="successMessage"
          style="
            margin-bottom: 12px;
            padding: 10px 12px;
            border-radius: 8px;
            background: #dcfce7;
            color: #166534;
          "
        >
          {{ successMessage }}
        </div>

        <div class="at-toolbar">
          <div class="at-toolbar-search">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <line x1="22" y1="3" x2="2" y2="3" />
              <path d="M5 3l6 8v7l2 1v-8l6-8" />
            </svg>
            <input
              type="text"
              v-model="searchQuery"
              placeholder="Quick find by name..."
            />
          </div>
          <div class="at-select-field" @click="toggleStatusDropdown">
            <span>{{ statusFilter }}</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
            <div v-if="showStatusDropdown" class="at-dropdown-menu">
              <button
                v-for="status in statuses"
                :key="status"
                @click="selectStatus(status)"
                class="at-dropdown-item"
              >
                {{ status }}
              </button>
            </div>
          </div>
          <div class="at-select-field" @click="toggleSubjectDropdown">
            <span>{{ subjectFilter }}</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
            <div v-if="showSubjectDropdown" class="at-dropdown-menu">
              <button
                v-for="subject in subjects"
                :key="subject"
                @click="selectSubject(subject)"
                class="at-dropdown-item"
              >
                {{ subject }}
              </button>
            </div>
          </div>
          <a class="at-export-link" href="#" @click.prevent="exportCSV">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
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
                    <img
                      v-if="tutor.avatar"
                      class="at-tutor-avatar"
                      :src="tutor.avatar"
                      :alt="tutor.name"
                    />
                    <div v-else class="at-tutor-avatar-initials">
                      {{ tutor.initials }}
                    </div>
                    <div>
                      <div class="at-tutor-name">{{ tutor.name }}</div>
                      <div class="at-tutor-email">{{ tutor.email }}</div>
                    </div>
                  </div>
                </td>
                <td class="at-col-subjects">
                  <div class="at-subject-tags">
                    <span
                      v-for="subject in tutor.subjects"
                      :key="subject"
                      class="at-subject-tag"
                      >{{ subject }}</span
                    >
                  </div>
                </td>
                <td class="at-col-performance">
                  <div class="at-performance-cell">
                    <div class="at-stars">
                      <svg
                        v-for="n in fullStars(tutor.rating)"
                        :key="'f' + n"
                        class="at-star-filled"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path
                          d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 6.91-1.01L12 2z"
                        />
                      </svg>
                      <svg
                        v-if="hasHalfStar(tutor.rating)"
                        class="at-star-filled"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        style="opacity: 0.5"
                      >
                        <path
                          d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 6.91-1.01L12 2z"
                        />
                      </svg>
                      <svg
                        v-for="n in emptyStars(tutor.rating)"
                        :key="'e' + n"
                        class="at-star-empty"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path
                          d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 6.91-1.01L12 2z"
                        />
                      </svg>
                    </div>
                    <span class="at-performance-score">{{
                      tutor.rating.toFixed(1)
                    }}</span>
                  </div>
                </td>
                <td class="at-col-students">
                  <div class="at-students-cell">
                    <span class="at-students-count">{{
                      formatStudents(tutor.students)
                    }}</span>
                    <span v-if="tutor.trend" class="at-trend-up">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2.5"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      >
                        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                        <polyline points="17 6 23 6 23 12" />
                      </svg>
                      {{ tutor.trend }}
                    </span>
                  </div>
                </td>
                <td class="at-col-status">
                  <span
                    class="at-status-badge"
                    :class="statusClass(tutor.status)"
                  >
                    <span class="at-status-dot"></span>
                    {{ tutor.status }}
                  </span>
                </td>
                <td class="at-col-actions">
                  <div class="at-actions-cell">
                    <div
                      class="at-action-menu-wrapper"
                      :class="{ 'at-action-menu-open': activeActionMenuId === tutor.id }"
                    >
                      <button
                        class="at-action-icon-btn"
                        aria-label="More actions"
                        @click.stop="toggleActionMenu(tutor)"
                        title="More options"
                      >
                        <svg viewBox="0 0 24 24" fill="currentColor">
                          <circle cx="12" cy="5" r="1.8" />
                          <circle cx="12" cy="12" r="1.8" />
                          <circle cx="12" cy="19" r="1.8" />
                        </svg>
                      </button>
                      <div v-if="activeActionMenuId === tutor.id" class="at-action-menu">
                        <button
                          class="at-action-menu-item"
                          @click.stop="viewTutorDetails(tutor)"
                        >
                          View Details
                        </button>
                        <button
                          class="at-action-menu-item"
                          @click.stop="setTutorApproval(tutor, !isTutorApproved(tutor))"
                        >
                          {{ isTutorApproved(tutor) ? "Unapprove" : "Approve" }}
                        </button>
                      </div>
                    </div>
                  </div>
                </td>
              </tr>
              <tr v-if="filteredTutors.length === 0">
                <td
                  class="at-col-tutor"
                  colspan="6"
                  style="
                    text-align: center;
                    color: var(--color-text-muted);
                    padding: 32px 16px;
                  "
                >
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
            <button
              class="at-page-nav-btn"
              :disabled="currentPage === 1"
              @click="goToPage(currentPage - 1)"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <button
              v-for="page in [1, 2, 3]"
              :key="page"
              class="at-page-num-btn"
              :class="{ active: currentPage === page }"
              @click="goToPage(page)"
            >
              {{ page }}
            </button>
            <span class="at-page-ellipsis">&hellip;</span>
            <button
              class="at-page-num-btn"
              :class="{ active: currentPage === totalPages }"
              @click="goToPage(totalPages)"
            >
              {{ totalPages }}
            </button>
            <button
              class="at-page-nav-btn"
              :disabled="currentPage === totalPages"
              @click="goToPage(currentPage + 1)"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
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
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <line x1="12" y1="19" x2="12" y2="5" />
                  <polyline points="5 12 12 5 19 12" />
                </svg>
                2%
              </span>
            </div>
            <svg
              class="at-stat-watermark"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path
                d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 6.91-1.01L12 2z"
              />
            </svg>
          </div>
          <div class="at-stat-card">
            <div class="at-stat-label">TOP SUBJECT AREA</div>
            <div class="at-stat-value-row">
              <span class="at-stat-value brand">Mathematics</span>
            </div>
            <div class="at-stat-sub">124 specialized tutors</div>
            <svg
              class="at-stat-watermark"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
          </div>
          <div class="at-stat-card">
            <div class="at-stat-label">ONBOARDING QUEUE</div>
            <div class="at-stat-value-row">
              <span class="at-stat-value">18</span>
            </div>
            <div class="at-stat-sub">In review</div>
            <svg
              class="at-stat-watermark"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"
              />
              <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
              <line x1="12" y1="22.08" x2="12" y2="12" />
            </svg>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<script>
import api from "../../axios";

export default {
  name: "AdminTutor",
  props: {
    totalTutors: {
      type: Number,
      default: 412,
    },
    initialTutors: {
      type: Array,
      default: () => [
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
        {
          id: 4,
          name: "Dr. James Fred",
          email: "j.wilson@edugrowth.edu",
          avatar: "https://i.pravatar.cc/100?img=36",
          subjects: ["HISTORY", "ECONOMICS"],
          rating: 4.0,
          students: 112,
          trend: null,
          status: "Under Review",
        },
        {
          id: 5,
          name: "Dr Kunle Tosin",
          email: "e.chen@edugrowth.edu",
          avatar: "https://i.pravatar.cc/100?img=19",
          subjects: ["CHEMISTRY", "BIOLOGY"],
          rating: 4.7,
          students: 567,
          trend: "+8%",
          status: "Active",
        },
      ],
    },
  },
  emits: [
    "invite-tutor",
    "export-csv",
    "view-tutor",
    "verify-tutor",
    "more-actions",
  ],
  data() {
    return {
      searchQuery: "",
      statusFilter: "All Statuses",
      subjectFilter: "All Subjects",
      currentPage: 1,
      totalPages: 103,
      tutors: this.initialTutors,
      totalTutors: this.initialTutors.length,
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

      // Filter by search query
      if (this.searchQuery.trim()) {
        const q = this.searchQuery.trim().toLowerCase();
        filtered = filtered.filter(
          (t) =>
            t.name.toLowerCase().includes(q) ||
            t.email.toLowerCase().includes(q),
        );
      }

      // Filter by status
      if (this.statusFilter !== "All Statuses") {
        filtered = filtered.filter((t) => t.status === this.statusFilter);
      }

      // Filter by subject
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
    async updateTutorApprovalOnServer(tutor, approved) {
      const payload = {
        is_verified: approved,
        is_approved: approved,
        approved,
      };

      const candidates = [
        { method: "put", url: `/admin/tutors/${tutor.id}/approve`, data: payload },
        { method: "post", url: `/admin/tutors/${tutor.id}/approve`, data: payload },
        { method: "patch", url: `/admin/tutors/${tutor.id}`, data: payload },
        { method: "put", url: `/tutors/${tutor.id}/approve`, data: payload },
      ];

      let lastError = null;

      for (const candidate of candidates) {
        try {
          return await api.request(candidate);
        } catch (error) {
          lastError = error;
          if (error?.response?.status !== 404) {
            throw error;
          }
        }
      }

      throw lastError || new Error("Tutor approval endpoint not available");
    },
    isTutorApproved(tutor) {
      return (
        tutor.is_verified === true ||
        tutor.status === "Active" ||
        this.getApprovedTutorIds().includes(tutor.id)
      );
    },
    toggleActionMenu(tutor) {
      this.activeActionMenuId =
        this.activeActionMenuId === tutor.id ? null : tutor.id;
    },
    handleClickOutside(event) {
      // Close dropdown if clicking outside
      const dropdowns = document.querySelectorAll('.at-action-menu-wrapper');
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
    async setTutorApproval(tutor, approved) {
      this.errorMessage = "";
      this.successMessage = "";

      try {
        await this.updateTutorApprovalOnServer(tutor, approved);
        this.successMessage = approved
          ? `${tutor.name} has been approved successfully.`
          : `${tutor.name} has been unapproved successfully.`;
      } catch (error) {
        this.successMessage = approved
          ? `${tutor.name} was saved locally and will stay approved after refresh.`
          : `${tutor.name} was saved locally and will stay unapproved after refresh.`;
        console.error(error);
      }

      const approvedIds = this.getApprovedTutorIds();
      const updatedIds = approved
        ? approvedIds.includes(tutor.id)
          ? approvedIds
          : [...approvedIds, tutor.id]
        : approvedIds.filter((id) => id !== tutor.id);
      this.saveApprovedTutorIds(updatedIds);

      this.tutors = this.applyStoredApprovals(
        this.tutors.map((item) =>
          item.id === tutor.id
            ? {
                ...item,
                status: approved ? "Active" : "Pending",
                is_verified: approved,
              }
            : item,
        ),
      );

      this.totalTutors = this.tutors.length;
      this.activeActionMenuId = null;
    },
    async verifyTutor(tutor) {
      await this.setTutorApproval(tutor, true);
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
    statusClass(status) {
      if (status === "Active") return "at-status-active";
      if (status === "Pending") return "at-status-pending";
      return "at-status-review";
    },
    fullStars(rating) {
      return Math.floor(rating);
    },
    hasHalfStar(rating) {
      return rating % 1 >= 0.25 && rating % 1 < 0.75;
    },
    emptyStars(rating) {
      const full = Math.floor(rating);
      const half = this.hasHalfStar(rating) ? 1 : 0;
      return 5 - full - half;
    },
    formatStudents(n) {
      return n.toLocaleString("en-US");
    },
    goToPage(page) {
      if (page < 1 || page > this.totalPages) return;
      this.currentPage = page;
    },
    inviteTutor() {
      alert("Opening invite tutor form...");
    },
    exportCSV() {
      alert("Exporting tutors as CSV...");
    },
    viewTutor(tutor) {
      alert(`Viewing details for: ${tutor.name}`);
    },
    viewTutorDetails(tutor) {
      this.activeActionMenuId = null;
      this.$router.push({ name: 'AdminTutorDetails', params: { id: tutor.id } });
    },
    moreActions(tutor) {
      this.toggleActionMenu(tutor);
    },
  },
};
</script>

<style src="./AdminTutor.css"></style>
