<template>
  <aside class="tutor-sidebar">
    <div class="sidebar-brand">
      <div class="brand-name">EduGrowth</div>
      <div class="brand-sub">Tutor Portal</div>
    </div>

    <ul class="sidebar-nav">
      <li
        v-for="item in navItems"
        :key="item.id"
        :class="{ active: isActive(item.path) }"
      >
        <router-link :to="item.path" class="nav-link">
          <span class="nav-icon" v-html="item.icon"></span>
          {{ item.label }}
        </router-link>
      </li>
    </ul>

    <div class="sidebar-bottom">
      <div class="sidebar-links">
        <router-link to="/tutor/settings" class="nav-link">
          <span class="nav-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg></span> Settings
        </router-link>
        <a href="#" class="nav-link" @click.prevent="logout">
          <span class="nav-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg></span> Logout
        </a>
      </div>
    </div>
  </aside>
</template>

<script>
export default {
  name: 'TutorSidebar',
  data() {
    return {
      navItems: [
        { id: 'dashboard', label: 'Dashboard', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>', path: '/tutor' },
        { id: 'subjects', label: 'My Subjects', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>', path: '/tutor/subjects' },
        { id: 'lessons', label: 'Lessons', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>', path: '/tutor/lessons' },
        { id: 'discussions', label: 'Discussions', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>', path: '/tutor/discussions' },
        { id: 'live-classes', label: 'Live Classes', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>', path: '/tutor/live-classes' },
      ],
    };
  },
 methods: {
  isActive(path) {
    // Dashboard should only be active on /tutor
    if (path === '/tutor') {
      return this.$route.path === '/tutor';
    }

    return this.$route.path === path ||
           this.$route.path.startsWith(path + '/');
  },

  logout() {
    localStorage.removeItem('user');
    this.$router.push('/login');
  }
}
};
</script>

<style scoped>
.tutor-sidebar {
  width: 240px;
  background: linear-gradient(135deg, #1A3FA6 0%, #2563EB 60%, #3B82F6 100%);
  color: #fff;
  padding: 20px;
  display: flex;
  flex-direction: column;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
  overflow-y: auto;
  position: sticky;
  top: 0;
  height: 100vh;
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

.sidebar-nav li:hover {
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

/* Scrollbar styling */
.tutor-sidebar::-webkit-scrollbar {
  width: 6px;
}

.tutor-sidebar::-webkit-scrollbar-track {
  background: transparent;
}

.tutor-sidebar::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 3px;
}

.tutor-sidebar::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.5);
}

/* Responsive */
@media (max-width: 768px) {
  .tutor-sidebar {
    position: fixed;
    left: 0;
    top: 0;
    width: 240px;
    height: 100vh;
    z-index: 999;
    transform: translateX(-100%);
    transition: transform 0.3s;
  }

  .tutor-sidebar.open {
    transform: translateX(0);
  }
}
</style>
