<template>
  <div class="subjects-page" @click="closeAllMenus">
    <!-- Verification Required Modal -->
    <VerificationRequiredModal
      v-if="showVerificationModal"
      @close="showVerificationModal = false"
      @go-to-settings="goToSettings"
    />

    <!-- Content (hidden if not verified) -->
    <div v-show="!showVerificationModal">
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
      <button class="btn-add-subject" @click="openCreateCourseModal">
        ＋ Add New Course
      </button>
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
              <div class="subject-name">{{ subject.title }}</div>
              <div class="subject-meta">
                <span
                  class="course-type"
                  :class="subject.type"
                >
                  {{ subject.type === 'free' ? 'Free' : `$${subject.price}` }}
                </span>
              </div>
              <div class="subject-description">{{ subject.description }}</div>
            </div>

            <div class="subject-stats">
              <div class="stat-box">
                <div class="stat-label">Students</div>
                <div class="stat-value">{{ subject.enrolled_students }}</div>
              </div>
              <div class="stat-box">
                <div class="stat-label">Lessons</div>
                <div class="stat-value">{{ subject.lesson_count }}</div>
              </div>
            </div>

            <div class="subject-actions">
              <button
                class="btn-view-students"
                @click="viewStudents(subject)"
              >
                View Students
              </button>
              <router-link
                :to="{
                  path: '/tutor/lessons',
                  query: {
                    subjectId: subject.id,
                    subjectName: subject.title,
                  },
                }"
                class="btn-plan"
              >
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
            <button class="danger" @click="deleteSubject(subject.id)">
              🗑️ Delete
            </button>
          </div>
        </div>

        <!-- Add New Subject card -->
        <div class="add-subject-card" @click="openCreateCourseModal">
          <div class="add-circle">＋</div>
          <div class="add-subject-title">Add New Course</div>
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

    <!-- Create Course Modal -->
    <TutorCreateSubject
      :is-open="showCreateCourseModal"
      :subject-to-edit="subjectToEdit"
      @close="closeCreateModal"
      @course-created="onCourseCreated"
      @course-updated="onCourseUpdated"
    />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import TutorCreateSubject from './TutorCreateSubject.vue';
import VerificationRequiredModal from '../VerificationRequiredModal.vue';
import api from '../../../axios';
import * as tutorProfileService from '../../../services/tutorprofileservice.js';

// ============ DATA =============
const router = useRouter();
const searchQuery = ref('');
const openMenuId = ref(null);
const showCreateCourseModal = ref(false);
const showVerificationModal = ref(false);
const isLoadingProfile = ref(false);

const subjects = ref([]);
const loadingSubjects = ref(false);
const localSubjectsKey = 'tutorSubjects';
const subjectToEdit = ref(null);

const metrics = ref({
  rating: 4.9,
  teachingHours: 1240,
  hoursChange: '+12% this month',
  successRate: 94,
  successBadge: 'Top 5% Tutor',
});

const nextClass = ref({
  time: '14:00 – 15:30',
  subject: 'Calculus: Integration by Parts',
  avatars: ['AK', 'BL'],
  extraCount: 16,
});

const curriculumUpdates = ref([
  {
    text: 'Quiz added to Chemistry',
    time: '2 hours ago',
    color: 'green',
  },
  { text: 'Physics Homework Due', time: 'Tomorrow', color: 'blue' },
]);

// ============ COMPUTED =============
const filteredSubjects = computed(() => {
  const q = searchQuery.value.toLowerCase().trim();
  if (!q) return subjects.value;
  return subjects.value.filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      s.grade.toLowerCase().includes(q)
  );
});

// ============ METHODS =============

/**
 * Load subjects from API with multiple endpoint fallbacks
 */
