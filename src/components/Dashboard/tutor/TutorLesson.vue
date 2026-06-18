<template>
  <div class="portal-layout">
    <!-- Sidebar -->
    <aside class="sidebar">
      <div class="sidebar-brand">
        <span class="brand-name">EduGrowth</span>
        <span class="brand-sub">Tutor Portal</span>
      </div>
      <nav class="sidebar-nav">

          <router-link to="/tutor" class="nav-item">
            <svg
            class="nav-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <rect x="3" y="3" width="7" height="7" />
            <rect x="13" y="3" width="7" height="7" />
            <rect x="3" y="13" width="7" height="7" />
            <rect x="13" y="13" width="7" height="7" />
          </svg>
            Dashboard</router-link>
          
     
          <router-link to="/tutor/subjects" class="nav-item">
          <svg
            class="nav-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path
              d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"
            />
          </svg>
          My Subjects
       </router-link>
         <router-link to="/tutor/lessons" class="nav-item">
          <svg
            class="nav-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M9 11l3 3L22 4" />
            <path
              d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"
            />
          </svg>
          Lessons
         </router-link>
      
       <router-link to="/tutor/discussions" class="nav-item">
          <svg
            class="nav-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path
              d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
            />
          </svg>
          Discussions
        </router-link>

        <router-link to="/tutor/profile" class="nav-item">
          <svg
            class="nav-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4l3 3" />
          </svg>
          Profile
        </router-link>

        <router-link to="/tutor/settings" class="nav-item">
          <svg
            class="nav-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4l3 3" />
          </svg>
          Profile-Settings
        </router-link>
      </nav>
      <!-- <button class="start-lesson-btn"><span>+</span> Start Lesson</button> -->
    </aside>

    <!-- Main Content -->
    <main class="main-content">
      <!-- Top Bar -->
      <header class="topbar">
        <div class="search-box">
          <svg
            class="search-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Search lessons, resources, or students..."
          />
        </div>
        <div class="topbar-actions">
          <button class="icon-btn">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
          </button>
          <button class="icon-btn">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <circle cx="12" cy="12" r="3" />
              <path
                d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"
              />
            </svg>
          </button>
          <div class="user-profile">
            <div class="user-info">
              <span class="user-name">Dr. Sarah Miller</span>
              <span class="user-role">Senior Mathematics Tutor</span>
            </div>
            <div class="avatar">SM</div>
          </div>
        </div>
      </header>

      <!-- Page Body -->
      <div class="page-body">
        <div class="content-area">
          <!-- Page Header -->
          <div class="page-header">
            <div>
              <h1 class="page-title">Lessons</h1>
              <p class="page-subtitle">
                Manage your curriculum and track student progress across all
                modules.
              </p>
            </div>
            <div class="page-actions">
              <button class="btn-filter">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <polygon
                    points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"
                  />
                </svg>
                Filter
              </button>

              <!-- Grade Filter Dropdown -->
              <!-- <div class="grade-filter-dropdown">
                <button class="btn-grade-filter" @click="toggleGradeDropdown">
                  <span>{{ selectedGrade }}</span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </button>
                <div v-if="showGradeDropdown" class="grade-dropdown-menu">
                  <button v-for="grade in grades" :key="grade" @click="selectGrade(grade)" class="grade-option">
                    {{ grade }}
                  </button>
                </div>
              </div> -->
              <!-- <button class="btn-create">

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="16" />
                  <line x1="8" y1="12" x2="16" y2="12" />
                </svg>
                Create New Lesson
              </button> -->
           <button 
@click="openCreateLesson"
class="primary-btn btn-lesson">
Create Lesson
</button>

     <TutorCreateLesson
v-if="showTutorCreateLesson"
:editLesson="editingLesson"
@close="showTutorCreateLesson=false"
@lesson-created="addLesson"
@lesson-updated="updateLesson"
/>

     <CourseViewer
v-if="showCourseViewer && viewingLesson"
:lesson="viewingLesson"
@close="showCourseViewer = false"
@course-completed="onCourseCompleted"
/>

     <TutorQuizEditor
