<template>
  <div class="app-layout">
    <!-- Sidebar -->
    <aside class="sidebar">
      <div class="sidebar-brand">
        <h1 class="brand-title">Tutor Portal</h1>
        <p class="brand-subtitle">Academic Mentor</p>
      </div>

      <nav class="sidebar-nav">   
            <router-link to="/tutor" class="nav-item">
          <span class="nav-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
          </span>
          Dashboard
        </router-link>
        <router-link to="/tutor/discussions" class="nav-item active">
        
          <span class="nav-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          </span>
          Discussions
       
    </router-link>
     <router-link to="/tutor/lessons" class="nav-item">
        
          <span class="nav-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          </span>
          Lesson
        </router-link>
       
      
             <router-link to="/tutor/subjects" class="nav-item">
          <span class="nav-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          </span>
          Subject
        </router-link>
        
      </nav>

      <button class="new-thread-btn">
        <span>+</span> New Thread
      </button>

      <div class="sidebar-footer">
         <router-link to="/tutor/profile" class="nav-item footer-link">
        
          <span class="nav-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          </span>
          Profile
        </router-link>
       
            <router-link to="/tutor/profile" class="nav-item footer-link">
          <span class="nav-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M4.93 4.93a10 10 0 0 0 0 14.14"/></svg>
          </span>
          Settings
        </router-link>
        <!-- <a href="#" class="nav-item footer-link">
          <span class="nav-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          </span>
          Help
        </a> -->
        <div class="user-profile">
          <div class="user-avatar">SJ</div>
          <div class="user-info">
            <p class="user-name">Sarah Jenkins</p>
            <p class="user-role">Senior Tutor</p>
          </div>
        </div>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="main-content">
      <!-- Top Bar -->
      <header class="topbar">
        <div class="search-box">
          <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search threads, students, or topics..."
          />
        </div>
        <nav class="top-nav">
          <a href="#" class="top-nav-link active">Portal</a>
          <a href="#" class="top-nav-link">Community</a>
          <a href="#" class="top-nav-link">Guidelines</a>
        </nav>
        <div class="topbar-actions">
          <button class="icon-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
          </button>
          <button class="icon-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="5" height="5"/><rect x="10" y="3" width="5" height="5"/><rect x="17" y="3" width="4" height="5"/><rect x="3" y="10" width="5" height="5"/><rect x="10" y="10" width="5" height="5"/><rect x="17" y="10" width="4" height="5"/><rect x="3" y="17" width="5" height="4"/><rect x="10" y="17" width="5" height="4"/><rect x="17" y="17" width="4" height="4"/></svg>
          </button>
          <div class="avatar-circle">
            <img src="https://i.pravatar.cc/36?img=12" alt="Profile" />
          </div>
        </div>
      </header>

      <!-- Forum Content -->
      <div class="forum-wrapper">
        <div class="forum-main">
          <!-- Page Header -->
          <div class="page-header">
            <div>
              <h2 class="page-title">Discussion Forum</h2>
              <p class="page-subtitle">Manage active queries and engage with your students.</p>
            </div>
            <div class="status-filters">
              <button
                v-for="status in statuses"
                :key="status"
                :class="['status-btn', { active: activeStatus === status }]"
                @click="activeStatus = status"
              >{{ status }}</button>
            </div>
          </div>

          <!-- Subject Filters -->
          <div class="subject-filters">
            <button
              v-for="subject in subjects"
              :key="subject"
              :class="['subject-btn', { active: activeSubject === subject }]"
              @click="activeSubject = subject"
            >{{ subject }}</button>
          </div>

          <!-- Thread List -->
          <div class="thread-list">
            <!-- Empty state -->
            <div v-if="filteredThreads.length === 0" class="threads-empty">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <p>No threads match <strong>"{{ searchQuery }}"</strong></p>
              <button @click="searchQuery = ''">Clear search</button>
            </div>
            <div
              v-for="thread in filteredThreads"
              :key="thread.id"
              :class="['thread-card', thread.borderColor]"
              @click="openThread(thread)"
              style="cursor:pointer"
            >
              <div class="thread-avatar">
                <img :src="thread.avatar" :alt="thread.author" />
                <span v-if="thread.online" class="online-dot"></span>
              </div>
              <div class="thread-body">
                <div class="thread-meta">
                  <span :class="['subject-tag', thread.subjectColor]">{{ thread.subject }}</span>
                  <span class="thread-asked">Asked by <strong>{{ thread.author }}</strong></span>
                </div>
                <h3 class="thread-title">{{ thread.title }}</h3>
                <p class="thread-preview">{{ thread.preview }}</p>
              </div>
              <div class="thread-right">
                <span :class="['thread-badge', thread.badgeClass]">
                  <span v-if="thread.badgeIcon" class="badge-dot">!</span>
                  {{ thread.badge }}
                </span>
                <div class="thread-stats">
                  <span class="stat">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                    {{ thread.comments }}
                  </span>
                  <span class="stat">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    {{ thread.time }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Thread Detail Modal -->
          <DiscussionThread
            v-if="activeThread"
            :thread="activeThread"
            :currentUser="currentUser"
            :isTutor="true"
            @close="activeThread = null"
            @thread-updated="onThreadUpdated"
          />
        </div>

        <!-- Right Sidebar -->
        <aside class="right-panel">
          <!-- Performance Card -->
          <div class="performance-card">
            <p class="perf-label">MY PERFORMANCE</p>
            <h3 class="perf-title">Responsive Mentor Status</h3>
            <div class="perf-stats">
              <div class="perf-stat">
                <p class="perf-value">98%</p>
                <p class="perf-desc">Reply Rate</p>
              </div>
              <div class="perf-stat">
                <p class="perf-value">1.2h</p>
                <p class="perf-desc">Avg. Response</p>
              </div>
            </div>
          </div>

          <!-- Trending Topics -->
          <div class="panel-section">
            <div class="panel-section-header">
              <h4>Trending Topics</h4>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
            </div>
            <div class="trending-list">
              <div v-for="(topic, i) in trendingTopics" :key="i" class="trending-item">
                <span class="trending-num">{{ String(i + 1).padStart(2, '0') }}</span>
                <div>
                  <p class="trending-title">{{ topic.title }}</p>
                  <p class="trending-sub">{{ topic.sub }}</p>
                </div>
              </div>
            </div>
            <a href="#" class="view-analytics">View Analytics</a>
          </div>

          <!-- Top Peers -->
          <div class="panel-section">
            <h4>Top Student Peers</h4>
            <div class="peers-list">
              <div v-for="(peer, i) in topPeers" :key="i" class="peer-item">
                <img :src="peer.avatar" :alt="peer.name" class="peer-avatar" />
                <div class="peer-info">
                  <p class="peer-name">{{ peer.name }}</p>
                  <div class="peer-bar-wrap">
                    <div class="peer-bar" :style="{ width: peer.barWidth }"></div>
                  </div>
                </div>
                <span class="peer-pts">{{ peer.pts }} pts</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>

    <!-- FAB -->
    <button class="fab">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
    </button>
  </div>
</template>

<script>
import DiscussionThread from '../DiscussionThread.vue'

export default {
  name: 'TutorPortal',
  components: { DiscussionThread },
  data() {
    return {
      activeStatus: 'All',
      activeSubject: 'All',
      searchQuery: '',
      statuses: ['All', 'Unread', 'Pending', 'Resolved'],
      subjects: ['All', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Literature'],
      activeThread: null,
      currentUser: { name: 'Dr. Sarah Miller', initials: 'SM', role: 'tutor' },
      threads: [
        {
          id: 1,
          subject: 'MATHEMATICS',
          subjectColor: 'tag-math',
          author: 'Liam Carter',
          avatar: 'https://i.pravatar.cc/40?img=3',
          online: true,
          title: 'Struggling with Advanced Calculus: Chain Rule applications?',
          preview: '"I\'m having trouble understanding how the inner function relates to',
          badge: 'Needs Attention',
          badgeClass: 'badge-alert',
          badgeIcon: true,
          comments: 8,
          time: '14m ago',
          borderColor: 'border-red',
        },
        {
          id: 2,
          subject: 'PHYSICS',
          subjectColor: 'tag-physics',
          author: 'Maya Zhang',
          avatar: 'https://i.pravatar.cc/40?img=5',
          online: false,
          title: 'Question regarding Kinetic Energy in frictionless systems',
          preview: '"Could someone clarify the conservation principle if the initial...',
          badge: 'New Activity',
          badgeClass: 'badge-new',
          badgeIcon: false,
          comments: 3,
          time: '2h ago',
          borderColor: 'border-blue',
        },
        {
          id: 3,
          subject: 'CHEMISTRY',
          subjectColor: 'tag-chem',
          author: 'Noah Williams',
          avatar: 'https://i.pravatar.cc/40?img=8',
          online: false,
          title: 'Lab Report: Observation of precipitate in Experiment 4',
          preview: '"The color of the precipitate doesn\'t match the expected outcome',
          badge: '✓ Resolved',
          badgeClass: 'badge-resolved',
          badgeIcon: false,
          comments: 15,
          time: '1d ago',
          borderColor: 'border-none',
        },
      ],
      trendingTopics: [
        { title: 'Organic Chemistry Synthesis', sub: '12 new posts today' },
        { title: 'Exam Prep: Vector Space', sub: '8 active threads' },
        { title: 'Shakespearean Analysis', sub: '5 unresolved queries' },
      ],
      topPeers: [
        { name: 'Elena Rodriguez', pts: '42', barWidth: '85%', avatar: 'https://i.pravatar.cc/36?img=47' },
        { name: 'Marcus Thorne', pts: '38', barWidth: '72%', avatar: 'https://i.pravatar.cc/36?img=11' },
      ],
    };
  },
  computed: {
    filteredThreads() {
      const q = this.searchQuery.trim().toLowerCase()
      return this.threads.filter(t => {
        // status filter
        if (this.activeStatus !== 'All') {
          const statusMap = {
            Unread:   ['New Activity', 'Needs Attention'],
            Pending:  ['Needs Attention'],
            Resolved: ['✓ Resolved'],
          }
          if (!statusMap[this.activeStatus]?.includes(t.badge)) return false
        }
        // subject filter
        if (this.activeSubject !== 'All' &&
            !t.subject.toLowerCase().includes(this.activeSubject.toLowerCase())) return false
        // text search — title, preview, author
        if (q) {
          return (
            t.title.toLowerCase().includes(q) ||
            t.preview.toLowerCase().includes(q) ||
            t.author.toLowerCase().includes(q) ||
            t.subject.toLowerCase().includes(q)
          )
        }
        return true
      })
    },
  },

  methods: {
    openThread(thread) { this.activeThread = thread },
    onThreadUpdated(updated) {
      const i = this.threads.findIndex(t => t.id === updated.id)
      if (i !== -1) this.threads.splice(i, 1, { ...this.threads[i], ...updated })
    },
  },
};
</script>

<style src="./TutorDiscussion.css" scoped></style>