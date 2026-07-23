<template>
  <div class="w-full h-screen flex flex-col">
    <div v-if="isTutor" class="bg-gray-900 text-white p-3 flex justify-between items-center">
      <div>
        Status:
        <span :class="classData?.status === 'live' ? 'text-green-400' : 'text-yellow-400'">
          {{ classData?.status }}
        </span>
      </div>
      <div class="space-x-2">
        <button
          v-if="classData?.status === 'scheduled'"
          @click="startClass"
          :disabled="loadingAction"
          class="bg-green-600 px-4 py-2 rounded">
          {{ loadingAction ? 'Starting...' : 'Start Class' }}
        </button>

        <button
          v-if="classData?.status === 'live'"
          @click="endClass"
          :disabled="loadingAction"
          class="bg-red-600 px-4 py-2 rounded">
          {{ loadingAction ? 'Ending...' : 'End Class' }}
        </button>
      </div>
    </div>

    <div v-if="loading" class="flex-1 flex items-center justify-center">
      Loading class...
    </div>

    <div v-else-if="error" class="flex-1 p-4 text-red-500">
      {{ error }}
    </div>

    <div v-else id="jitsi-container" class="flex-1"></div>
  </div>
</template>

<script setup>
import { onMounted, ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../axios'

const route = useRoute()
const router = useRouter()
const classId = route.params.id

const loading = ref(true)
const loadingAction = ref(false)
const error = ref(null)
const classData = ref(null)
const currentUser = ref(null)

const isTutor = computed(() => {
  return currentUser.value?.id === classData.value?.tutor_id
})

const startClass = async () => {
  loadingAction.value = true

  try {
    await api.patch(`/live-classes/${classId}/start`)

    classData.value.status = 'live'

    alert('Class is now LIVE. Students can join!')
  } catch (error) {
    console.error(error)
    alert('Failed to start class.')
  } finally {
    loadingAction.value = false
  }
}

const endClass = async () => {
  if (!confirm('End this live class?')) return

  loadingAction.value = true

  try {
    await api.patch(`/live-classes/${classId}/end`)

    classData.value.status = 'ended'

    alert('Class ended successfully.')

    router.push('/dashboard')
  } catch (error) {
    console.error(error)
    alert('Failed to end class.')
  } finally {
    loadingAction.value = false
  }
}

const initializeJitsi = () => {
  const container = document.getElementById('jitsi-container')

  if (!container) return

  if (!classData.value?.meeting_room) {
    console.error('Meeting room not found!', classData.value)
    error.value = 'Meeting room was not found.'
    return
  }

  console.log('Meeting Room:', classData.value.meeting_room)

  const createMeeting = () => {
    // eslint-disable-next-line no-undef
    new window.JitsiMeetExternalAPI('meet.jit.si', {
      roomName: classData.value.meeting_room,
      width: '100%',
      height: '100%',
      parentNode: container,

      userInfo: {
        displayName: currentUser.value?.name || 'Guest'
      },

      configOverwrite: {
        prejoinPageEnabled: false
      }
    })
  }

  if (window.JitsiMeetExternalAPI) {
    createMeeting()
    return
  }

  const script = document.createElement('script')
  script.src = 'https://meet.jit.si/external_api.js'
  script.async = true

  script.onload = () => {
    createMeeting()
  }

  document.body.appendChild(script)
}

onMounted(async () => {
  try {
    const userRes = await api.get('/user')

    currentUser.value = userRes.data.user || userRes.data

    const res = await api.get(`/live-classes/${classId}`)

    classData.value = res.data.data || res.data

    console.log('Live Class:')
    console.log(classData.value)

    console.log('Meeting Room:')
    console.log(classData.value.meeting_room)

    loading.value = false

    initializeJitsi()
  } catch (err) {
    console.error(err)

    error.value = 'Failed to load live class.'

    loading.value = false
  }
})
</script>