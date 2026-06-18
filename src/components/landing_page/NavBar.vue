<script setup>
import './NavBar.css'
import { useRouter } from 'vue-router'

const router = useRouter()
const navItems = ['Students', 'Tutors', 'Subjects']
</script>

<template>
  <header class="top-nav">
    <router-link class="top-nav__brand" to="/" aria-label="EduGrowth home">EduGrowth</router-link>

    <nav class="top-nav__links" aria-label="Primary navigation">
      <a
        v-for="item in navItems"
        :key="item"
        class="top-nav__link"
        :class="{ 'top-nav__link--active': item === 'Students' }"
        href="#"
      >
        {{ item }}
      </a>
    </nav>

    <div class="top-nav__actions">
      <router-link class="top-nav__login" to="/login">Login</router-link>
      <router-link class="top-nav__signup" to="/register">Sign Up</router-link>
    </div>
  </header>
</template>