async function loadSubjects() {
  loadingSubjects.value = true;

  try {
    const endpoints = [
      '/tutor/my-courses',
      '/subjects',
      '/tutor/subjects',
      '/courses',
    ];
    let payload = null;

    for (const endpoint of endpoints) {
      try {
        const response = await api.get(endpoint);
        payload = response?.data;
        if (extractSubjectItems(payload).length || response?.status === 200) {
          break;
        }
      } catch (error) {
        if (error?.response?.status && error.response.status !== 404) {
          throw error;
        }
      }
    }

    let remoteSubjects = extractSubjectItems(payload)
      .map((item) => normalizeSubject(item))
      .filter(Boolean);

    // Fetch lesson counts for each course if not included in the response
    remoteSubjects = await Promise.all(
      remoteSubjects.map(async (subject) => {
        // If lesson count is already provided and greater than 0, use it
        if (subject.lessons && subject.lessons > 0) {
          return subject;
        }

        // Otherwise, fetch lessons for this course
        try {
          const lessonResponse = await api.get(
            `/tutor/courses/${subject.id}/lessons`
          );
          const lessonItems =
            (Array.isArray(lessonResponse?.data?.data)
              ? lessonResponse.data.data
              : Array.isArray(lessonResponse?.data?.lessons)
              ? lessonResponse.data.lessons
              : Array.isArray(lessonResponse?.data)
              ? lessonResponse.data
              : []) || [];

          return {
            ...subject,
            lessons: lessonItems.length,
          };
        } catch (error) {
          // If endpoint fails, keep the original lesson count
          return subject;
        }
      })
    );

    subjects.value = remoteSubjects;
    saveSubjectsToStorage(subjects.value);
  } catch (error) {
    subjects.value = [];
  } finally {
    loadingSubjects.value = false;
  }
}

/**
 * Extract array of subject items from various response formats
 */
function extractSubjectItems(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.subjects)) return payload.subjects;
  if (Array.isArray(payload?.courses)) return payload.courses;
  if (Array.isArray(payload?.results)) return payload.results;

  if (payload && typeof payload === 'object') {
    const nested =
      payload?.data?.subjects ||
      payload?.data?.courses ||
      payload?.data?.results ||
      payload?.subject ||
      payload?.course;
    if (Array.isArray(nested)) return nested;
    if (nested && typeof nested === 'object') return [nested];
  }

  return [];
}

/**
 * Normalize subject data from various formats to consistent schema
 */
function normalizeSubject(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const source = raw.subject || raw.course || raw.data || raw;

  return {
    id:
      source.id ||
      source.subject_id ||
      source.course_id ||
      source.uuid ||
      source.name ||
      source.title,
    title:
      source.title ||
      source.name ||
      source.subject_name ||
      source.course_name ||
      'Untitled course',
    name:
      source.title ||
      source.name ||
      source.subject_name ||
      source.course_name ||
      'Untitled course',
    description: source.description || '',
    type: source.type || 'free',
    price: source.price || 0,
    grade: source.grade || source.grade_level || source.level || 'Grade 10',
    track: source.track || source.category || 'General',
    icon: source.icon || '📚',
    iconColor: source.iconColor || source.color || 'purple',
    students: source.students || source.student_count || 0,
    lessons: source.lessons !== undefined ? source.lessons : (source.lesson_count !== undefined ? source.lesson_count : 0),
  };
}

/**
 * Toggle context menu visibility for a subject
 */
function toggleMenu(id) {
  openMenuId.value = openMenuId.value === id ? null : id;
}

/**
 * Close all open menus
 */
function closeAllMenus() {
  openMenuId.value = null;
}

/**
 * Open the create course modal
 */
function openCreateCourseModal() {
  subjectToEdit.value = null;
  showCreateCourseModal.value = true;
}

/**
 * Close the create/edit modal
 */
function closeCreateModal() {
  subjectToEdit.value = null;
  showCreateCourseModal.value = false;
}

/**
 * Handle new course creation
 */
async function onCourseCreated(course) {
  const subject = normalizeSubject(course);
  if (subject) {
    // Try to fetch lesson count for the newly created course
    try {
      const lessonResponse = await api.get(
        `/tutor/courses/${subject.id}/lessons`
      );
      const lessonItems =
        (Array.isArray(lessonResponse?.data?.data)
          ? lessonResponse.data.data
          : Array.isArray(lessonResponse?.data?.lessons)
          ? lessonResponse.data.lessons
          : Array.isArray(lessonResponse?.data)
          ? lessonResponse.data
          : []) || [];

      subject.lessons = lessonItems.length;
    } catch (error) {
      // Keep the original lesson count (0)
    }

    subjects.value = [
      subject,
      ...subjects.value.filter((item) => String(item.id) !== String(subject.id)),
    ];
    saveSubjectsToStorage(subjects.value);
  }
}

/**
 * Handle course update (edit)
 */
async function onCourseUpdated(course) {
  const subject = normalizeSubject(course);
  if (subject) {
    const index = subjects.value.findIndex((s) => String(s.id) === String(subject.id));
    if (index >= 0) {
      subjects.value[index] = subject;
      saveSubjectsToStorage(subjects.value);
    }
  }
}

/**
 * Save subjects to localStorage
 */
function saveSubjectsToStorage(subjectsToSave) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(localSubjectsKey, JSON.stringify(subjectsToSave));
}

