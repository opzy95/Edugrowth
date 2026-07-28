<template>
  <div class="student-dashboard-sidebar-wrapper">
    <!-- Sidebar -->
    <aside class="student-dashboard-sidebar" :class="{ 'student-dashboard-sidebar-open': isOpen }">
      <div class="student-dashboard-brand">
        <h2>EduGrowth</h2>
        <p>Learning Portal</p>
      </div>

      <nav class="student-dashboard-nav" aria-label="Student navigation">
        <router-link 
          class="student-dashboard-nav-item" 
          to="/student"
          :class="{ 'student-dashboard-nav-active': isActive('/student') }"
        >
          <span class="student-dashboard-nav-icon">▦</span>
          Dashboard
        </router-link>
        <router-link 
          class="student-dashboard-nav-item" 
          to="/student/subjects"
          :class="{ 'student-dashboard-nav-active': isActive('/student/subjects') }"
        >
          <span class="student-dashboard-nav-icon">▤</span>
          Subjects
        </router-link>
        <router-link 
          class="student-dashboard-nav-item" 
          to="/student/live-classes"
          :class="{ 'student-dashboard-nav-active': isActive('/student/live-classes') }"
        >
          <span class="student-dashboard-nav-icon">⚡</span>
          Live Classes
        </router-link>
        <router-link 
          class="student-dashboard-nav-item" 
          to="/student/discussions"
          :class="{ 'student-dashboard-nav-active': isActive('/student/discussions') }"
        >
          <span class="student-dashboard-nav-icon">▱</span>
          Discussions
        </router-link>
        <router-link 
          class="student-dashboard-nav-item" 
          to="/student/profile"
          :class="{ 'student-dashboard-nav-active': isActive('/student/profile') }"
        >
          <span class="student-dashboard-nav-icon">♙</span>
          Profile
        </router-link>
      </nav>

      <div class="student-dashboard-sidebar-footer">
        <router-link 
          class="student-dashboard-nav-item" 
          to="/login"
        >
          <span class="student-dashboard-nav-icon">↪</span>
          Logout
        </router-link>
      </div>
    </aside>

    <!-- Backdrop (mobile) -->
    <div
      v-if="isOpen"
      class="student-dashboard-sidebar-backdrop"
      @click="closeMenu"
    ></div>

    <!-- Menu Button (mobile) -->
    <button
      class="student-dashboard-menu-btn"
      type="button"
      aria-label="Open student navigation"
      @click="toggleMenu"
    >
      <span></span>
      <span></span>
      <span></span>
    </button>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import { useRoute } from 'vue-router'
import './StudentSidebar.css'

export default defineComponent({
  name: 'StudentSidebar',
  props: {
    isOpen: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['toggle-menu', 'close-menu'],
  setup(props, { emit }) {
    const route = useRoute()

    function toggleMenu() {
      emit('toggle-menu')
    }

    function closeMenu() {
      emit('close-menu')
    }

   function isActive(path) {
  // Dashboard should only be active on /student
  if (path === '/student') {
    return route.path === '/student'
  }

  return route.path === path || route.path.startsWith(path + '/')
}
    return {
      toggleMenu,
      closeMenu,
      isActive,
    }
  },
})
</script>
