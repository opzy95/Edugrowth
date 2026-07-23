<template>
  <div class="tutor-live-classes-container">
    <div class="page-header">
      <h1>Live Classes</h1>
      <button class="btn btn-primary" @click="showCreateModal = true">
        <i class="fas fa-plus"></i> Schedule Live Class
      </button>
    </div>

    <!-- Statistics -->
    <div class="statistics-grid">
      <div class="stat-card">
        <span class="stat-label">Scheduled</span>
        <span class="stat-value">{{ scheduledCount }}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Live Now</span>
        <span class="stat-value live">{{ liveCount }}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Ended</span>
        <span class="stat-value">{{ endedCount }}</span>
      </div>
    </div>

    <!-- Create Live Class Modal -->
    <div v-if="showCreateModal" class="modal-overlay" @click.self="showCreateModal = false">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Schedule Live Class</h2>
          <button class="close-btn" @click="showCreateModal = false">&times;</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="createLiveClass">
            <div class="form-group">
              <label>Class Title</label>
              <input
                v-model="form.title"
                type="text"
                placeholder="e.g. Week 3: Advanced Topics"
                required
              />
            </div>

            <div class="form-group">
              <label>Course</label>
              <select v-model="form.course_id" required>
                <option value="">Select a course</option>
                <option v-for="course in courses" :key="course.id" :value="course.id">
                  {{ course.title }}
                </option>
              </select>
            </div>

            <div class="form-group">
              <label>Date & Time</label>
              <input
                v-model="form.start_time"
                type="datetime-local"
                required
              />
            </div>

            <div class="form-group">
              <label>Description (Optional)</label>
              <textarea v-model="form.description" rows="3"></textarea>
            </div>

            <div class="form-actions">
              <button type="button" class="btn btn-secondary" @click="showCreateModal = false">
                Cancel
              </button>
              <button type="submit" class="btn btn-primary" :disabled="isSubmitting">
                {{ isSubmitting ? 'Creating...' : 'Schedule' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Live Classes List -->
    <div class="live-classes-list">
      <div v-if="liveClasses.length === 0" class="empty-state">
        <p>No live classes scheduled yet. Create one to get started!</p>
      </div>

      <div
        v-for="liveClass in sortedLiveClasses"
        :key="liveClass.id"
        :class="['live-class-card', `status-${liveClass.status}`]"
      >
        <div class="card-header">
          <div class="header-info">
            <h3>{{ liveClass.title }}</h3>
            <span :class="['status-badge', `status-${liveClass.status}`]">
              {{ formatStatus(liveClass.status) }}
            </span>
          </div>
        </div>

        <div class="card-body">
          <div class="class-details">
            <div class="detail-item">
              <i class="fas fa-calendar"></i>
              <span>{{ formatDate(liveClass.start_time) }}</span>
            </div>
            <div class="detail-item">
              <i class="fas fa-clock"></i>
              <span>{{ formatTime(liveClass.start_time) }}</span>
            </div>
            <div v-if="liveClass.description" class="detail-item">
              <i class="fas fa-info-circle"></i>
              <span>{{ liveClass.description }}</span>
            </div>
          </div>
        </div>

        <div class="card-actions">
          <!-- Start Class Button -->
          <button
            v-if="liveClass.status === 'scheduled'"
            class="btn btn-success"
            @click="startLiveClass(liveClass)"
            :disabled="isLoading"
          >
            <i class="fas fa-play"></i> Start Live Class
          </button>

          <!-- Join Class Button (Live) -->
          <button
            v-if="liveClass.status === 'live'"
            class="btn btn-info"
            @click="joinMeeting(liveClass)"
          >
            <i class="fas fa-video"></i> Join Meeting
          </button>

          <!-- End Class Button -->
          <button
            v-if="liveClass.status === 'live'"
            class="btn btn-danger"
            @click="endLiveClass(liveClass)"
            :disabled="isLoading"
          >
            <i class="fas fa-stop"></i> End Class
          </button>

          <!-- View Attendance -->
          <button
            v-if="liveClass.status === 'live' || liveClass.status === 'ended'"
            class="btn btn-secondary"
            @click="viewAttendance(liveClass)"
          >
            <i class="fas fa-users"></i> Attendance
          </button>

          <!-- Delete Button -->
          <button
            v-if="liveClass.status === 'scheduled'"
            class="btn btn-outline-danger"
            @click="deleteLiveClass(liveClass)"
            :disabled="isLoading"
          >
            <i class="fas fa-trash"></i> Delete
          </button>
        </div>
      </div>
    </div>

    <!-- Attendance Modal -->
    <div v-if="showAttendanceModal" class="modal-overlay" @click.self="showAttendanceModal = false">
      <div class="modal-content modal-lg">
        <div class="modal-header">
          <h2>Attendance - {{ selectedLiveClass?.course.title }}</h2>
          <button class="close-btn" @click="showAttendanceModal = false">&times;</button>
        </div>
        <div class="modal-body">
          <div v-if="attendanceList.length === 0" class="empty-state">
            <p>No students have joined yet.</p>
          </div>
          <table v-else class="attendance-table">
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Joined At</th>
                <th>Duration (minutes)</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(record, index) in attendanceList" :key="index">
                <td>{{ record.student.name }}</td>
                <td>{{ formatTime(record.joined_at) }}</td>
                <td>{{ record.left_at ? calculateDuration(record.joined_at, record.left_at) : 'Still in class' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import dayjs from 'dayjs';
import liveClassService from '@/services/liveclassservice';
import { getCourses } from '@/services/courseservice';

export default {
  name: 'TutorLiveClasses',
  data() {
    return {
      liveClasses: [],
      courses: [],
      showCreateModal: false,
      showAttendanceModal: false,
      selectedLiveClass: null,
      attendanceList: [],
      isLoading: false,
      isSubmitting: false,
      form: {
        course_id: '',
        title: '',
        start_time: '',
        description: '',
      },
    };
  },
  computed: {
    scheduledCount() {
      return this.liveClasses.filter(lc => lc.status === 'scheduled').length;
    },
    liveCount() {
      return this.liveClasses.filter(lc => lc.status === 'live').length;
    },
    endedCount() {
      return this.liveClasses.filter(lc => lc.status === 'ended').length;
    },
    sortedLiveClasses() {
      return [...this.liveClasses].sort((a, b) => {
        // Live classes first, then scheduled, then ended
        const statusOrder = { live: 0, scheduled: 1, ended: 2 };
        if (statusOrder[a.status] !== statusOrder[b.status]) {
          return statusOrder[a.status] - statusOrder[b.status];
        }
        // Within same status, sort by date
        return new Date(b.start_time) - new Date(a.start_time);
      });
    },
  },
  methods: {
    async fetchLiveClasses() {
      try {
        this.isLoading = true;
        const response = await liveClassService.getTutorLiveClasses();
        // Service now returns the array directly (unwrapped from { data: [...] })
        this.liveClasses = Array.isArray(response) ? response : [];
        console.log('[TutorLiveClasses] Loaded', this.liveClasses.length, 'live classes');
      } catch (error) {
        console.error('Error fetching live classes:', error);
        this.liveClasses = [];
      } finally {
        this.isLoading = false;
      }
    },
    async fetchCourses() {
      try {
        const result = await getCourses();
        // getCourses returns { success: boolean, data: [], error: string }
        if (result.success) {
          this.courses = result.data || [];
        } else {
          console.error('Error fetching courses:', result.error);
          this.courses = [];
        }
      } catch (error) {
        console.error('Error fetching courses:', error);
        this.courses = [];
      }
    },
    async createLiveClass() {
      try {
        this.isSubmitting = true;
        await liveClassService.createLiveClass(this.form);
        this.$toast.success('Live class scheduled successfully');
        this.showCreateModal = false;
        this.resetForm();
        await this.fetchLiveClasses();
      } catch (error) {
        console.error('Error creating live class:', error);
        this.$toast.error('Failed to schedule live class');
      } finally {
        this.isSubmitting = false;
      }
    },
    async startLiveClass(liveClass) {
      if (!confirm('Start this live class?')) return;

      try {
        this.isLoading = true;
        await liveClassService.startLiveClass(liveClass.id);
        this.$toast.success('Live class started');
        await this.fetchLiveClasses();
        // Optionally join the meeting
        this.joinMeeting(liveClass);
      } catch (error) {
        console.error('Error starting live class:', error);
        this.$toast.error('Failed to start live class');
      } finally {
        this.isLoading = false;
      }
    },
    async endLiveClass(liveClass) {
      if (!confirm('End this live class?')) return;

      try {
        this.isLoading = true;
        await liveClassService.endLiveClass(liveClass.id);
        this.$toast.success('Live class ended');
        await this.fetchLiveClasses();
      } catch (error) {
        console.error('Error ending live class:', error);
        this.$toast.error('Failed to end live class');
      } finally {
        this.isLoading = false;
      }
    },
    async deleteLiveClass(liveClass) {
      if (!confirm('Delete this live class? This action cannot be undone.')) return;

      try {
        this.isLoading = true;
        await liveClassService.deleteLiveClass(liveClass.id);
        this.$toast.success('Live class deleted');
        await this.fetchLiveClasses();
      } catch (error) {
        console.error('Error deleting live class:', error);
        this.$toast.error('Failed to delete live class');
      } finally {
        this.isLoading = false;
      }
    },
    async viewAttendance(liveClass) {
      try {
        this.selectedLiveClass = liveClass;
        this.attendanceList = await liveClassService.getAttendance(liveClass.id);
        this.showAttendanceModal = true;
      } catch (error) {
        console.error('Error fetching attendance:', error);
        this.$toast.error('Failed to load attendance');
      }
    },
    joinMeeting(liveClass) {
      // Open Jitsi meeting in a new window
      // Use room_name from API response (or meeting_room as fallback)
      const roomName = liveClass.room_name || liveClass.meeting_room;
      if (!roomName) {
        console.error('Room name not found in live class data:', liveClass);
        alert('Unable to join meeting: room name not found');
        return;
      }
      const meetingUrl = `https://meet.jit.si/${roomName}`;
      console.log('[TutorLiveClasses] Opening meeting:', meetingUrl);
      window.open(meetingUrl, '_blank', 'width=1200,height=700');
    },
    formatStatus(status) {
      const statusMap = {
        scheduled: 'Scheduled',
        live: 'Live',
        ended: 'Ended',
      };
      return statusMap[status] || status;
    },
    formatDate(dateString) {
      return dayjs(dateString).format('DD MMM YYYY');
    },
    formatTime(dateString) {
      return dayjs(dateString).format('hh:mm A');
    },
    calculateDuration(joinedAt, leftAt) {
      const start = dayjs(joinedAt);
      const end = dayjs(leftAt);
      return end.diff(start, 'minute');
    },
    resetForm() {
      this.form = {
        course_id: '',
        title: '',
        start_time: '',
        description: '',
      };
    },
  },
  async mounted() {
    await this.fetchCourses();
    await this.fetchLiveClasses();
    // Poll for updates every 30 seconds
    this.pollInterval = setInterval(() => {
      this.fetchLiveClasses();
    }, 30000);
  },
  beforeUnmount() {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
    }
  },
};
</script>

<style scoped>
@import './TutorLiveClasses.css';
</style>
