<template>
  <div class="adm-shell">
    <!-- ── SIDEBAR ── -->
    <aside class="adm-sidebar">
      <div class="adm-brand">
        <div class="adm-brand-name">EduGrowth</div>
        <div class="adm-brand-sub">Admin Portal</div>
      </div>

      <ul class="adm-nav">
        <li v-for="item in navItems" :key="item.label" :class="{ 'adm-nav-active': isActiveRoute(item.route) }">
          <router-link :to="item.route" @click="setActiveNav(item)">
            <span class="adm-nav-icon" v-html="item.icon"></span>
            {{ item.label }}
          </router-link>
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
        <span class="adm-page-heading">{{ pageTitle }}</span>

        <div class="adm-search-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input v-model="searchQuery" type="text" :placeholder="searchPlaceholder" />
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

      <!-- Page body - Dynamic content area -->
      <div class="adm-body">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AdminLayout',
  data() {
    return {
      searchQuery: '',
      adminUser: { name: 'Admin User', role: 'SUPER ADMIN' },
      navItems: [
        { 
          label: 'Overview', 
          route: '/admin',                    
          icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>' 
        },
        { 
          label: 'Students', 
          route: '/admin/students',           
          icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>' 
        },
        { 
          label: 'Tutors',   
          route: '/admin/tutors',             
          icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' 
        },
        { 
          label: 'Courses',  
          route: '/admin/courses',            
          icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>' 
        },
      ],
    }
  },
  computed: {
    pageTitle() {
      const routeMap = {
        '/admin': 'Overview',
        '/admin/documents': 'Documents',
        '/admin/students': 'Student Directory',
        '/admin/tutors': 'Tutor Directory',
        '/admin/courses': 'Course Management',
      }
      return routeMap[this.$route.path] || 'Admin Panel'
    },
    searchPlaceholder() {
      const placeholderMap = {
        '/admin': 'Search data...',
        '/admin/documents': 'Search documents...',
        '/admin/students': 'Search students, courses, or analytics...',
        '/admin/tutors': 'Search tutors, subjects, or IDs...',
        '/admin/courses': 'Search courses, tutors, or IDs...',
      }
      return placeholderMap[this.$route.path] || 'Search...'
    }
  },
  methods: {
    isActiveRoute(route) {
      // Exact match for overview, starts with for sub-routes
      if (route === '/admin') {
        return this.$route.path === '/admin'
      }
      return this.$route.path.startsWith(route)
    },
    setActiveNav(item) {
      // Vue Router will handle the navigation
    },
    logout() {
      if (confirm('Log out?')) {
        this.$router.push('/login')
      }
    }
  },
}
</script>

<style>
/* =============================================
   EduGrowth Admin Dashboard Layout — Consistent Styles
   All classes prefixed adm- to avoid conflicts
   ============================================= */

.adm-shell {
  display: flex;
  min-height: 100vh;
  background: #f3f5f9;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 14px;
  color: #1a1d23;
}

/* ── Sidebar ─────────────────────────────────── */
.adm-sidebar {
  width: 220px;
  min-width: 220px;
  flex-shrink: 0;
  background: #f3f5f9;
  display: flex;
  flex-direction: column;
  position: sticky;
  top: 0;
  height: 100vh;
  overflow-y: auto;
  padding: 22px 0 18px;
}