v-if="showTutorQuiz"
:lessonId="quizTargetLesson ? quizTargetLesson.id : null"
:initialQuestions="quizTargetLesson ? (quizTargetLesson.quiz || []) : []"
@close="showTutorQuiz = false"
@quiz-saved="saveQuiz"
/>
            </div>
          </div>

          <!-- Stats Cards -->
          <div class="stats-grid">
            <div class="stat-card">
              <span class="stat-label">Total Lessons Taught</span>
              <div class="stat-value">
                142 <span class="stat-badge green">+12%</span>
              </div>
            </div>
            <div class="stat-card">
              <span class="stat-label">Avg. Attendance</span>
              <div class="stat-value">
                94% <span class="stat-badge green">+3%</span>
              </div>
            </div>
            <div class="stat-card">
              <span class="stat-label">Active Students</span>
              <div class="stat-value">
                48 <span class="stat-sub">Engaged</span>
              </div>
            </div>
            <div class="stat-card">
              <span class="stat-label">Content Mastery</span>
              <div class="stat-value">88%</div>
              <div class="progress-bar">
                <div class="progress-fill" style="width: 88%"></div>
              </div>
            </div>
          </div>

          <!-- Course Modules -->
          <div class="section-header">
            <h2 class="section-title">Course Modules</h2>
            <div class="view-toggle">
              <button class="toggle-btn active">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="13" y="3" width="7" height="7" />
                  <rect x="3" y="13" width="7" height="7" />
                  <rect x="13" y="13" width="7" height="7" />
                </svg>
              </button>
              <button class="toggle-btn">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <line x1="8" y1="6" x2="21" y2="6" />
                  <line x1="8" y1="12" x2="21" y2="12" />
                  <line x1="8" y1="18" x2="21" y2="18" />
                  <line x1="3" y1="6" x2="3.01" y2="6" />
                  <line x1="3" y1="12" x2="3.01" y2="12" />
                  <line x1="3" y1="18" x2="3.01" y2="18" />
                </svg>
              </button>
            </div>
          </div>

  <div class="modules-grid">

  <div 
    v-for="lesson in lessons"
    :key="lesson.id"
    class="module-card"
  >

    <div class="module-thumb blue" @click="openCourse(lesson)" style="cursor:pointer">
      <span class="module-badge" :class="lesson.status.toLowerCase()">
        {{ lesson.status }}
      </span>
      <svg class="thumb-play-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <circle cx="12" cy="12" r="10"/>
        <polygon points="10 8 16 12 10 16 10 8" fill="currentColor" stroke="none"/>
      </svg>
    </div>

    <div class="module-body">

      <span class="module-subject math">{{ lesson.subject }}</span>

      <h3 class="module-name">{{ lesson.title }}</h3>

      <div class="module-meta">
        <span class="meta-item">{{ lesson.date }}</span>
        <span class="meta-item">{{ lesson.students }} Students</span>
      </div>

      <!-- Quiz indicator -->
      <div class="module-quiz-row">
        <span class="module-quiz-badge" :class="lesson.quiz && lesson.quiz.length ? 'has-quiz' : 'no-quiz'">
          {{ lesson.quiz && lesson.quiz.length ? `📝 ${lesson.quiz.length} question${lesson.quiz.length !== 1 ? 's' : ''}` : '📝 No quiz yet' }}
        </span>
      </div>

      <div class="module-actions">
        <button class="btn-open-course" @click="openCourse(lesson)">Open Course</button>
        <button class="btn-outline" @click="editLesson(lesson)">Edit</button>
        <button class="btn-icon-sm" @click="openQuizEditor(lesson)" title="Edit Quiz">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 11l3 3L22 4"/>
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
          </svg>
        </button>
      </div>

    </div>

  </div>

 </div>
            <!-- Module 2 - Scheduled -->
            <!-- <div class="module-card">
              <div class="module-thumb orange">
                <span class="module-badge scheduled">SCHEDULED</span>
                <svg
                  class="thumb-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                >
                  <path
                    d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v11m0 0h10a2 2 0 0 0 2-2V9m-12 5H3m0 0a2 2 0 0 0 2 2m-2-2v4a2 2 0 0 0 2 2h4"
                  />
                </svg>
              </div>
              <div class="module-body">
                <span class="module-subject physics">PHYSICS</span>
                <h3 class="module-name">Quantum Mechanics 101</h3>
                <div class="module-meta">
                  <span class="meta-item">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                    >
                      <rect x="3" y="4" width="18" height="18" rx="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                    Oct 28
                  </span>
                  <span class="meta-item">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    14:00 PM
                  </span>
                </div>
                <div class="module-actions">
                  <button class="btn-outline">Preview</button>
                  <button class="btn-icon-sm">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <circle cx="12" cy="5" r="1.5" />
                      <circle cx="12" cy="12" r="1.5" />
                      <circle cx="12" cy="19" r="1.5" />
                    </svg>
                  </button>
                </div>
              </div>
            </div> -->

            <!-- Module 3 - Draft -->
            <!-- <div class="module-card">
              <div class="module-thumb gray">
                <span class="module-badge draft">DRAFT</span>
                <svg
                  class="thumb-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                >
                  <path
                    d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
                  />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                  <polyline points="10 9 9 9 8 9" />
                </svg>
              </div>
              <div class="module-body">
                <span class="module-subject history">HISTORY</span>
                <h3 class="module-name">The Industrial Revolution Effects</h3>
                <div class="module-meta">
                  <span class="meta-item">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                    >
                      <path
                        d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
                      />
                      <path
                        d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
                      />
                    </svg>
                    Last edit 2h ago
                  </span>
                </div>
                <div class="module-actions">
                  <button class="btn-primary full">Continue Editing</button>
                </div>
              </div>
            </div> -->
          </div>

          <!-- Recent Resources -->
          <div class="section-header">
            <h2 class="section-title">Recent Resources</h2>
            <a href="#" class="view-all">View All Library</a>
          </div>
          <div class="resources-grid">
            <div class="resource-card">
              <div class="resource-icon pdf">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path
                    d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
                  />
                  <polyline points="14 2 14 8 20 8" />
                </svg>
              </div>
              <div class="resource-info">
                <span class="resource-name">Calculus_Formula_Sheet.pdf</span>
                <span class="resource-meta">2.4 MB • Mathematics</span>
              </div>
            </div>
            <div class="resource-card">
              <div class="resource-icon video">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <rect x="2" y="3" width="20" height="14" rx="2" />
                  <line x1="8" y1="21" x2="16" y2="21" />
                  <line x1="12" y1="17" x2="12" y2="21" />
                </svg>
              </div>
              <div class="resource-info">
                <span class="resource-name">Derivatives_Visualized.mp4</span>
                <span class="resource-meta">145 MB • Mathematics</span>
              </div>
            </div>
            <div class="resource-card">
              <div class="resource-icon slides">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <rect x="2" y="3" width="20" height="14" rx="2" />
                  <polygon points="10 8 16 12 10 16 10 8" />
                </svg>
              </div>
              <div class="resource-info">
                <span class="resource-name">Lesson_3_Physics_Slides</span>
                <span class="resource-meta">12 Slides • Physics</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Sidebar -->
        <aside class="right-panel">
          <div class="upcoming-section">
            <h2 class="panel-title">Upcoming Next</h2>

            <div class="upcoming-items-row">
              <div class="upcoming-item upcoming-urgent">
                <span class="upcoming-time urgent">STARTING IN 15M</span>
                <h4 class="upcoming-name">Introduction to Calculus</h4>
                <div class="upcoming-students">
                  <div class="student-avatar-sm">SM</div>
                  <span>+ 11 students</span>
                </div>
                <button class="btn-launch">Launch Classroom</button>
              </div>

              <div class="upcoming-item upcoming-today">
                <span class="upcoming-time today">TODAY, 4:00 PM</span>
                <h4 class="upcoming-name">Advanced Algebra: Matrices</h4>
                <p class="upcoming-enrolled">6 Students Registered</p>
                <button class="btn-prepare">Prepare Materials</button>
              </div>

              <div class="upcoming-item upcoming-tomorrow">
                <span class="upcoming-time tomorrow">TOMORROW, 10:00 AM</span>
                <h4 class="upcoming-name">Thermodynamics Workshop</h4>
                <button class="btn-details">View Details</button>
              </div>
            </div>
          </div>

          <div class="insight-card">
            <div class="insight-header">
              <svg
                class="insight-spark"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
              <span class="insight-label">Tutor Insight</span>
            </div>
            <p class="insight-text">
              Your students showed 15% better retention in Calculus when using
              visual resource slides. Try adding more diagrams to the next
              module.
            </p>
            <a href="#" class="insight-link">Explore Pedagogy Tips →</a>
          </div>
        </aside>
        </main>
        </div>
