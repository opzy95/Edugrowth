<template>
  <div class="dashboard">
    <!-- Sidebar -->
    <aside class="sidebar" :class="{ open: sidebarOpen }">
      <div class="logo">
        <h2>EduGrowth</h2>
        <span>Tutor Portal</span>
      </div>

      <nav>
        <ul>
          <li><router-link to="/tutor" class="nav-link active">Dashboard</router-link></li>
          <li><router-link to="/tutor/subjects" class="nav-link">My Subjects</router-link></li>
          <li><router-link to="/tutor/lessons" class="nav-link">Lessons</router-link></li>
          <li><router-link to="/tutor/discussions" class="nav-link">Discussions</router-link></li>
          
        </ul>
      </nav>

      <div class="sidebar-footer">
        <li><router-link to="/tutor/profile" class="nav-link">Profile</router-link></li>
        <li><router-link to="/tutor/quizzes" class="nav-link">Settings</router-link></li>
        <p>Log Out</p>
      </div>
    </aside>

    <!-- Sidebar Overlay -->
    <div class="sidebar-overlay" v-if="sidebarOpen" @click="toggleSidebar"></div>

    <!-- Main Content -->
    <main class="main-contents">
      <!-- Header -->
      <header class="topbar">
        <div class="topbar-left">
          <button class="hamburger" @click="toggleSidebar" aria-label="Toggle sidebar">
            <span></span>
            <span></span>
            <span></span>
          </button>
          <input
            type="text"
            placeholder="Search students, lessons, or resources..."
          />
        </div>

        <div class="profile">
          <span>🔔</span>
          <span>⚙️</span>
          <img
            src="https://i.pravatar.cc/40"
            alt="profile"
          />
        </div>
      </header>

      <!-- Dashboard Title -->
      <section class="hero">
        <div>
          <h1>Tutor Dashboard</h1>
          <p>Welcome back, Dr. Aris. Here's what's happening today.</p>
        </div>

        <div class="actions">
          <!-- <button class="outline-btn">Create Quiz</button> -->
          <button @click="showTutorCreateLesson = true" class="primary-btn">Create Lesson</button>
          <TutorCreateLesson
  v-if="showTutorCreateLesson"
  @close="showTutorCreateLesson = false"/>
        </div>
      </section>

      <!-- Stats -->
      <section class="stats">
        <div class="card">
          <h3>Total Students</h3>
          <p>124</p>
        </div>

        <div class="card">
          <h3>Total Lessons</h3>
          <p>42</p>
        </div>

        <div class="card">
          <h3>Awaiting Response</h3>
          <p>8</p>
        </div>
      </section>

      <!-- Content Area -->
      <section class="content-grid">
        <!-- Lessons -->
        <div class="lessons">
          <div class="section-header">
            <h2>Upcoming Lessons</h2>
            <router-link to="/tutor/lessons" class="view-link">View All</router-link>
          </div>

          <div
            v-for="lesson in upcomingLessons"
            :key="lesson.id"
            class="lesson-card"
          >
            <div class="lesson-card-left">
              <div class="lesson-card-dot" :class="lesson.status"></div>
              <div>
                <h3>{{ lesson.title }}</h3>
                <p>{{ lesson.time }} • {{ lesson.students }} Students</p>
                <span class="lesson-subject-tag">{{ lesson.subject }}</span>
              </div>
            </div>
            <router-link to="/tutor/lessons" class="lesson-go-btn">
              Go to Lesson →
            </router-link>
          </div>
        </div>

        <!-- Activity -->
        <div class="activity">
          <h2>Recent Activity</h2>

          <div class="activity-item">
            <p>New student enrolled in Physics</p>
            <span>2 hours ago</span>
          </div>

          <div class="activity-item">
            <p>Lesson "Algebra II" updated</p>
            <span>5 hours ago</span>
          </div>

          <div class="activity-item">
            <p>New discussion post in Chemistry</p>
            <span>Yesterday</span>
          </div>

          <div class="activity-item">
            <p>Midterm Quiz graded for 15 students</p>
            <span>2 days ago</span>
          </div>
        </div>
      </section>

      <!-- Bottom Banner -->
      <section class="banner">
        <div>
          <h2>Master Your Schedule</h2>
          <p>
            Our scheduling assistant helps you optimize lesson plans for
            maximum student engagement.
          </p>
        </div>

        <button class="primary-btn">
          Explore Insights
        </button>
      </section>
    </main>
  </div>
</template>

<script setup>
import "./Tutor.css"
import { ref } from 'vue'
import { useRouter } from 'vue-router'

import TutorCreateLesson from "./tutor/TutorCreateLesson.vue"

const router = useRouter()
const sidebarOpen = ref(true)
const showTutorCreateLesson = ref(false)

const toggleSidebar = () => {
  sidebarOpen.value = !sidebarOpen.value
}

const upcomingLessons = [
  {
    id: 1,
    title: 'Advanced Algebra II: Polynomials',
    subject: 'MATHEMATICS',
    time: 'Today  14:00 – 15:30',
    students: 18,
    status: 'live',
  },
  {
    id: 2,
    title: 'Organic Chemistry: Carbon Structures',
    subject: 'CHEMISTRY',
    time: 'Today  09:00 – 10:30',
    students: 12,
    status: 'upcoming',
  },
  {
    id: 3,
    title: "Physics: Newton's Laws",
    subject: 'PHYSICS',
    time: 'Tomorrow  11:00 – 12:30',
    students: 25,
    status: 'upcoming',
  },
]
</script>
