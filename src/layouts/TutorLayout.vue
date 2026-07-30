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
          <button class="search-icon-btn" type="button" aria-label="Search">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.35-4.35"></path>
            </svg>
          </button>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search courses, students..."
            aria-label="Search tutor dashboard"
          />
        </div>
        <div class="topbar-actions">
          <button class="topbar-icon-btn notification-btn" title="Notifications" type="button" aria-label="Notifications">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M15 17H4a2 2 0 0 0 2-2V9a6 6 0 1 1 12 0v6a2 2 0 0 0 2 2h-5"></path>
              <path d="M9 17v1a3 3 0 0 0 6 0v-1"></path>
            </svg>
          </button>
          <button
            class="avatar-btn"
            @click="navigateToSettings"
            :title="`${tutorName} - Click to manage settings`"
            type="button"
            aria-label="Open tutor settings"
          >
            <img v-if="avatarUrl && !avatarLoadError" :src="avatarUrl" :alt="tutorName" class="avatar-img" @error="handleAvatarError" />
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
import { extractAvatarUrl } from '../utils/urlHelpers.js'

export default {
  name: 'TutorLayout',
  components: {
    TutorSidebar,
  },
  provide() {
    return {
      tutorSearchQuery: () => this.searchQuery,
      setTutorSearchQuery: (value) => {
        this.searchQuery = value || ''
      },
    }
  },
  data() {
    return {
      searchQuery: '',
      tutorName: 'Tutor',
      avatarUrl: null,
      avatarLoadError: false,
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
          const payload = result.data.user || result.data.data?.user || result.data.data || result.data;
          const user = payload.user || payload;
          this.tutorName = user.name || [user.first_name, user.last_name].filter(Boolean).join(' ') || 'Tutor';
          const avatarValue = user.avatar_url || user.avatar || user.profile_photo || user.profile_picture || user.profile_photo_url || user.photo_url || user.image_url;
          this.avatarUrl = avatarValue ? (extractAvatarUrl(user) || avatarValue) : null;
          this.avatarLoadError = false;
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
    handleAvatarError() {
      this.avatarLoadError = true;
      this.avatarUrl = null;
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
  background: #ffffff;
  border-bottom: 1px solid #e5e7eb;
  padding: 12px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.06);
  flex-shrink: 0;
}

.topbar-brand {
  font-size: 18px;
  font-weight: 700;
  color: #2563eb;
  white-space: nowrap;
}

.topbar-search {
  position: relative;
  flex: 1;
  display: flex;
  align-items: center;
  background: #f3f6ff;
  border: 1px solid #dbeafe;
  border-radius: 999px;
  padding: 8px 14px 8px 40px;
  max-width: 420px;
}

.search-icon-btn {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  border: none;
  background: transparent;
  color: #64748b;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  cursor: pointer;
}

.search-icon-btn svg {
  width: 16px;
  height: 16px;
}

.topbar-search input {
  flex: 1;
  border: none;
  background: transparent;
  outline: none;
  font-size: 13px;
  color: #374151;
  padding: 0;
}

.topbar-search input::placeholder {
  color: #94a3b8;
}

.topbar-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.topbar-icon-btn {
  background: #eff6ff;
  border: none;
  font-size: 18px;
  cursor: pointer;
  padding: 8px;
  border-radius: 999px;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #2563eb;
}

.topbar-icon-btn svg {
  width: 18px;
  height: 18px;
}

.topbar-icon-btn:hover {
  background: #dbeafe;
  transform: translateY(-1px);
}

.avatar-btn {
  background: none;
  border: 2px solid #e5e7eb;
  width: 40px;
  height: 40px;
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
  transform: scale(1.04);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
}

.avatar-initials {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #2563eb 0%, #7c3aed 100%);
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
