<template>
  <div class="app-shell" @click="closeAllMenus">
    <!-- ===== LEFT SIDEBAR ===== -->
    <aside class="sidebar">
      <div class="sidebar-brand">
        <div class="brand-icon">🎓</div>
        <div>
          <div class="brand-name">Tutor Portal</div>
          <div class="brand-tagline">Guided Growth</div>
        </div>
      </div>

      <ul class="sidebar-nav">
        <li v-for="item in navItems" :key="item.label">
          <router-link :to="item.path" class="nav-link" active-class="active">
            <span class="nav-icon-wrap">{{ item.icon }}</span>
            {{ item.label }}
          </router-link>
        </li>
      </ul>

      <div class="sidebar-profile">
        <div class="profile-row">
          <div class="profile-avatar">ER</div>
          <div>
            <div class="profile-name">Elena Rodriguez</div>
            <div class="profile-role">Lead Mathematics</div>
          </div>
        </div>
        <router-link to="/tutor/lessons" class="btn-start-lesson">Start Lesson</router-link>
      </div>
    </aside>

    <!-- ===== MAIN AREA ===== -->
    <div class="main-area">
      <!-- Topbar -->
      <header class="topbar">
        <div class="topbar-search">
          <span class="search-icon">🔍</span>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search subjects or students..."
          />
        </div>
        <div class="topbar-right">
          <button class="topbar-icon-btn" title="Notifications">
            🔔
            <span class="notif-dot"></span>
          </button>
          <button class="topbar-icon-btn" title="Settings">⚙️</button>
          <div class="topbar-divider"></div>
          <span class="topbar-brand-right">GrowthTutor</span>
        </div>
      </header>

      <!-- Content -->
      <div class="content-wrapper">
        <!-- Breadcrumb -->
        <nav class="breadcrumb">
          <a href="#">Portal</a>
          <span class="sep">›</span>
          <span class="crumb-active">My Subjects</span>
        </nav>

        <!-- Page title row -->
        <div class="page-title-row">
          <div class="page-title-left">
            <h1>My Subjects</h1>
            <p>
              Manage your academic offerings and track student progress across
              your curriculum.
            </p>
          </div>
          <!-- <button class="btn-add-subject" @click="addSubject">＋ Add New Subject</button> -->
        </div>

        <!-- Body grid -->
        <div class="body-grid">
          <!-- LEFT: Subjects grid -->
          <div class="subjects-grid">
            <!-- Subject cards -->
            <div
              v-for="subject in filteredSubjects"
              :key="subject.id"
              class="subject-card-wrap"
            >
              <div class="subject-card">
                <div class="subject-card-top">
                  <div class="subject-icon" :class="subject.iconColor">
                    {{ subject.icon }}
                  </div>
                  <button
                    class="menu-btn"
                    @click.stop="toggleMenu(subject.id)"
                    title="More options"
                  >
                    ⋮
                  </button>
                </div>

                <div>
                  <div class="subject-name">{{ subject.name }}</div>
                  <div class="subject-meta">
                    {{ subject.grade }} • {{ subject.track }}
                  </div>
                </div>

                <div class="subject-stats">
                  <div class="stat-box">
                    <div class="stat-label">Students</div>
                    <div class="stat-value">{{ subject.students }}</div>
                  </div>
                  <div class="stat-box">
                    <div class="stat-label">Lessons</div>
                    <div class="stat-value">{{ subject.lessons }}</div>
                  </div>
                </div>

                <div class="subject-actions">
                  <button
                    class="btn-view-students"
                    @click="viewStudents(subject)"
                  >
                    View Students
                  </button>
                  <router-link to="/tutor/lessons" class="btn-plan">
                    Plan
                  </router-link>
                </div>
              </div>

              <!-- Context menu -->
              <div
                v-if="openMenuId === subject.id"
                class="context-menu"
                @click.stop
              >
                <button @click="editSubject(subject)">✏️ Edit Subject</button>
                <button @click="viewStudents(subject)">👥 View Students</button>
                <!-- <button @click="planSubject(subject)">📅 Plan Lessons</button> -->
                <button class="danger" @click="deleteSubject(subject.id)">
                  🗑️ Delete
                </button>
              </div>
            </div>

            <!-- Add New Subject card -->
            <div class="add-subject-card" @click="addSubject">
              <div class="add-circle">＋</div>
              <div class="add-subject-title">Add New Subject</div>
              <div class="add-subject-desc">
                Expand your teaching portfolio and reach more students.
              </div>
            </div>
          </div>

          <!-- RIGHT: Sidebar panels -->
          <aside class="right-sidebar">
            <!-- Performance Metrics -->
            <div class="perf-card">
              <div class="card-section-title">
                <span>📈</span> Performance Metrics
              </div>

              <div class="rating-row">
                <span class="rating-label">Student Rating</span>
                <span class="rating-value">{{ metrics.rating }}/5.0</span>
              </div>
              <div class="rating-bar">
                <div
                  class="rating-fill"
                  :style="{ width: (metrics.rating / 5) * 100 + '%' }"
                ></div>
              </div>

              <div class="perf-stats-grid">
                <div class="perf-stat-box">
                  <div class="perf-stat-label">Teaching Hours</div>
                  <div class="perf-stat-value">
                    {{ metrics.teachingHours.toLocaleString() }}
                  </div>
                  <div class="perf-stat-sub text-green">
                    {{ metrics.hoursChange }}
                  </div>
                </div>
                <div class="perf-stat-box">
                  <div class="perf-stat-label">Success Rate</div>
                  <div class="perf-stat-value">{{ metrics.successRate }}%</div>
                  <div class="perf-stat-badge">{{ metrics.successBadge }}</div>
                </div>
              </div>
            </div>

            <!-- Next Up -->
            <div class="next-up-card">
              <div class="next-up-header">Next Up</div>
              <div class="next-up-time">{{ nextClass.time }}</div>
              <div class="next-up-subject">{{ nextClass.subject }}</div>

              <div class="student-avatars">
                <div class="avatars-stack">
                  <div
                    v-for="(av, i) in nextClass.avatars"
                    :key="i"
                    class="student-avatar"
                  >
                    {{ av }}
                  </div>
                  <div class="avatar-count">+{{ nextClass.extraCount }}</div>
                </div>
                <span class="waiting-label">Students waiting</span>
              </div>

              <button class="btn-enter-classroom" @click="enterClassroom">
                Enter Classroom
              </button>
            </div>

            <!-- Curriculum Updates -->
            <div class="updates-card">
              <div class="card-section-title">Curriculum Updates</div>
              <div class="updates-list">
                <div
                  v-for="(update, i) in curriculumUpdates"
                  :key="i"
                  class="update-item"
                >
                  <div class="update-bar" :class="update.color"></div>
                  <div>
                    <div class="update-text">{{ update.text }}</div>
                    <div class="update-time">{{ update.time }}</div>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "MySubjects",

  data() {
    return {
      searchQuery: "",
      openMenuId: null,

      navItems: [
        { label: "Dashboard", icon: "⊞", path: "/tutor" },
        { label: "My Subjects", icon: "📋", path: "/tutor/subjects" },
        { label: "Lessons", icon: "📅", path: "/tutor/lessons" },
        { label: "Discussions", icon: "💬", path: "/tutor/discussions" },
        // { label: 'Quizzes',     icon: '📝', active: false },
      ],

      subjects: [
        {
          id: 1,
          name: "Advanced Mathematics",
          grade: "Grade 11",
          track: "Calculus Track",
          icon: "📐",
          iconColor: "purple",
          students: 24,
          lessons: 12,
        },
        {
          id: 2,
          name: "Physics: Mechanics",
          grade: "Grade 12",
          track: "Honors",
          icon: "🔬",
          iconColor: "green",
          students: 18,
          lessons: 8,
        },
        {
          id: 3,
          name: "Organic Chemistry",
          grade: "Grade 11",
          track: "Elective",
          icon: "🧪",
          iconColor: "amber",
          students: 12,
          lessons: 6,
        },
      ],

      metrics: {
        rating: 4.9,
        teachingHours: 1240,
        hoursChange: "+12% this month",
        successRate: 94,
        successBadge: "Top 5% Tutor",
      },

      nextClass: {
        time: "14:00 – 15:30",
        subject: "Calculus: Integration by Parts",
        avatars: ["AK", "BL"],
        extraCount: 16,
      },

      curriculumUpdates: [
        {
          text: "Quiz added to Chemistry",
          time: "2 hours ago",
          color: "green",
        },
        { text: "Physics Homework Due", time: "Tomorrow", color: "blue" },
      ],

      _nextId: 4,
    };
  },

  computed: {
    filteredSubjects() {
      const q = this.searchQuery.toLowerCase().trim();
      if (!q) return this.subjects;
      return this.subjects.filter(
        (s) =>
          s.name.toLowerCase().includes(q) || s.grade.toLowerCase().includes(q),
      );
    },
  },

  methods: {
    setNav(item) {
      this.navItems.forEach((n) => (n.active = false));
      item.active = true;
    },

    toggleMenu(id) {
      this.openMenuId = this.openMenuId === id ? null : id;
    },

    closeAllMenus() {
      this.openMenuId = null;
    },

    addSubject() {
      const name = prompt("Enter new subject name:");
      if (!name || !name.trim()) return;
      this.subjects.push({
        id: this._nextId++,
        name: name.trim(),
        grade: "Grade 10",
        track: "General",
        icon: "📚",
        iconColor: "purple",
        students: 0,
        lessons: 0,
      });
    },

    editSubject(subject) {
      const name = prompt("Edit subject name:", subject.name);
      if (name && name.trim()) subject.name = name.trim();
      this.openMenuId = null;
    },

    deleteSubject(id) {
      if (!confirm("Delete this subject?")) return;
      this.subjects = this.subjects.filter((s) => s.id !== id);
      this.openMenuId = null;
    },

    viewStudents(subject) {
      alert(`Viewing students for: ${subject.name}`);
      this.openMenuId = null;
    },

    planSubject(subject) {
      alert(`Opening planner for: ${subject.name}`);
      this.openMenuId = null;
    },

    enterClassroom() {
      alert("Entering classroom: " + this.nextClass.subject);
    },
  },
};
</script>

<style src="./TutorSubject.css" scoped></style>
