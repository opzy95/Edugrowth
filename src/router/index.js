import { createRouter, createWebHistory } from 'vue-router'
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
    return JSON.parse(localStorage.getItem('user') || 'null')
  } catch {
    return null
  }
}

const normalizeRole = (value) => String(value || '').trim().toLowerCase()

const isTutorVerified = () => {
  const user = getStoredUser()
  const role = normalizeRole(user?.role || user?.user_type)
  const flags = [
    user?.is_verified,
    user?.is_approved,
    user?.approved,
    user?.verified,
  ]
  // Convert all flags to booleans, treating 1 as true and 0 as false
  const isApproved = flags.some((value) => value === true || value === 1)
  const status = normalizeRole(user?.status || user?.account_status || user?.verification_status)
  const hasTutorRole = role === 'tutor'
  const hasApprovedStatus = ['active', 'approved', 'verified', 'accepted'].includes(status)
  
  // Tutor must have: tutor role AND (approved flag OR approved status)
  // If no approval info exists, they are NOT approved
  return hasTutorRole && (isApproved || hasApprovedStatus)
}

const isAdminUser = () => {
  const user = getStoredUser()
  const role = normalizeRole(user?.role || user?.user_type || user?.role_name)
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
    beforeEnter: (to, from, next) => {
      if (isAdminUser()) {
        next()
      } else {
        next('/login')
      }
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
    beforeEnter: (to, from, next) => {
      if (isAdminUser()) {
        next()
      } else {
        next('/login')
      }
    },
  },
  {
    path: '/admin/students/:id',
    name: 'AdminStudentDetails',
    component: AdminStudentDetails,
    beforeEnter: (to, from, next) => {
      if (isAdminUser()) {
        next()
      } else {
        next('/login')
      }
    },
  },
  {
    path: '/tutor',
    component: TutorLayout,
    beforeEnter: (to, from, next) => {
      if (isTutorVerified()) {
        next()
      } else {
        next('/login')
      }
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

router.beforeEach((to, from, next) => {
  if (to.path.startsWith('/tutor') && !isTutorVerified()) {
    next('/login')
  } else {
    next()
  }
})

export default router
