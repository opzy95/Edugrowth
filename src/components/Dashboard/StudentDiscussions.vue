<template>
  <div class="discussion-dashboard">
    <aside class="discussion-sidebar" :class="{ 'discussion-sidebar-open': sidebarOpen }">
      <div class="discussion-brand">
        <span aria-hidden="true">G</span>
        <div>
          <h1>EduGrowth</h1>
          <p>Guided Growth</p>
        </div>
      </div>

      <nav class="discussion-nav" aria-label="Student navigation">
        <router-link class="discussion-nav-item" to="/student">
          <span class="discussion-nav-icon">#</span>
          Dashboard
        </router-link>
        <router-link class="discussion-nav-item" to="/student/subjects">
          <span class="discussion-nav-icon">B</span>
          Subject
        </router-link>
        <router-link class="discussion-nav-item discussion-nav-active" to="/student/discussions">
          <span class="discussion-nav-icon">[]</span>
          Discussions
        </router-link>
         <!-- <router-link class="discussion-nav-item" to="/student/quizzes">
          <span class="discussion-nav-icon"></span>
          Quiz
        </router-link> -->
         <router-link class="discussion-nav-item" to="/student/profile">
          <span class="discussion-nav-icon">B</span>
          Profile
        </router-link>
      </nav>

     

      <div class="discussion-sidebar-footer">
        <router-link to="/login" class="discussion-nav-item discussion-logout">
          <span class="discussion-nav-icon">-&gt;</span>
          Logout
        </router-link>
      </div>
    </aside>

    <div
      v-if="sidebarOpen"
      class="discussion-sidebar-backdrop"
      @click="sidebarOpen = false"
    ></div>

    <main class="discussion-main">
      <header class="discussion-topbar">
        <button
          class="discussion-menu-btn"
          type="button"
          aria-label="Open student navigation"
          @click="sidebarOpen = true"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <label class="discussion-search" for="discussion-search">
          <span aria-hidden="true">Q</span>
          <input
            id="discussion-search"
            v-model="searchQuery"
            type="search"
            placeholder="Search lessons or topics..."
          />
        </label>

        <div class="discussion-profile">
          <button type="button" aria-label="Notifications">!</button>
          <button type="button" aria-label="Help">?</button>
          <span aria-hidden="true"></span>
          <img src="https://i.pravatar.cc/80?img=12" alt="Alex Jensen profile" />
          <strong>Alex Jensen</strong>
        </div>
      </header>

      <section class="discussion-content">
        <div class="discussion-hero">
          <div>
            <h2>Community Discussions</h2>
            <p>Connect and learn with fellow students.</p>
          </div>
        
        </div>

        <div class="discussion-toolbar">
          <div class="discussion-tabs" aria-label="Discussion filters">
            <button
              :class="['discussion-tab', activeTab === 'all' ? 'discussion-tab-active' : '']"
              type="button"
              @click="activeTab = 'all'"
            >All Posts</button>
            <button
              :class="['discussion-tab', activeTab === 'mine' ? 'discussion-tab-active' : '']"
              type="button"
              @click="activeTab = 'mine'"
            >My Posts</button>
          </div>

          <label class="discussion-filter" for="discussion-filter">
            <span aria-hidden="true">Q</span>
            <input
              id="discussion-filter"
              v-model="searchQuery"
              type="search"
              placeholder="Filter posts..."
            />
          </label>
        </div>

        <section class="discussion-list" aria-label="Community posts">
          <!-- Empty state -->
          <div v-if="filteredPosts.length === 0" class="discussion-empty">
            <p>No posts match <strong>"{{ searchQuery }}"</strong></p>
            <button @click="searchQuery = ''">Clear</button>
          </div>

          <article
            v-for="post in filteredPosts"
            :key="post.title"
            class="discussion-post"
            @click="openPost(post)"
            style="cursor:pointer"
          >
            <div class="discussion-post-head">
              <span class="discussion-tag" :class="post.tone">{{ post.subject }}</span>
              <time>{{ post.time }}</time>
            </div>

            <h3>{{ post.title }}</h3>

            <div class="discussion-post-foot">
              <div class="discussion-author">
                <img :src="post.avatar" :alt="`${post.author} avatar`" />
                <strong>{{ post.author }}</strong>
              </div>
              <strong class="discussion-replies">{{ post.replies }} replies</strong>
            </div>
          </article>
        </section>

        <a class="discussion-older-link" href="#">View older discussions</a>
      </section>

      <!-- Thread Detail Modal -->
      <DiscussionThread
        v-if="activeThread"
        :thread="activeThread"
        :currentUser="currentUser"
        :isTutor="false"
        @close="activeThread = null"
      />
    </main>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import './StudentDiscussions.css'
import DiscussionThread from './DiscussionThread.vue'

const sidebarOpen  = ref(false)
const activeThread = ref(null)
const searchQuery  = ref('')
const activeTab    = ref('all')  // 'all' | 'mine'
const currentUser  = { name: 'Alex Jensen', initials: 'AJ', role: 'student' }

function openPost(post) {
  activeThread.value = {
    id:          post.title,
    subject:     post.subject.toUpperCase(),
    subjectColor:'tag-default',
    author:      post.author,
    avatar:      post.avatar,
    title:       post.title,
    preview:     '',
    badge:       post.replies > 0 ? 'New Activity' : 'Open',
    badgeClass:  'badge-new',
    time:        post.time,
    comments:    post.replies,
    online:      false,
    borderColor: 'border-blue',
  }
}

const allPosts = [
  {
    subject: 'Mathematics',
    title: 'Help with Quadratic Equations and the Discriminant',
    author: 'Sarah Mitchell',
    replies: 12,
    time: '2h ago',
    tone: 'math',
    avatar: 'https://i.pravatar.cc/80?img=47',
    mine: false,
  },
  {
    subject: 'English Literature',
    title: 'Analyzing Symbolism in The Great Gatsby',
    author: 'James Wilson',
    replies: 8,
    time: '5h ago',
    tone: 'english',
    avatar: 'https://i.pravatar.cc/80?img=32',
    mine: false,
  },
  {
    subject: 'Biology',
    title: 'Mitosis vs Meiosis: Quick Summary Table',
    author: 'Emily Chen',
    replies: 24,
    time: 'Yesterday',
    tone: 'biology',
    avatar: 'https://i.pravatar.cc/80?img=5',
    mine: false,
  },
  {
    subject: 'Mathematics',
    title: 'Can someone explain integration by parts?',
    author: 'Alex Jensen',
    replies: 5,
    time: '3h ago',
    tone: 'math',
    avatar: 'https://i.pravatar.cc/80?img=12',
    mine: true,
  },
]

const filteredPosts = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return allPosts.filter(p => {
    if (activeTab.value === 'mine' && !p.mine) return false
    if (!q) return true
    return (
      p.title.toLowerCase().includes(q) ||
      p.subject.toLowerCase().includes(q) ||
      p.author.toLowerCase().includes(q)
    )
  })
})
</script>
