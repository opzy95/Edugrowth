<template>
  <div class="tutor-navbar-shell">
    <!-- ===== LEFT SIDEBAR ===== -->
    <aside class="sidebar">
      <div class="sidebar-brand">
        <div class="brand-name">TutorPortal</div>
        <div class="brand-sub">Academic Excellence</div>
      </div>

      <ul class="sidebar-nav">
        <li
          v-for="item in navItems"
          :key="item.label"
          :class="{ active: item.id === activeNav }"
          @click="setNav(item)"
        >
          <router-link :to="item.path" class="nav-link">
            <span class="nav-icon">{{ item.icon }}</span>
            {{ item.label }}
          </router-link>
        </li>
      </ul>

      <div class="sidebar-bottom">
        <div class="sidebar-links">
          <router-link to="/tutor/profile" class="nav-link">
            <span class="nav-icon">⚙️</span> Settings
          </router-link>
          <router-link to="/tutor/profile" class="nav-link">
            <span class="nav-icon">💬</span> Support
          </router-link>
        </div>
      </div>
    </aside>

    <!-- ===== MAIN AREA ===== -->
    <div class="main-area">
      <!-- Topbar -->
      <header class="topbar">
        <span class="topbar-brand">EduGrowth</span>
        <div class="topbar-search">
          <span class="search-icon">🔍</span>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search courses, students..."
          />
        </div>
        <div class="topbar-actions">
          <button class="topbar-icon-btn" title="Notifications">🔔</button>
          <button class="topbar-icon-btn" title="Help">❓</button>
          <div class="avatar">JD</div>
        </div>
      </header>

      <!-- Content Slot -->
      <slot></slot>
    </div>
  </div>
</template>

<script>
export default {
  name: 'TutorNavBar',
  props: {
    currentPage: { type: String, default: 'dashboard' },
  },
  data() {
    return {
      searchQuery: '',
      activeNav: this.currentPage,
      navItems: [
        { id: 'dashboard', label: 'Dashboard', icon: '⊞', path: '/tutor' },
        { id: 'subjects', label: 'My Subjects', icon: '📋', path: '/tutor/subjects' },
        { id: 'lessons', label: 'Lessons', icon: '📅', path: '/tutor/lessons' },
        { id: 'discussions', label: 'Discussions', icon: '💬', path: '/tutor/discussions' },
      ],
    };
  },
  watch: {
    currentPage(val) {
      this.activeNav = val;
    },
  },
  methods: {
    setNav(item) {
      this.activeNav = item.id;
      this.$emit('nav-changed', item.id);
    },
  },
};
</script>

<style scoped>
.tutor-navbar-shell {
  display: flex;
  height: 100vh;
  background: #f9fafb;
}

/* ═══════════════════════════════════
   SIDEBAR
   ═══════════════════════════════════ */
.sidebar {
  width: 240px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  padding: 20px;
  display: flex;
  flex-direction: column;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
  overflow-y: auto;
}

.sidebar-brand {
  margin-bottom: 30px;
}

.brand-name {
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 4px;
}

.brand-sub {
  font-size: 11px;
  opacity: 0.8;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.sidebar-nav {
  list-style: none;
  padding: 0;
  margin: 0;
  flex: 1;
}

.sidebar-nav li {
  margin-bottom: 8px;
  border-radius: 8px;
  transition: all 0.2s;
}

.sidebar-nav li:hover,
.sidebar-nav li.active {
  background: rgba(255, 255, 255, 0.15);
}

.sidebar-nav li.active {
  background: rgba(255, 255, 255, 0.2);
  border-left: 4px solid #fff;
  padding-left: 12px;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  color: #fff;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s;
}

.nav-link:hover {
  transform: translateX(4px);
}

.nav-icon {
  font-size: 18px;
  display: inline-flex;
  align-items: center;
}

.sidebar-bottom {
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  padding-top: 15px;
  margin-top: 15px;
}

.sidebar-links {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sidebar-links .nav-link {
  font-size: 12px;
  opacity: 0.9;
}

/* ═══════════════════════════════════
   MAIN AREA
   ═══════════════════════════════════ */
.main-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* ═══════════════════════════════════
   TOPBAR
   ═══════════════════════════════════ */
.topbar {
  background: #fff;
  border-bottom: 1px solid #e5e7eb;
  padding: 12px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.topbar-brand {
  font-size: 18px;
  font-weight: 700;
  color: #667eea;
  white-space: nowrap;
}

.topbar-search {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  background: #f3f4f6;
  border-radius: 8px;
  padding: 8px 12px;
  max-width: 400px;
}

.search-icon {
  color: #9ca3af;
  font-size: 16px;
}

.topbar-search input {
  flex: 1;
  border: none;
  background: transparent;
  outline: none;
  font-size: 13px;
  color: #374151;
}

.topbar-search input::placeholder {
  color: #9ca3af;
}

.topbar-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.topbar-icon-btn {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  padding: 4px;
  border-radius: 6px;
  transition: all 0.2s;
}

.topbar-icon-btn:hover {
  background: #f3f4f6;
}

.avatar {
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

/* Responsive */
@media (max-width: 768px) {
  .sidebar {
    position: fixed;
    left: 0;
    top: 0;
    height: 100vh;
    z-index: 999;
    transform: translateX(-100%);
    transition: transform 0.3s;
  }

  .sidebar.open {
    transform: translateX(0);
  }

  .topbar-search {
    display: none;
  }

  .topbar {
    padding: 12px 16px;
  }
}
</style>
