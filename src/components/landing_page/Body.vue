<script setup>
import './Body.css'
import { useRouter } from 'vue-router'
import heroImage from '../../assets/Container (1).png'
import tutorImage from '../../assets/Container.png'

const router = useRouter()

const steps = [
  {
    icon: 'cap',
    title: 'Learn',
    description: 'Personalized 1-on-1 video lessons tailored specifically to your curriculum and learning pace.',
    color: 'blue',
  },
  {
    icon: 'ask',
    title: 'Ask Questions',
    description: 'Stuck on homework? Our tutors provide 24/7 support to ensure you never feel lost during self-study hours.',
    color: 'mint',
  },
  {
    icon: 'quiz',
    title: 'Take Quiz',
    description: 'Validate your progress with adaptive quizzes that identify your strengths and areas for improvement.',
    color: 'gold',
  },
]

const subjects = [
  {
    icon: 'S',
    title: 'Mathematics',
    description: 'From arithmetic to calculus, master numbers and logic with ease.',
    color: 'blue',
  },
  {
    icon: 'F',
    title: 'Science',
    description: 'Explore Biology, Physics, and Chemistry through interactive discovery.',
    color: 'green',
  },
  {
    icon: 'B',
    title: 'English',
    description: 'Enhance literature analysis, grammar, and creative writing skills.',
    color: 'gold',
  },
  {
    icon: 'G',
    title: 'Social Studies',
    description: 'Understand history, geography, and civic responsibility globally.',
    color: 'slate',
  },
]

const benefits = [
  'Flexible scheduling around your life',
  'Access to advanced pedagogical tools',
  'Growth opportunities within our global community',
]

const testimonials = [
  {
    quote:
      'EduGrowth transformed my daughter\'s approach to Math. She went from dreading homework to explaining complex theorems to me at dinner!',
    name: 'Sarah J.',
    role: 'Parent of year 9 Student',
    initials: 'SJ',
  },
  {
    quote:
      'The 24/7 tutor support is a game-changer. Whenever I get stuck on a Physics problem late at night, I get instant help.',
    name: 'Marcus T.',
    role: 'Secondary Student',
    initials: 'MT',
  },
  {
    quote:
      'Finding a tutor who actually understands my son\'s learning style was so easy. The platform is incredibly intuitive.',
    name: 'David W.',
    role: 'Parent of Grade 5 Student',
    initials: 'DW',
  },
]
</script>

<template>

  
  <main class="landing-body">
    <section class="hero-section">
      <div class="hero-section__content">
        <p class="hero-section__eyebrow">
          <span aria-hidden="true">o</span>
          Trusted by 10,000+ parents
        </p>
        <h1>Unlock Your Academic <span>Full Potential</span> Today.</h1>
        <p class="hero-section__copy">
          Connect with expert, verified tutors for personalized online lessons.
          From primary basics to secondary school mastery, we guide your growth step-by-step.
        </p>
        <div class="hero-section__actions">
          <router-link class="button button--primary" to="/register">Get Started</router-link>
          <a class="button button--outline" href="#">Browse Tutors</a>
        </div>
      </div>

     

      <div class="hero-section__media">
        <img :src="heroImage" alt="Student studying online with a tutor" />
      </div>
    </section>

    <section class="process-section" aria-labelledby="process-title">
      <div class="section-heading">
        <h2 id="process-title">How EduGrowth Works</h2>
        <p>Three simple steps to bridge the gap between curiosity and academic excellence.</p>
      </div>

      <div class="step-grid">
        <article
          v-for="step in steps"
          :key="step.title"
          class="step-card"
        >
          <span class="step-card__icon" :class="`step-card__icon--${step.color}`">
            {{ step.icon }}
          </span>
          <h3>{{ step.title }}</h3>
          <p>{{ step.description }}</p>
        </article>
      </div>
    </section>

    <section class="subjects-section" aria-labelledby="subjects-title">
      <div class="subjects-section__heading">
        <div>
          <h2 id="subjects-title">Explore Core Subjects</h2>
          <p>Expert tutoring available for all Basic and Secondary levels.</p>
        </div>
        <a href="#">View All Subjects <span aria-hidden="true">-></span></a>
      </div>

      <div class="subject-grid">
        <article
          v-for="subject in subjects"
          :key="subject.title"
          class="subject-card"
        >
          <span class="subject-card__icon" :class="`subject-card__icon--${subject.color}`">
            {{ subject.icon }}
          </span>
          <h3>{{ subject.title }}</h3>
          <p>{{ subject.description }}</p>
          <a href="#">Explore</a>
        </article>
      </div>
    </section>

    <section class="tutor-section" aria-labelledby="tutor-title">
      <div class="tutor-section__content">
        <h2 id="tutor-title">Passionate about teaching? Join our mission.</h2>
        <p>
          Earn competitive pay while making a real difference in students' lives.
          We provide the tools, you provide the expertise. Enjoy total flexibility.
        </p>

        <ul>
          <li v-for="benefit in benefits" :key="benefit">{{ benefit }}</li>
        </ul>

        <router-link class="button button--primary" to="/register">Apply Now</router-link>
      </div>

      <div class="tutor-section__media">
        <img :src="tutorImage" alt="Smiling tutor using a laptop" />
      </div>
    </section>

    <section class="community-section" aria-labelledby="community-title">
      <div class="section-heading">
        <h2 id="community-title">Hear from our Community</h2>
      </div>

      <div class="testimonial-grid">
        <article
          v-for="testimonial in testimonials"
          :key="testimonial.name"
          class="testimonial-card"
        >
          <span class="testimonial-card__mark" aria-hidden="true">99</span>
          <p>"{{ testimonial.quote }}"</p>
          <div class="testimonial-card__person">
            <span class="testimonial-card__avatar" aria-hidden="true">{{ testimonial.initials }}</span>
            <div>
              <strong>{{ testimonial.name }}</strong>
              <span>{{ testimonial.role }}</span>
            </div>
          </div>
        </article>
      </div>
    </section>

    <section class="cta-section" aria-labelledby="cta-title">
      <h2 id="cta-title">Ready to start your growth journey?</h2>
      <p>
        Join thousands of students achieving their best grades yet. Sign up now and get your first session with 50% off.
      </p>
      <router-link class="button button--primary" to="/register">Sign Up Today</router-link>
    </section>
  </main>
</template>