</template>

<script>
import TutorCreateLesson from "../tutor/TutorCreateLesson.vue"
import TutorQuizEditor from "../tutor/TutorQuiz.vue"
import CourseViewer from "../tutor/CourseViewer.vue"

export default {

name:"EduGrowthLessons",

components:{
 TutorCreateLesson,
 TutorQuizEditor,
 CourseViewer,
},


data(){

return{

showTutorCreateLesson:false,
showTutorQuiz:false,
showCourseViewer:false,
quizTargetLesson: null,
viewingLesson: null,

editingLesson:null,

showGradeDropdown: false,
selectedGrade: 'All Grades',
grades: ['All Grades', 'Basic 1', 'Basic 2', 'Basic 3', 'Basic 4', 'Basic 5', 'Basic 6', 'GSS1', 'GSS2', 'GSS3', 'SS1', 'SS2', 'SS3'],


lessons:[

{
id:1,
title:"Introduction to Calculus",
subject:"MATHEMATICS",
grade:"Basic 1",
date:"Oct 24",
students:12,
status:"PUBLISHED",
quiz:[
  { id:1, type:'multiple-choice', points:5, expanded:false,
    text:"What is a derivative?",
    options:[
      { text:'The area under a curve', correct:false },
      { text:'The rate of change of a function', correct:true },
      { text:'A type of integral', correct:false },
    ]
  },
  { id:2, type:'true-false', points:5, expanded:false,
    text:'The derivative of a constant is always zero.',
    options:[{ text:'True', correct:true },{ text:'False', correct:false }]
  },
]
},


{
id:2,
title:"Quantum Mechanics 101",
subject:"PHYSICS",
grade:"SS2",
date:"Oct 28",
students:8,
status:"SCHEDULED",
quiz:[]
}

]

}

},


methods:{

toggleGradeDropdown(){
  this.showGradeDropdown = !this.showGradeDropdown
},

selectGrade(grade){
  this.selectedGrade = grade
  this.showGradeDropdown = false
},

addLesson(newLesson){
  this.lessons.push({ id:Date.now(), quiz:[], ...newLesson })
  this.showTutorCreateLesson=false
},

openCreateLesson(){
  this.editingLesson=null
  this.showTutorCreateLesson=true
},

editLesson(lesson){
  this.editingLesson = {...lesson}
  this.showTutorCreateLesson = true
},

updateLesson(updated){
  const index = this.lessons.findIndex(item => item.id === updated.id)
  if(index !== -1){
    this.lessons.splice(index, 1, { ...this.lessons[index], ...updated })
  }
  this.showTutorCreateLesson=false
},

openQuizEditor(lesson){
  this.quizTargetLesson = lesson
  this.showTutorQuiz = true
},

saveQuiz({ lessonId, questions }){
  const lesson = this.lessons.find(l => l.id === lessonId)
  if(lesson){ lesson.quiz = questions }
  this.showTutorQuiz = false
  this.quizTargetLesson = null
},

openCourse(lesson){
  this.viewingLesson = lesson
  this.showCourseViewer = true
},

onCourseCompleted(lessonId){
  const lesson = this.lessons.find(l => l.id === lessonId)
  if(lesson){ lesson.status = 'COMPLETED' }
  this.showCourseViewer = false
  this.viewingLesson = null
},

}
}

</script>

<style src="./TutorLesson.css" scoped></style>

