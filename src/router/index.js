import { createRouter, createWebHistory } from 'vue-router'
import api from '../axios'
import LandingPage from '../pages/LandingPage.vue'
import Login from '../pages/Login.vue'
import Register from '../pages/Register.vue'
import ForgotPassword from '../pages/ForgotPassword.vue'
import Students from '../components/Dashboard/Students.vue'
import AdminLayout from '../layouts/AdminLayout.vue'
import AdminOverviewContent from '../components/Admin/content/AdminOverviewContent.vue'
import AdminStudentsContent from '../components/Admin/content/AdminStudentsContent.vue'
import AdminCoursesContent from '../components/Admin/content/AdminCoursesContent.vue'
import AdminTutorsContent from '../components/Admin/content/AdminTutorsContent.vue'
// import AdminDocumentsContent from '../components/Admin/content/AdminDocumentsContent.vue'
import AdminTutorDetails from '../components/Admin/AdminTutorDetails.vue'
import AdminStudentDetails from '../components/Admin/AdminStudentDetails.vue'
import StudentSubjects from '../components/Dashboard/StudentSubjects.vue'
import StudentDiscussions from '../components/Dashboard/StudentDiscussions.vue'
import Quiz from '../components/Student-quiz/Quiz.vue'
import Profile from '../components/student-profile/Profile.vue'

// Tutor Components
import TutorLayout from '../layouts/TutorLayout.vue'
import Tutor from '../components/Dashboard/Tutor.vue'
import TutorLesson from '../components/Dashboard/tutor/TutorLesson.vue'
import TutorCreateLesson from '../components/Dashboard/tutor/TutorCreateLesson.vue'
import TutorSubject from '../components/Dashboard/tutor/TutorSubject.vue'
import TutorDiscossion from '../components/Dashboard/tutor/TutorDiscossion.vue'
import TutorQuiz from '../components/Dashboard/tutor/TutorQuiz.vue'
import TutorSettings from '../components/Dashboard/tutor/TutorSettings.vue'
import LiveClassRoom from '../pages/LiveClassRoom.vue'
import TutorLiveClasses from '../components/Dashboard/tutor/TutorLiveClasses.vue'
import StudentLiveClasses from '../components/Dashboard/StudentLiveClasses.vue'

