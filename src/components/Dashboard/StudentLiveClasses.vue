<template>
  <div class="live-classes-page">
    <!-- Sidebar -->
    <StudentSidebar />

    <!-- Main Content Wrapper -->
    <div class="live-classes-wrapper">
      <!-- Topbar -->
      <StudentTopbar />

      <div class="live-classes-main">
        <!-- Page Header -->
        <div class="page-header">
          <h1>Live Classes</h1>
        </div>

        <!-- Filter Tabs -->
        <div class="filter-tabs">
          <button
            v-for="tab in tabs"
            :key="tab.value"
            :class="['tab-btn', { active: activeTab === tab.value }]"
            @click="activeTab = tab.value; fetchLiveClasses()"
          >
            {{ tab.label }}
          </button>
        </div>

        <!-- Live Classes List -->
        <div class="live-classes-list">
      <div v-if="filteredLiveClasses.length === 0" class="empty-state">
        <i class="fas fa-video"></i>
        <p>
          {{
            activeTab === 'all'
              ? 'No live classes available'
              : `No ${activeTab} live classes`
          }}
        </p>
      </div>

      <div
        v-for="liveClass in filteredLiveClasses"
        :key="liveClass.id"
        :class="['live-class-card', `status-${liveClass.status}`]"
      >
        <div class="card-header">
          <div class="header-info">
            <div class="course-info">
              <h3>{{ liveClass.title }}</h3>
              <p class="tutor-name">
                <i class="fas fa-chalkboard-user"></i> Tutor
              </p>
            </div>
            <span :class="['status-badge', `status-${liveClass.status}`]">
              {{ formatStatus(liveClass.status) }}
            </span>
          </div>
        </div>

        <div class="card-body">
          <div class="class-details">
            <div class="detail-item">
              <i class="fas fa-calendar-alt"></i>
              <span>{{ formatDate(liveClass.start_time) }}</span>
            </div>
            <div class="detail-item">
              <i class="fas fa-clock"></i>
              <span>{{ formatTime(liveClass.start_time) }}</span>
            </div>

            <!-- Countdown for Scheduled -->
            <div v-if="liveClass.status === 'scheduled'" class="countdown">
              <i class="fas fa-hourglass-end"></i>
              <span>Starts in {{ getCountdown(liveClass.start_time) }}</span>
            </div>

            <!-- Description -->
            <div v-if="liveClass.description" class="detail-item description">
              <i class="fas fa-note-sticky"></i>
              <span>{{ liveClass.description }}</span>
            </div>
          </div>
        </div>

        <div class="card-actions">
          <!-- Join Button (Live) -->
          <button
            v-if="liveClass.status === 'live'"
            class="btn btn-success btn-lg"
            @click="joinLiveClass(liveClass)"
            :disabled="isLoading"
          >
            <i class="fas fa-arrow-right"></i> Join Now
          </button>

          <!-- Disabled Join Button (Scheduled) -->
          <button
            v-else-if="liveClass.status === 'scheduled'"
            class="btn btn-secondary btn-lg"
            disabled
          >
            <i class="fas fa-clock"></i> Join in {{ getCountdown(liveClass.start_time) }}
          </button>

          <!-- Class Ended Button -->
          <button v-else class="btn btn-secondary btn-lg" disabled>
            <i class="fas fa-check"></i> Class Ended
          </button>

          <!-- View Details Link -->
          <button
  class="btn btn-outline"
  @click="joinLiveClass(liveClass)"
>
  <i class="fas fa-video"></i> Open Class