/**
 * Edit a subject (opens modal with existing data)
 */
function editSubject(subject) {
  subjectToEdit.value = subject;
  showCreateCourseModal.value = true;
}

/**
 * Delete a subject after confirmation with backend API call
 */
async function deleteSubject(id) {
  if (!confirm('Delete this subject? This action cannot be undone.')) return;
  
  try {
    // Call backend API to delete the course
    await api.delete(`/tutor/courses/${id}`);
    
    // Remove from local state
    subjects.value = subjects.value.filter((s) => s.id !== id);
    saveSubjectsToStorage(subjects.value);
    openMenuId.value = null;
    
    console.log(`[TutorSubject] ✓ Course ${id} deleted successfully`);
  } catch (error) {
    console.error('[TutorSubject] Error deleting course:', {
      status: error?.response?.status,
      message: error?.response?.data?.message,
      errors: error?.response?.data?.errors,
    });
    alert(`Error deleting subject: ${error?.response?.data?.message || error?.message}`);
  }
}

/**
 * View students for a subject
 */
function viewStudents(subject) {
  alert(`Viewing students for: ${subject.name}`);
  openMenuId.value = null;
}

/**
 * Enter classroom for next class
 */
function enterClassroom() {
  router.push({ name: 'TutorLiveClassRoom', params: { id: 1 } });
}

// ============ VERIFICATION CHECK =============
async function checkVerificationStatus() {
  isLoadingProfile.value = true;
  try {
    const result = await tutorProfileService.getTutorProfile();
    console.log('[TutorSubject] FULL result object:', result);
    console.log('[TutorSubject] result.data keys:', Object.keys(result.data || {}));
    console.log('[TutorSubject] result.data.user:', result.data?.user);
    console.log('[TutorSubject] result.data keys (detailed):', JSON.stringify(result.data, null, 2));
    
    if (result.success && result.data) {
      // Try multiple data paths
      let userData = null;
      if (result.data.user) {
        userData = result.data.user;
        console.log('[TutorSubject] Found data via result.data.user');
      } else if (result.data.data?.user) {
        userData = result.data.data.user;
        console.log('[TutorSubject] Found data via result.data.data.user');
      } else {
        userData = result.data;
        console.log('[TutorSubject] Using result.data directly');
      }
      
      const isApproved = userData?.is_approved;
      console.log('[TutorSubject] userData:', userData);
      console.log('[TutorSubject] userData JSON:', JSON.stringify(userData, null, 2));
      console.log('[TutorSubject] All userData keys:', Object.keys(userData || {}));
      console.log('[TutorSubject] Raw is_approved value:', isApproved);
      console.log('[TutorSubject] Type of is_approved:', typeof isApproved);
      
      // Handle both numeric (1/0) and boolean (true/false) values
      const isApprovedBoolean = isApproved === 1 || isApproved === true || isApproved === '1';
      const isUnverified = !isApprovedBoolean;
      showVerificationModal.value = isUnverified;
      
      console.log('[TutorSubject] isApprovedBoolean:', isApprovedBoolean);
      console.log('[TutorSubject] isUnverified:', isUnverified);
      console.log('[TutorSubject] Final showVerificationModal:', showVerificationModal.value);
    } else {
      console.warn('[TutorSubject] No profile data received, hiding modal');
      showVerificationModal.value = false;
    }
  } catch (error) {
    console.error('[TutorSubject] Error checking verification:', error);
    showVerificationModal.value = false;
  } finally {
    isLoadingProfile.value = false;
  }
}

function goToSettings() {
  // Navigate to parent Settings page in tutor dashboard
  const parentElement = document.querySelector('[data-tutor-container]');
  if (parentElement) {
    const event = new CustomEvent('switch-tab', { detail: 'settings' });
    window.dispatchEvent(event);
  }
  showVerificationModal.value = false;
}

/**
 * Handle refresh verification event (e.g., when returning from settings)
 */
function handleVerificationRefresh() {
  console.log('[TutorSubject] Refreshing verification status from event');
  checkVerificationStatus();
}

// ============ LIFECYCLE =============
onMounted(() => {
  checkVerificationStatus();
  loadSubjects();
  
  // Listen for verification status refresh when returning from settings
  window.addEventListener('refresh-verification', handleVerificationRefresh);
});

onBeforeUnmount(() => {
  window.removeEventListener('refresh-verification', handleVerificationRefresh);
});
</script>

<style src="./TutorSubject.css" scoped></style>
