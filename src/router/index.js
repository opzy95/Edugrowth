import { createRouter, createWebHistory } from 'vue-router'
import LandingPage from '../pages/LandingPage.vue'
import Login from '../pages/Login.vue'
import Register from '../pages/Register.vue'
import Students from '../components/Dashboard/Students.vue'
import Tutor from '../components/Dashboard/Tutor.vue'
import Admin from '../components/Admin/Admin.vue'
import AdminCourse from '../components/Admin/AdminCourse.vue'
import AdminStudent from '../components/Admin/AdminStudent.vue'
import AdminTutor from '../components/Admin/AdminTutor.vue'
import StudentSubjects from '../components/Dashboard/StudentSubjects.vue'
import StudentDiscussions from '../components/Dashboard/StudentDiscussions.vue'
import Quiz from '../components/Student-quiz/Quiz.vue'
import Profile from '../components/student-profile/Profile.vue'
import TutorLesson from '../components/Dashboard/tutor/TutorLesson.vue'
import TutorSubject from '../components/Dashboard/tutor/TutorSubject.vue'
import TutorDiscossion from '../components/Dashboard/tutor/TutorDiscossion.vue'
import TutorQuiz from '../components/Dashboard/tutor/TutorQuiz.vue'
import TutorProfile from '../components/Dashboard/tutor/TutorProfile.vue'
import TutorSettings from '../components/Dashboard/tutor/TutorSettings.vue'
import TutorCreateLesson from '../components/Dashboard/tutor/TutorCreateLesson.vue'

const routes = [
  { path: '/', name: 'Landing', component: LandingPage },
  { path: '/login', name: 'Login', component: Login },
  { path: '/register', name: 'Register', component: Register },
  { path: '/admin',          name: 'AdminDashboard', component: Admin        },
  { path: '/admin/courses',  name: 'AdminCourses',   component: AdminCourse  },
  { path: '/admin/students', name: 'AdminStudents',  component: AdminStudent },
  { path: '/admin/tutors',   name: 'AdminTutors',    component: AdminTutor   },
  { path: '/tutor', name: 'TutorDashboard', component: Tutor },
  { path: '/tutor/subjects', name: 'TutorSubjects', component: TutorSubject },
  { path: '/tutor/lessons', name: 'TutorLessons', component: TutorLesson },
  { path: '/tutor/lessons/create', name: 'TutorCreateLesson', component: TutorCreateLesson },
  { path: '/tutor/discussions', name: 'TutorDiscussions', component: TutorDiscossion },
  { path: '/tutor/quizzes', name: 'TutorQuizzes', component: TutorQuiz },
  { path: '/tutor/profile', name: 'TutorProfile', component: TutorProfile },
  { path: '/tutor/settings', name: 'TutorSettings', component: TutorSettings },
  { path: '/student', name: 'StudentDashboard', component: Students },
  { path: '/student/subjects', name: 'StudentSubjects', component: StudentSubjects },
  { path: '/student/discussions', name: 'StudentDiscussions', component: StudentDiscussions },
  { path: '/student/quizzes', name: 'StudentQuizzes', component: Quiz },
  { path: '/student/profile', name: 'StudentProfile', component: Profile },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
