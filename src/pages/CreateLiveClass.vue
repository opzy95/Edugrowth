<template>
  <div class="max-w-2xl mx-auto p-6">
    <h1 class="text-2xl font-bold mb-4">Schedule Live Class</h1>

    <form v-if="!createdClass" @submit.prevent="createClass" class="space-y-4">
      <select v-model="form.course_id" class="w-full border p-2 rounded" required>
        <option value="">Select Course</option>
        <option v-for="course in courses" :key="course.id" :value="course.id">
          {{ course.title }}
        </option>
      </select>

      <input v-model="form.title" type="text" placeholder="Class Title: Week 3 - Algebra" class="w-full border p-2 rounded" required>

      <textarea v-model="form.description" placeholder="What will we cover?" class="w-full border p-2 rounded"></textarea>

      <input v-model="form.start_time" type="datetime-local" class="w-full border p-2 rounded" required>

      <input v-model="form.duration" type="number" placeholder="Duration in minutes" class="w-full border p-2 rounded" required>

      <button :disabled="loading" class="bg-blue-600 text-white px-4 py-2 rounded">
        {{ loading ? 'Creating...' : 'Create Class' }}
      </button>
    </form>

    <div v-if="errorMessage" class="mt-4 p-3 bg-red-100 text-red-700 rounded">
      {{ errorMessage }}
    </div>

    <div v-if="createdClass" class="mt-4 p-4 bg-green-100 rounded">
      <p class="font-semibold">Class created successfully!</p>
      <p class="text-sm mt-1">You can join it now or share the link with your students.</p>
      <div class="mt-3 flex gap-3">
        <router-link :to="`/live-class/${createdClass.id}`" class="text-blue-600 underline">
          Open class room
        </router-link>
        <button type="button" class="text-gray-700 underline" @click="resetForm">
          Create another
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../axios'

const loading = ref(false)
const createdClass = ref(null)
const courses = ref([])
const errorMessage = ref('')

const form = ref({
  course_id: '',
  title: '',
  description: '',
  start_time: '',
  duration: 60
})

const resetForm = () => {
  createdClass.value = null
  errorMessage.value = ''
  form.value = {
    course_id: '',
    title: '',
    description: '',
    start_time: '',
    duration: 60
  }
}

onMounted(async () => {
  try {
    const res = await api.get('/my-courses')
    const payload = res?.data
    courses.value = Array.isArray(payload?.data) ? payload.data : Array.isArray(payload) ? payload : []
  } catch (e) {
    errorMessage.value = e?.response?.data?.message || 'Unable to load your courses.'
  }
})

const createClass = async () => {
  loading.value = true
  errorMessage.value = ''
  try {
    const res = await api.post('/live-classes', form.value)
    createdClass.value = res?.data?.data || res?.data || null
  } catch (e) {
    errorMessage.value = e?.response?.data?.message || 'Unable to create the live class.'
  } finally {
    loading.value = false
  }
}
</script>