</button>
        </div>
      </div>

    <!-- Join Confirmation Modal -->
    <div v-if="showJoinModal" class="modal-overlay" @click.self="showJoinModal = false">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Join Live Class</h2>
          <button class="close-btn" @click="showJoinModal = false">&times;</button>
        </div>
        <div class="modal-body">
          <div class="join-confirmation">
            <i class="fas fa-video" style="font-size: 3rem; color: #10b981"></i>
            <h3>{{ selectedLiveClass?.title }}</h3>
            <p>You are about to join a live class</p>
            <p class="note">
              <i class="fas fa-info-circle"></i> Your attendance will be recorded
            </p>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-secondary" @click="showJoinModal = false">Cancel</button>
          <button
            class="btn btn-success"
            @click="confirmJoin"
            :disabled="isJoining"
          >
            {{ isJoining ? 'Joining...' : 'Open Meeting' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</div>
</div>
</div>
</template>

<script>
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import liveClassService from '@/services/liveclassservice';
import StudentSidebar from './student/StudentSidebar.vue';
import StudentTopbar from './student/StudentTopbar.vue';

dayjs.extend(relativeTime);

export default {
  name: 'StudentLiveClasses',
  components: {
    StudentSidebar,
    StudentTopbar,
  },
  data() {
    return {
      liveClasses: [],
      activeTab: 'all',
      isLoading: false,
      isJoining: false,
      showJoinModal: false,
      selectedLiveClass: null,
      tabs: [
        { label: 'All', value: 'all' },
        { label: 'Live', value: 'live' },
        { label: 'Upcoming', value: 'scheduled' },
      ],
      countdownIntervals: {},
      countdowns: {},
    };
  },
  computed: {
    filteredLiveClasses() {
      if (this.activeTab === 'all') {
        return this.liveClasses;
      }
      return this.liveClasses.filter(lc => lc.status === this.activeTab);
    },
  },
  methods: {
   async fetchLiveClasses() {
  try {
    this.isLoading = true;

    const response = await liveClassService.getStudentLiveClasses();

    console.log("API Response:", response);

    if (Array.isArray(response.data)) {
      this.liveClasses = response.data;
    } else if (Array.isArray(response)) {
      this.liveClasses = response;
    } else {
      this.liveClasses = [];
    }

    console.log("Loaded Classes:", this.liveClasses);

    this.startCountdowns();
  } catch (error) {
    console.error(error);
    this.liveClasses = [];
  } finally {
    this.isLoading = false;
  }
},
    joinLiveClass(liveClass) {
      this.selectedLiveClass = liveClass;
      this.showJoinModal = true;
    },
    async confirmJoin() {
      if (!this.selectedLiveClass) return;

      try {
        this.isJoining = true;
        const response = await liveClassService.joinLiveClass(
          this.selectedLiveClass.id
        );

        if (response.meetingUrl || this.selectedLiveClass.room_name) {
          // Open Jitsi meeting in new window
          const roomName = this.selectedLiveClass.room_name || this.selectedLiveClass.meeting_room;
          const meetingUrl = response.meetingUrl || `https://meet.jit.si/${roomName}`;
          window.open(meetingUrl, 'jitsi_meeting', 'width=1200,height=700');
          this.$toast?.success?.('Joined successfully');
          this.showJoinModal = false;
          this.selectedLiveClass = null;
        }
      } catch (error) {
        console.error('Error joining live class:', error);
        if (error.response?.status === 400) {
          this.$toast?.error?.('Class is not live yet');
        } else if (error.response?.status === 403) {
          this.$toast?.error?.('You are not enrolled in this course');
        } else {
          this.$toast?.error?.('Failed to join live class');
        }
      } finally {
        this.isJoining = false;
      }
    },
    startCountdowns() {
  // Clear existing countdown timers
  Object.values(this.countdownIntervals).forEach(interval => {
    clearInterval(interval);
  });

  this.countdownIntervals = {};

  // Start countdown for scheduled classes only
  this.liveClasses.forEach(liveClass => {
    if (liveClass.status === 'scheduled') {

      // Initial update
      this.updateCountdown(liveClass.id);

      // Update every second
      this.countdownIntervals[liveClass.id] = setInterval(() => {
        this.updateCountdown(liveClass.id);
      }, 1000);
    }
  });
},

updateCountdown(liveClassId) {
  const liveClass = this.liveClasses.find(
    lc => lc.id === liveClassId
  );

  if (!liveClass) return;

  if (liveClass.status === 'scheduled') {
    this.countdowns[liveClassId] = this.getCountdown(
      liveClass.start_time
    );
  } else {
    delete this.countdowns[liveClassId];
  }
},
    getCountdown(scheduledAt) {
      const now = dayjs();
      const scheduled = dayjs(scheduledAt);
      const diff = scheduled.diff(now);

      if (diff <= 0) {
        return 'Starting now';
      }

      const duration = dayjs.duration(diff);
      const hours = Math.floor(duration.asHours());
      const minutes = duration.minutes();
      const seconds = duration.seconds();

      if (hours > 0) {
        return `${hours}h ${minutes}m`;
      } else if (minutes > 0) {
        return `${minutes}m ${seconds}s`;
      } else {
        return `${seconds}s`;
      }
    },
    formatStatus(status) {
      const statusMap = {
        scheduled: 'Upcoming',
        live: 'Live Now',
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
  },
  async mounted() {
    await this.fetchLiveClasses();
    // Refresh live classes every 30 seconds
    this.refreshInterval = setInterval(() => {
      this.fetchLiveClasses();
    }, 30000);
  },
  beforeUnmount() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
    Object.values(this.countdownIntervals).forEach(interval => clearInterval(interval));
  },
};
</script>

<style scoped>
@import './StudentLiveClasses.css';
</style>