.adm-brand { padding: 0 22px 24px; }
.adm-brand-name { font-size: 19px; font-weight: 800; color: #2563eb; letter-spacing: -0.4px; }
.adm-brand-sub  { font-size: 11px; color: #9ca3af; font-weight: 600; margin-top: 2px; }

.adm-nav { list-style: none; padding: 0 12px; display: flex; flex-direction: column; gap: 2px; flex: 1; }

.adm-nav li a {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 13px; border-radius: 9px;
  color: #5a6170; font-size: 13.5px; font-weight: 500;
  text-decoration: none; transition: background 0.12s, color 0.12s;
}
.adm-nav li a:hover { background: #fff; color: #2563eb; }
.adm-nav-active a,
.adm-nav li a.router-link-active   { background: #dbeafe !important; color: #2563eb !important; font-weight: 700 !important; }

.adm-nav-icon { width: 18px; height: 18px; flex-shrink: 0; }
.adm-nav-icon svg { width: 100%; height: 100%; }

.adm-sidebar-footer { padding: 14px 12px 0; display: flex; flex-direction: column; gap: 2px; }

.adm-divider { height: 1px; background: #e2e5ec; margin: 0 2px 10px; }

.adm-footer-link {
  display: flex; align-items: center; gap: 9px;
  padding: 9px 13px; border-radius: 9px;
  font-size: 13px; font-weight: 500; color: #5a6170;
  text-decoration: none; transition: background 0.12s;
}
.adm-footer-link svg { width: 15px; height: 15px; flex-shrink: 0; }
.adm-footer-link:hover { background: #fff; }
.adm-logout { color: #dc2626; }
.adm-logout:hover { background: #fef2f2 !important; }

/* ── Main area ───────────────────────────────── */
.adm-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow-y: auto;
  min-height: 100vh;
}

/* ── Topbar ──────────────────────────────────── */
.adm-topbar {
  display: flex; align-items: center; gap: 20px;
  padding: 14px 28px;
  background: #f3f5f9;
  position: sticky; top: 0; z-index: 20;
  border-bottom: 1px solid #e4e7ec;
}

.adm-page-heading { font-size: 20px; font-weight: 700; color: #2563eb; white-space: nowrap; }

.adm-search-wrap {
  flex: 1; max-width: 400px; margin-left: 12px;
  display: flex; align-items: center; gap: 8px;
  background: #fff; border: 1px solid #e2e5ec; border-radius: 24px; padding: 9px 16px;
  transition: border-color 0.15s;
}
.adm-search-wrap:focus-within { border-color: #2563eb; }
.adm-search-wrap svg { width: 14px; height: 14px; color: #9ca3af; flex-shrink: 0; }
.adm-search-wrap input { flex: 1; border: none; background: transparent; font-size: 13px; color: #1a1d23; outline: none; font-family: inherit; }
.adm-search-wrap input::placeholder { color: #9ca3af; }

.adm-topbar-right { display: flex; align-items: center; gap: 14px; margin-left: auto; }

.adm-icon-btn {
  background: none; border: none; color: #5a6170;
  width: 34px; height: 34px; border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; position: relative; transition: color 0.12s, background 0.12s;
}
.adm-icon-btn:hover { color: #1a1d23; background: #e8eaed; }
.adm-icon-btn svg { width: 18px; height: 18px; }

.adm-notif-dot {
  position: absolute; top: 4px; right: 4px;
  width: 7px; height: 7px; background: #ef4444;
  border-radius: 50%; border: 1.5px solid #f3f5f9;
}

.adm-user-chip { display: flex; align-items: center; gap: 9px; }
.adm-user-av   { width: 36px; height: 36px; border-radius: 50%; overflow: hidden; flex-shrink: 0; border: 2px solid #e2e5ec; }
.adm-user-av img { width: 100%; height: 100%; object-fit: cover; display: block; }
.adm-user-name { font-size: 13px; font-weight: 700; color: #1a1d23; line-height: 1.2; }
.adm-user-role { font-size: 10px; font-weight: 700; color: #9ca3af; letter-spacing: 0.4px; }

/* ── Body ────────────────────────────────────── */
.adm-body { 
  flex: 1; 
  padding: 22px 28px 48px; 
  display: flex; 
  flex-direction: column; 
  gap: 24px; 
}

/* ── Responsive ──────────────────────────────── */
@media (max-width: 768px) {
  .adm-sidebar { display: none; }
  .adm-topbar  { padding: 12px 16px; flex-wrap: wrap; }
  .adm-search-wrap { margin-left: 0; order: 3; max-width: 100%; flex-basis: 100%; }
  .adm-body    { padding: 16px 14px 40px; }
}
</style>