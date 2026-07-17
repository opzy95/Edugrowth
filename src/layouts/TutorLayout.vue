<template>
  <div class="tutor-layout">
    <!-- PERSISTENT SIDEBAR -->
    <TutorSidebar />

    <!-- MAIN CONTENT AREA -->
    <div class="main-area">
      <!-- TOPBAR -->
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
          <button 
            class="avatar-btn" 
            @click="navigateToSettings" 
            :title="`${tutorName} - Click to manage settings`"
          >
            <img v-if="avatarUrl" :src="avatarUrl" :alt="tutorName" class="avatar-img" />
            <div v-else class="avatar-initials">{{ getInitials(tutorName) }}</div>
          </button>
        </div>
      </header>

      <!-- ROUTER VIEW (Page Content Changes Here) -->
      <div class="page-content">
        <router-view></router-view>
      </div>
    </div>
  </div>
</template>

<script>
import TutorSidebar from '../components/Dashboard/tutor/TutorSidebar.vue'
import { getTutorProfile } from '../services/tutorprofileservice.js'

export default {
  name: 'TutorLayout',
  components: {
    TutorSidebar,
  },
  data() {
    return {
      searchQuery: '',
      tutorName: 'Tutor',
      avatarUrl: null,
    };
  },
  mounted() {
    this.loadTutorInfo();
  },
  methods: {
    async loadTutorInfo() {
      try {
        const result = await getTutorProfile();
        if (result.success && result.data) {
          const user = result.data.user || result.data;
          this.tutorName = user.name || user.first_name || 'Tutor';
          this.avatarUrl = user.avatar_url || null;
        }
      } catch (error) {
        console.warn('[TutorLayout] Could not load tutor info:', error?.message);
      }
    },
    getInitials(name) {
      if (!name) return 'T';
      return name
        .split(' ')
        .map(word => word.charAt(0).toUpperCase())
        .join('')
        .substring(0, 2);
    },
    navigateToSettings() {
      this.$router.push('/tutor/settings');
    },
  },
};
</script>

<style scoped>
.tutor-layout {
  display: flex;
  height: 100vh;
  background: #f9fafb;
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
  flex-shrink: 0;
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

.avatar-btn {
  background: none;
  border: none;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  padding: 0;
  cursor: pointer;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  flex-shrink: 0;
}

.avatar-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
}

.avatar-initials {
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

/* Old avatar class - keeping for backwards compatibility */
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

/* ═══════════════════════════════════
   PAGE CONTENT
   ═══════════════════════════════════ */
.page-content {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
}

/* ═══════════════════════════════════
   SCROLLBAR STYLING
   ═══════════════════════════════════ */
.page-content::-webkit-scrollbar {
  width: 6px;
}

.page-content::-webkit-scrollbar-track {
  background: transparent;
}

.page-content::-webkit-scrollbar-thumb {
  background: #d1d5db;
  border-radius: 3px;
}

.page-content::-webkit-scrollbar-thumb:hover {
  background: #9ca3af;
}

/* Responsive */
@media (max-width: 768px) {
  .sidebar {
    position: fixed;
    left: 0;
    top: 0;
    width: 240px;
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
