<template>
  <div class="lessons-picker-overlay" @click.self="close">
    <div class="lessons-picker-modal">
      <!-- Header -->
      <div class="lessons-picker-header">
        <div>
          <h2>{{ course.name }}</h2>
          <p>Select a lesson to continue learning</p>
        </div>
        <button class="lessons-picker-close" @click="close">✕</button>
      </div>

      <!-- Lessons List -->
      <div class="lessons-picker-content">
        <div v-if="loading" class="lessons-loading">
          <p>Loading lessons...</p>
        </div>

        <div v-else-if="lessons.length === 0" class="lessons-empty">
          <div class="lessons-empty-icon">📚</div>
          <p>No lessons available for this course yet.</p>
        </div>

        <div v-else class="lessons-list">
          <div
            v-for="(lesson, index) in lessons"
            :key="lesson.id"
            class="lesson-card"
            :class="{ 'lesson-card-taken': lesson.is_taken, 'lesson-card-not-started': !lesson.is_taken }"
            @click="selectLesson(lesson)"
          >
            <div class="lesson-card-header">
              <div class="lesson-number">{{ index + 1 }}</div>
              <div class="lesson-info">
                <h3>{{ lesson.title }}</h3>
                <p class="lesson-type">{{ getLessonTypeLabel(lesson.type) }}</p>
              </div>
              <div class="lesson-status-badge">
                <span v-if="lesson.progress_status === 'finished'" class="status-finished">✓ COMPLETED</span>
                <span v-else-if="lesson.progress_status === 'ongoing'" class="status-ongoing">⏱ IN PROGRESS</span>
                <span v-else class="status-not-started">NOT STARTED</span>
              </div>
            </div>

            <div class="lesson-card-details">
              <span class="lesson-detail" v-if="lesson.description">
                📝 {{ lesson.description }}
              </span>
              <div class="lesson-meta">
                <span class="lesson-meta-item">
                  📅 {{ formatDate(lesson.created_at) }}
                </span>
                <span v-if="lesson.grade" class="lesson-level-badge">
                  🎓 Grade: <strong>{{ lesson.grade }}</strong>
                </span>
                <span v-if="lesson.is_taken && lesson.score" class="lesson-score">
                  📊 Score: <strong>{{ lesson.score }}%</strong>
                </span>
                <span v-if="lesson.status" class="lesson-status" :class="lesson.status.toLowerCase()">
                  {{ lesson.status }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="lessons-picker-footer">
        <button class="lessons-picker-cancel" @click="close">Cancel</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import api from '../../../axios.js'

const props = defineProps({
  course: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['close', 'lesson-selected'])

const loading = ref(false)
const lessons = ref([])

// Load lessons for the course
const loadLessons = async () => {
  try {
    loading.value = true
    
    if (!props.course || !props.course.id) {
      console.warn('[StudentLessonsPicker] Course or course.id is undefined:', props.course)
      lessons.value = []
      loading.value = false
      return
    }
    
    console.log('[StudentLessonsPicker] Loading lessons for course:', props.course.id)

    const response = await api.get(`/student/courses/${props.course.id}/lessons`)

    console.log('[StudentLessonsPicker] Full response:', response)
    console.log('[StudentLessonsPicker] Response data:', response.data)

    if (response.data?.data) {
      lessons.value = response.data.data
      console.log('[StudentLessonsPicker] ✓ Loaded from response.data.data:', lessons.value.length, 'lessons')
    } else if (response.data?.lessons) {
      lessons.value = response.data.lessons
      console.log('[StudentLessonsPicker] ✓ Loaded from response.data.lessons:', lessons.value.length, 'lessons')
    } else if (Array.isArray(response.data)) {
      lessons.value = response.data
      console.log('[StudentLessonsPicker] ✓ Loaded from response.data array:', lessons.value.length, 'lessons')
    } else {
      console.warn('[StudentLessonsPicker] Unexpected response format:', response.data)
      lessons.value = []
    }

    console.log('[StudentLessonsPicker] Final lessons count:', lessons.value.length)
  } catch (error) {
    console.error('[StudentLessonsPicker] Error loading lessons:', {
      status: error?.response?.status,
      message: error?.response?.data?.message,
      fullError: error,
    })
    lessons.value = []
  } finally {
    loading.value = false
  }
}

// Reload lessons when parent signals progress update
watch(() => props.course?.id, () => {
  loadLessons()
}, { immediate: true })

const getLessonTypeLabel = (type) => {
  const types = {
    'text': 'Text Content',
    'video': 'Video',
    'file': 'Document',
  }
  return types[type] || type
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric' 
  })
}

