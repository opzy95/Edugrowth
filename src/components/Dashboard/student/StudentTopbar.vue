<template>
  <header class="student-topbar">
    <div class="search-bar">
      <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
      <input type="text" placeholder="Search courses, tutors, or goals..." />
    </div>
    <div class="topbar-actions">
      <button class="icon-btn" title="Notifications">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
      </button>
      <button class="avatar-sm" @click="goToProfile" :title="studentName" style="cursor: pointer;">
        <img v-if="studentAvatar" :src="studentAvatar" :alt="studentName" />
        <span v-else class="avatar-fallback">{{ studentInitials }}</span>
      </button>
    </div>
  </header>
</template>

<script>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { getStudentProfile } from '../../../services/studentprofileservice.js'

export default {
  name: 'StudentTopbar',
  setup() {
    const router = useRouter()
    const studentName = ref('Student')
    const studentAvatar = ref('')
    const loading = ref(true)

    const studentInitials = computed(() => {
      const name = studentName.value.trim()
      if (!name) return 'S'

      const parts = name.split(/\s+/).filter(Boolean)
      if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase()
      }

      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
    })

    const loadStudentData = async () => {
      try {
        const result = await getStudentProfile()
        if (result.success && result.data) {
          const data = result.data
          const name = `${data.first_name || ''} ${data.last_name || ''}`.trim() || data.name || 'Student'

          studentName.value = name
          studentAvatar.value = data.avatar_url || ''
          console.log('[StudentTopbar] Data loaded:', { studentName: studentName.value, studentAvatar: studentAvatar.value })
        }
        loading.value = false
      } catch (error) {
        console.error('[StudentTopbar] Error loading student data:', error)
        loading.value = false
      }
    }

    const goToProfile = () => {
      router.push('/student/profile')
    }

    onMounted(() => {
      loadStudentData()
    })

    return {
      studentName,
      studentAvatar,
      studentInitials,
      loading,
      goToProfile,
    }
  },
}
</script>

<style scoped>
/* ─── Top Bar ───────────────────────────────────────── */
.student-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 28px;
  background: #fff;
  border-bottom: 1px solid #e8ecf2;
  gap: 16px;
  position: sticky;
  top: 0;
  z-index: 10;
  width: 100%;
}

.search-bar {
  display: flex;
  align-items: center;
  background: #f4f6fb;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 9px 14px;
  gap: 10px;
  flex: 1;
  max-width: 420px;
}

.search-icon {
  width: 22px;
  height: 16px;
  color: #94a3b8;
  flex-shrink: 0;
}

.search-bar input {
  border: none;
  background: transparent;
  outline: none;
  font-size: 13.5px;
  color: #1a202c;
  width: 100%;
}

.search-bar input::placeholder {
  color: #94a3b8;
}

.topbar-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.icon-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: #64748b;
  padding: 6px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  transition: background 0.15s;
}

.icon-btn:hover {
  background: #f1f5f9;
}

.avatar-sm {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #cbd5e1;
  cursor: pointer;
  border: none;
  padding: 0;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.15s;
}

.avatar-sm:hover {
  transform: scale(1.1);
}

.avatar-sm img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
}

.avatar-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  font-weight: 700;
  color: #0f172a;
  background: linear-gradient(135deg, #e2e8f0, #cbd5e1);
  font-size: 13px;
  text-transform: uppercase;
}
</style>