const getStoredUser = () => {
  try {
    const raw = localStorage.getItem('user')
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

const normalizeRole = (value) => String(value || '').trim().toLowerCase()

const getUserFromPayload = (payload) => {
  const candidates = [
    payload?.user,
    payload?.data?.user,
    payload?.data,
    payload?.user_data,
    payload?.userData,
  ]

  for (const candidate of candidates) {
    if (candidate && typeof candidate === 'object' && !Array.isArray(candidate)) {
      const hasAuthFields = ['id', 'name', 'email', 'role', 'user_type', 'first_name', 'last_name', 'status'].some((key) => key in candidate)
      if (hasAuthFields) {
        return candidate
      }
    }
  }

  return null
}

const isTutor = (user) => {
  return (
    normalizeRole(user?.role || user?.user_type || user?.role_name) === 'tutor'
  )
}

const isTruthy = (value) => value === true || value === 1 || value === '1'

const isTutorApproved = (user = getStoredUser()) => {
  const flags = [user?.is_approved, user?.approved, user?.verified, user?.is_verified]
  return flags.some(isTruthy)
}

const isAdminUser = (user) => {
  const role = normalizeRole(
    user?.role || user?.user_type || user?.role_name
  )

  return ['admin', 'administrator', 'superadmin', 'super_admin', 'staff'].includes(role)
}


const routes = [
  { path: '/', name: 'Landing', component: LandingPage },
  { path: '/login', name: 'Login', component: Login },
  { path: '/register', name: 'Register', component: Register },
  { path: '/forgot-password', name: 'ForgotPassword', component: ForgotPassword },
  {
    path: '/admin',
    component: AdminLayout,
    beforeEnter: (to, from) => {
      if (isAdminUser(getStoredUser())) {
        return true
      }
      return '/login'
    },
    children: [
      {
        path: '',
        name: 'AdminDashboard',
        component: AdminOverviewContent,
      },
      // {
      //   path: 'documents',
      //   name: 'AdminDocuments',
      //   component: AdminDocumentsContent,
      // },
      {
        path: 'students',
        name: 'AdminStudents',
        component: AdminStudentsContent,
      },
      {
        path: 'courses',
        name: 'AdminCourses',
        component: AdminCoursesContent,
      },
      {
        path: 'tutors',
        name: 'AdminTutors',
        component: AdminTutorsContent,
      },
    ],
  },
  // Detail pages outside the AdminLayout to avoid double sidebar
  {
    path: '/admin/tutors/:id',
    name: 'AdminTutorDetails',
    component: AdminTutorDetails,
    beforeEnter: (to, from) => {
      if (isAdminUser(getStoredUser())) {
        return true
      }
      return '/login'
    },
  },
  {
    path: '/admin/students/:id',
    name: 'AdminStudentDetails',
    component: AdminStudentDetails,
    beforeEnter: (to, from) => {
      if (isAdminUser(getStoredUser())) {
        return true
      }
      return '/login'
    },
  },
  {
    path: '/tutor',
    component: TutorLayout,
    beforeEnter: (to, from) => {
      if (isTutor(getStoredUser())) {
        return true
      }
      return '/login'
    },
    children: [
      {
        path: '',
        name: 'TutorDashboard',
        component: Tutor,
      },
      {
        path: 'subjects',
        name: 'TutorSubjects',
        component: TutorSubject,
      },
      {
        path: 'lessons',
        name: 'TutorLessons',
        component: TutorLesson,
      },
      {
        path: 'lessons/create',
        name: 'CreateLesson',
        component: TutorCreateLesson,
      },
      {
        path: 'discussions',
        name: 'TutorDiscussions',
        component: TutorDiscossion,
      },
      {
        path: 'quizzes',
        name: 'TutorQuizzes',
        component: TutorQuiz,
      },
      {
        path: 'settings',
        name: 'TutorSettings',
        component: TutorSettings,
      },
      {
        path: 'live-classes',
        name: 'TutorLiveClasses',
        component: TutorLiveClasses,
      },
      {
        path: 'live-class/:id',
        name: 'TutorLiveClassRoom',
        component: LiveClassRoom,
      },
    ],
  },
  { path: '/live-class/:id', name: 'LiveClassRoom', component: LiveClassRoom },
  { path: '/student', name: 'StudentDashboard', component: Students },
  { path: '/student/subjects', name: 'StudentSubjects', component: StudentSubjects },
  { path: '/student/live-classes', name: 'StudentLiveClasses', component: StudentLiveClasses },
  { path: '/student/discussions', name: 'StudentDiscussions', component: StudentDiscussions },
  { path: '/student/quizzes', name: 'StudentQuizzes', component: Quiz },
  { path: '/student/profile', name: 'StudentProfile', component: Profile },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})



router.beforeEach(async (to) => {

  if (
    to.path === '/' ||
    to.path === '/login' ||
    to.path === '/register' ||
    to.path === '/forgot-password'
  ) {
    return true
  }

  let user = getStoredUser()

  // No cached user? Ask Laravel.
  if (!user) {
    try {
      const { data } = await api.get('/user')
      const normalizedUser = getUserFromPayload(data)

      if (normalizedUser) {
        localStorage.setItem('user', JSON.stringify(normalizedUser))
        user = normalizedUser
      } else {
        localStorage.setItem('user', JSON.stringify(data))
        user = data
      }
    } catch (e) {
      return '/login'
    }
  }

  if (to.path.startsWith('/admin') && !isAdminUser(user)) {
    return '/login'
  }

  if (to.path.startsWith('/tutor')) {
    if (!isTutor(user)) {
      return '/login'
    }

    if (!isTutorApproved(user) && !to.path.startsWith('/tutor/settings')) {
      return '/tutor/settings'
    }
  }

  return true
})

export default router