const selectLesson = (lesson) => {
  console.log('[StudentLessonsPicker] Lesson selected:', lesson.title)
  emit('lesson-selected', lesson)
  close()
}

const close = () => {
  emit('close')
}
</script>

<style scoped>
.lessons-picker-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.lessons-picker-modal {
  background: #fff;
  border-radius: 12px;
  max-width: 600px;
  width: 90%;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.lessons-picker-header {
  padding: 24px;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.lessons-picker-header h2 {
  font-size: 24px;
  font-weight: 700;
  color: #1a1d23;
  margin: 0 0 8px 0;
}

.lessons-picker-header p {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

.lessons-picker-close {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #6b7280;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  transition: all 0.2s;
}

.lessons-picker-close:hover {
  background: #f3f4f6;
  color: #1a1d23;
}

.lessons-picker-content {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

.lessons-loading,
.lessons-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  color: #6b7280;
}

.lessons-empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.lessons-empty p {
  font-size: 16px;
  margin: 0;
}

.lessons-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.lesson-card {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s;
  background: #fff;
}

.lesson-card:hover {
  border-color: #667eea;
  background: #f9fafb;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.1);
  transform: translateX(4px);
}

.lesson-card-taken {
  border-color: #dcfce7;
  background: #f0fdf4;
}

.lesson-card-taken:hover {
  border-color: #15803d;
  box-shadow: 0 4px 12px rgba(21, 128, 61, 0.1);
}

.lesson-card-not-started {
  border-color: #fee2e2;
  background: #fef2f2;
}

.lesson-card-not-started:hover {
  border-color: #991b1b;
  box-shadow: 0 4px 12px rgba(153, 27, 27, 0.1);
}

.lesson-card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.lesson-number {
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 14px;
  flex-shrink: 0;
}

.lesson-info {
  flex: 1;
  min-width: 0;
}

.lesson-info h3 {
  font-size: 16px;
  font-weight: 600;
  color: #1a1d23;
  margin: 0;
  word-wrap: break-word;
}

.lesson-type {
  font-size: 12px;
  color: #667eea;
  font-weight: 500;
  margin: 4px 0 0 0;
}

.lesson-arrow {
  color: #d1d5db;
  font-size: 18px;
  flex-shrink: 0;
}

.lesson-status-badge {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-taken {
  display: inline-block;
  padding: 6px 12px;
  background: #dcfce7;
  color: #15803d;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.status-finished {
  display: inline-block;
  padding: 6px 12px;
  background: #dcfce7;
  color: #15803d;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.status-ongoing {
  display: inline-block;
  padding: 6px 12px;
  background: #fef3c7;
  color: #92400e;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.status-not-started {
  display: inline-block;
  padding: 6px 12px;
  background: #fee2e2;
  color: #991b1b;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.lesson-card-details {
  margin-left: 44px;
}

.lesson-detail {
  display: block;
  font-size: 13px;
  color: #6b7280;
  margin-bottom: 8px;
  line-height: 1.4;
}

.lesson-meta {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.lesson-meta-item {
  font-size: 12px;
  color: #9ca3af;
}

.lesson-grade {
  font-size: 12px;
  color: #15803d;
  font-weight: 600;
  background: #dcfce7;
  padding: 4px 8px;
  border-radius: 4px;
}

.lesson-grade strong {
  color: #15803d;
  font-weight: 700;
}

.lesson-level-badge {
  font-size: 12px;
  color: #1d4ed8;
  font-weight: 600;
  background: #dbeafe;
  padding: 4px 8px;
  border-radius: 4px;
}

.lesson-level-badge strong {
  color: #1d4ed8;
  font-weight: 700;
}

.lesson-score {
  font-size: 12px;
  color: #15803d;
  font-weight: 600;
  background: #dcfce7;
  padding: 4px 8px;
  border-radius: 4px;
}

.lesson-score strong {
  color: #15803d;
  font-weight: 700;
}

.lesson-status {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.lesson-status.published {
  background: #dcfce7;
  color: #15803d;
}

.lesson-status.draft {
  background: #fef3c7;
  color: #92400e;
}

.lessons-picker-footer {
  padding: 16px 24px;
  border-top: 1px solid #e5e7eb;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.lessons-picker-cancel {
  padding: 10px 20px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  background: #fff;
  color: #374151;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.lessons-picker-cancel:hover {
  background: #f3f4f6;
  border-color: #d1d5db;
}

@media (max-width: 640px) {
  .lessons-picker-modal {
    width: 95%;
    max-height: 90vh;
  }

  .lessons-picker-header {
    padding: 16px;
  }

  .lessons-picker-content {
    padding: 16px;
  }

  .lessons-picker-footer {
    padding: 12px 16px;
  }
}
</style>
