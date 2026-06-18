<template>
  <div class="app-layout">

    <!-- ── Left Sidebar ── -->
    <aside class="sidebar">
      <div class="sidebar-brand">
        <span class="brand-edu">EduGrowth</span>
        <p class="brand-sub">TUTOR PORTAL</p>
      </div>

      <nav class="sidebar-nav">
        <router-link v-for="item in navItems" :key="item.label" :to="item.path" class="nav-item" active-class="active">
          <span class="nav-icon" v-html="item.icon"></span>
          {{ item.label }}
        </router-link>
      </nav>

      <div class="sidebar-bottom">
        <router-link to="/tutor/profile" class="nav-item">
          <span class="nav-icon"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg></span>
          Profile
        </router-link>
        <router-link to="/tutor/settings" class="nav-item">
          <span class="nav-icon"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/></svg></span>
          Settings
        </router-link>
        <router-link to="/login" class="nav-item">
          <span class="nav-icon"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg></span>
          Logout
        </router-link>
      </div>
    </aside>

    <!-- ── Main ── -->
    <div class="main-wrap">
      <header class="topbar">
        <div class="topbar-brand"></div>
        <div class="topbar-right">
          <button class="icon-btn"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg></button>
          <div class="avatar-circle"><img src="https://i.pravatar.cc/34?img=47" alt="profile" /></div>
        </div>
      </header>

      <div class="page-body">

        <!-- ── VIEW MODE ── -->
        <template v-if="!isEditing">
          <div class="hero-banner">
            <div class="hero-bg"></div>
            <div class="hero-content">
              <div class="hero-photo-wrap">
                <img :src="profile.avatarUrl" alt="Profile" class="hero-photo" />
                <span class="verified-badge"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5"><circle cx="12" cy="12" r="10" fill="#10B981" stroke="none"/><path d="M9 12l2 2 4-4" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg></span>
              </div>
              <div class="hero-info">
                <h1 class="hero-name">Dr. {{ profile.firstName }}<br /><span class="hero-surname">{{ profile.lastName }}</span></h1>
                <p class="hero-title">{{ profile.title }}</p>
                <div class="hero-meta">
                  <span class="meta-chip"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>{{ profile.location }}</span>
                  <span class="meta-chip"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>{{ profile.languages }}</span>
                  <span class="meta-chip"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>Joined {{ profile.joinedDate }}</span>
                </div>
              </div>
              <div class="hero-actions">
                <button class="btn-primary" @click="startEdit">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                  Edit Profile
                </button>
                <button class="btn-outline">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
                  Share
                </button>
              </div>
            </div>
          </div>

          <div class="content-grid">
            <div class="content-main">
              <div class="two-col-row">
                <div class="card philosophy-card">
                  <h2 class="card-title"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>Teaching Philosophy</h2>
                  <p class="philosophy-text">{{ profile.bio }}</p>
                  <p class="subjects-label">CORE SUBJECTS</p>
                  <div class="subjects-chips">
                    <span v-for="sub in profile.coreSubjects" :key="sub" class="subject-chip">{{ sub }}</span>
                  </div>
                </div>
                <div class="card qualifications-card">
                  <h2 class="card-title"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>Qualifications</h2>
                  <div class="qual-list">
                    <div v-for="q in profile.qualifications" :key="q.degree" class="qual-item">
                      <span class="qual-icon"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 9h6M9 12h6M9 15h4"/></svg></span>
                      <div>
                        <p class="qual-degree">{{ q.degree }}</p>
                        <p class="qual-school">{{ q.school }}, {{ q.year }}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="stats-row">
                <div v-for="stat in stats" :key="stat.label" class="stat-card">
                  <div class="stat-icon" v-html="stat.icon"></div>
                  <p class="stat-value">{{ stat.value }}</p>
                  <p class="stat-label">{{ stat.label }}</p>
                  <div class="stat-underline" :style="{ background: stat.color }"></div>
                </div>
              </div>

              <div class="courses-section">
                <div class="courses-header">
                  <div><h2 class="courses-title">Published Courses</h2><p class="courses-sub">Current active curriculum modules</p></div>
                  <a href="#" class="view-all-link">View All →</a>
                </div>
                <div class="courses-grid">
                  <div v-for="course in courses" :key="course.title" class="course-card">
                    <div class="course-thumb"><img :src="course.thumb" :alt="course.title" /><span class="course-badge">{{ course.badge }}</span></div>
                    <div class="course-body">
                      <h3 class="course-title">{{ course.title }}</h3>
                      <div class="course-meta"><span class="course-rating">★ {{ course.rating }} ({{ course.reviews }})</span><span class="course-lessons">{{ course.lessons }} Lessons</span></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <aside class="content-aside">
              <div class="feedback-card">
                <p class="feedback-eyebrow">RECENT FEEDBACK</p>
                <blockquote class="feedback-quote">"Dr. Sterling has a unique way of explaining complex tensors that I finally understand. Truly life-changing for my engineering degree."</blockquote>
                <div class="feedback-author"><div class="feedback-avatar">MT</div><span class="feedback-name">Marcus T. (Year 3 Student)</span></div>
              </div>
              <div class="card support-card">
                <h3 class="support-title">Tutor Support</h3>
                <p class="support-text">Need help with your profile or course management?</p>
                <button class="support-btn"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>Contact Admin</button>
              </div>
            </aside>
          </div>

          <footer class="page-footer">
            <div class="footer-left"><span class="brand-edu footer-brand">EduGrowth</span><span class="footer-copy">© 2024 Academic Excellence System</span></div>
            <div class="footer-links"><a href="#">Privacy Policy</a><a href="#">Terms of Service</a><a href="#">Help Center</a></div>
          </footer>
        </template>

        <!-- ── EDIT MODE ── -->
        <template v-else>
          <div class="edit-page">
            <div class="edit-header">
              <h2 class="edit-title">Edit Profile</h2>
              <p class="edit-sub">Update your public profile information</p>
            </div>

            <!-- Avatar -->
            <div class="edit-section">
              <h3 class="edit-section-title">Profile Photo</h3>
              <div class="edit-avatar-row">
                <div class="edit-avatar-wrap" @click="$refs.avatarInput.click()" title="Click to change photo">
                  <img :src="avatarPreview || editForm.avatarUrl" alt="avatar" class="edit-avatar-img" />
                  <div class="edit-avatar-overlay"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg></div>
                </div>
                <input type="file" ref="avatarInput" accept="image/*" style="display:none" @change="onAvatarChange" />
                <p class="edit-avatar-hint">Click the photo to upload a new one. JPG, PNG or GIF, max 5 MB.</p>
              </div>
            </div>

            <!-- Basic Info -->
            <div class="edit-section">
              <h3 class="edit-section-title">Basic Information</h3>
              <div class="edit-grid-2">
                <div class="ef-group"><label class="ef-label">First Name</label><input v-model="editForm.firstName" type="text" class="ef-input" placeholder="First name" /></div>
                <div class="ef-group"><label class="ef-label">Last Name</label><input v-model="editForm.lastName" type="text" class="ef-input" placeholder="Last name" /></div>
              </div>
              <div class="ef-group"><label class="ef-label">Title / Role</label><input v-model="editForm.title" type="text" class="ef-input" placeholder="e.g. Senior Mathematics Educator" /></div>
              <div class="edit-grid-2">
                <div class="ef-group"><label class="ef-label">Location</label><input v-model="editForm.location" type="text" class="ef-input" placeholder="City, Country" /></div>
                <div class="ef-group"><label class="ef-label">Languages</label><input v-model="editForm.languages" type="text" class="ef-input" placeholder="e.g. English, French" /></div>
              </div>
            </div>

            <!-- Bio -->
            <div class="edit-section">
              <h3 class="edit-section-title">Teaching Philosophy / Bio</h3>
              <div class="ef-group">
                <label class="ef-label">Bio <span class="ef-counter">{{ editForm.bio.length }}/500</span></label>
                <textarea v-model="editForm.bio" class="ef-textarea" rows="5" maxlength="500" placeholder="Share your teaching approach, background, and what students can expect..."></textarea>
              </div>
            </div>

            <!-- Core Subjects -->
            <div class="edit-section">
              <h3 class="edit-section-title">Core Subjects</h3>
              <div class="edit-chips-row">
                <span v-for="(sub, idx) in editForm.coreSubjects" :key="idx" class="edit-chip">
                  {{ sub }}<button class="chip-remove" @click="removeSubject(idx)">&times;</button>
                </span>
              </div>
              <div class="add-chip-row">
                <input v-model="newSubject" type="text" class="ef-input add-chip-input" placeholder="Add a subject..." @keyup.enter="addSubject" />
                <button class="add-chip-btn" @click="addSubject">Add</button>
              </div>
            </div>

            <!-- Qualifications -->
            <div class="edit-section">
              <h3 class="edit-section-title">Qualifications</h3>
              <div v-for="(q, idx) in editForm.qualifications" :key="idx" class="qual-edit-row">
                <div class="edit-grid-3">
                  <div class="ef-group"><label class="ef-label">Degree</label><input v-model="q.degree" type="text" class="ef-input" placeholder="e.g. PhD in Mathematics" /></div>
                  <div class="ef-group"><label class="ef-label">School</label><input v-model="q.school" type="text" class="ef-input" placeholder="University name" /></div>
                  <div class="ef-group"><label class="ef-label">Year</label><input v-model="q.year" type="text" class="ef-input" placeholder="2015" /></div>
                </div>
                <button class="qual-delete-btn" @click="removeQualification(idx)"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg></button>
              </div>
              <button class="add-qual-btn" @click="addQualification"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>Add Qualification</button>
            </div>

            <!-- Actions -->
            <div class="edit-actions">
              <button class="btn-outline" @click="cancelEdit">Cancel</button>
              <button class="btn-primary" @click="saveEdit"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>Save Changes</button>
            </div>
          </div>
        </template>

      </div>
    </div>

    <div v-if="savedToast" class="saved-toast">✓ Profile saved</div>
  </div>
</template>

<script>
export default {
  name: 'TutorProfile',
  data() {
    return {
      isEditing: false,
      savedToast: false,
      avatarPreview: null,
      newSubject: '',
      editForm: null,

      profile: {
        firstName: 'Elena', lastName: 'Sterling',
        title: 'Senior Mathematics Educator & Curriculum Specialist',
        location: 'Cambridge, UK', languages: 'English, German', joinedDate: 'Oct 2021',
        bio: 'With over 15 years in higher education, my approach focuses on demystifying complex mathematical concepts through "Guided Growth." I believe that every student possesses the capacity for mathematical excellence when provided with the right mental frameworks and a supportive, low-anxiety learning environment.',
        avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop&crop=face',
        coreSubjects: ['Advanced Calculus', 'Linear Algebra', 'Discrete Mathematics', 'Statistics for AI'],
        qualifications: [
          { degree: 'PhD in Applied Mathematics', school: 'University of Oxford', year: '2012' },
          { degree: 'MSc in Theoretical Physics', school: 'Imperial College London', year: '2008' },
          { degree: 'Certified Master Educator', school: 'Higher Ed Council', year: '2015' },
        ],
      },

      navItems: [
        { label: 'Dashboard',   path: '/tutor',             icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>' },
        { label: 'My Subjects', path: '/tutor/subjects',    icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>' },
        { label: 'Lessons',     path: '/tutor/lessons',     icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>' },
        { label: 'Discussions', path: '/tutor/discussions', icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' },
      ],

      stats: [
        { label: 'Students Taught',   value: '1,482',  color: '#2563EB', icon: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>' },
        { label: 'Average Rating',    value: '4.9/5.0', color: '#10B981', icon: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>' },
        { label: 'Courses Published', value: '12',     color: '#D97706', icon: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#D97706" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>' },
      ],

      courses: [
        { title: 'Calculus Masterclass: Limits & Derivatives', badge: 'Level 4',       rating: '4.9', reviews: '240', lessons: '32', thumb: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400&h=220&fit=crop' },
        { title: 'Linear Algebra for Data Science',            badge: 'Specialization', rating: '5.0', reviews: '89',  lessons: '18', thumb: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=400&h=220&fit=crop' },
      ],
    }
  },
  methods: {
    startEdit() {
      this.editForm = JSON.parse(JSON.stringify(this.profile))
      this.avatarPreview = null
      this.newSubject = ''
      this.isEditing = true
    },
    cancelEdit() {
      this.isEditing = false
      this.editForm = null
      this.avatarPreview = null
    },
    saveEdit() {
      if (this.avatarPreview) this.editForm.avatarUrl = this.avatarPreview
      this.profile = JSON.parse(JSON.stringify(this.editForm))
      this.isEditing = false
      this.editForm = null
      this.avatarPreview = null
      this.savedToast = true
      setTimeout(() => { this.savedToast = false }, 2000)
    },
    onAvatarChange(e) {
      const file = e.target.files[0]
      if (file) this.avatarPreview = URL.createObjectURL(file)
    },
    addSubject() {
      const val = this.newSubject.trim()
      if (val && !this.editForm.coreSubjects.includes(val)) this.editForm.coreSubjects.push(val)
      this.newSubject = ''
    },
    removeSubject(idx) { this.editForm.coreSubjects.splice(idx, 1) },
    addQualification()  { this.editForm.qualifications.push({ degree: '', school: '', year: '' }) },
    removeQualification(idx) { this.editForm.qualifications.splice(idx, 1) },
  },
}
</script>

<style src="./TutorProfile.css" scoped></style>
<style scoped>
.edit-page { padding: 28px 32px 48px; max-width: 860px; margin: 0 auto; display: flex; flex-direction: column; gap: 0; }
.edit-header { margin-bottom: 28px; }
.edit-title  { font-size: 26px; font-weight: 800; color: #0F172A; letter-spacing: -0.5px; }
.edit-sub    { font-size: 14px; color: #64748B; margin-top: 4px; }
.edit-section { background: #fff; border: 1px solid #E2E8F0; border-radius: 12px; padding: 24px 26px; margin-bottom: 18px; display: flex; flex-direction: column; gap: 16px; }
.edit-section-title { font-size: 15px; font-weight: 700; color: #0F172A; padding-bottom: 10px; border-bottom: 1px solid #F1F5F9; margin-bottom: 0; }
.edit-avatar-row  { display: flex; align-items: center; gap: 20px; }
.edit-avatar-wrap { position: relative; width: 100px; height: 100px; border-radius: 12px; overflow: hidden; cursor: pointer; flex-shrink: 0; border: 3px solid #E2E8F0; }
.edit-avatar-img  { width: 100%; height: 100%; object-fit: cover; display: block; }
.edit-avatar-overlay { position: absolute; inset: 0; background: rgba(0,0,0,0.45); display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.2s; }
.edit-avatar-wrap:hover .edit-avatar-overlay { opacity: 1; }
.edit-avatar-hint { font-size: 13px; color: #64748B; line-height: 1.55; }
.edit-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.edit-grid-3 { display: grid; grid-template-columns: 2fr 2fr 1fr; gap: 12px; }
.ef-group    { display: flex; flex-direction: column; gap: 5px; }
.ef-label    { font-size: 13px; font-weight: 600; color: #374151; display: flex; justify-content: space-between; align-items: center; }
.ef-counter  { font-size: 12px; font-weight: 400; color: #94A3B8; }
.ef-input    { width: 100%; padding: 9px 13px; border: 1.5px solid #D1D5DB; border-radius: 8px; font-size: 14px; color: #0F172A; font-family: inherit; outline: none; background: #fff; transition: border-color 0.13s, box-shadow 0.13s; }
.ef-input:focus   { border-color: #2563EB; box-shadow: 0 0 0 3px rgba(37,99,235,0.08); }
.ef-textarea { width: 100%; padding: 10px 13px; border: 1.5px solid #D1D5DB; border-radius: 8px; font-size: 14px; color: #0F172A; font-family: inherit; outline: none; resize: vertical; line-height: 1.65; background: #fff; transition: border-color 0.13s, box-shadow 0.13s; }
.ef-textarea:focus { border-color: #2563EB; box-shadow: 0 0 0 3px rgba(37,99,235,0.08); }
.edit-chips-row { display: flex; flex-wrap: wrap; gap: 8px; min-height: 32px; }
.edit-chip      { display: flex; align-items: center; gap: 6px; padding: 5px 12px; background: #EFF6FF; color: #2563EB; border: 1px solid #BFDBFE; border-radius: 20px; font-size: 13px; font-weight: 600; }
.chip-remove    { background: none; border: none; color: #93C5FD; font-size: 16px; line-height: 1; cursor: pointer; padding: 0; transition: color 0.13s; }
.chip-remove:hover { color: #2563EB; }
.add-chip-row   { display: flex; gap: 10px; align-items: center; }
.add-chip-input { flex: 1; }
.add-chip-btn   { padding: 9px 18px; background: #2563EB; color: #fff; border: none; border-radius: 8px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: inherit; white-space: nowrap; transition: background 0.13s; }
.add-chip-btn:hover { background: #1D4ED8; }
.qual-edit-row  { display: flex; align-items: flex-end; gap: 10px; padding-bottom: 14px; border-bottom: 1px dashed #E2E8F0; }
.qual-edit-row:last-of-type { border-bottom: none; padding-bottom: 0; }
.qual-edit-row .edit-grid-3 { flex: 1; }
.qual-delete-btn { flex-shrink: 0; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; background: #FEF2F2; border: 1.5px solid #FECACA; border-radius: 8px; color: #EF4444; cursor: pointer; transition: background 0.13s; }
.qual-delete-btn:hover { background: #FEE2E2; }
.add-qual-btn   { display: flex; align-items: center; gap: 7px; padding: 9px 16px; background: transparent; border: 1.5px dashed #CBD5E1; border-radius: 8px; font-size: 13.5px; font-weight: 600; color: #64748B; cursor: pointer; font-family: inherit; align-self: flex-start; transition: border-color 0.13s, color 0.13s; }
.add-qual-btn:hover { border-color: #2563EB; color: #2563EB; }
.edit-actions   { display: flex; justify-content: flex-end; gap: 12px; padding-top: 6px; }
.saved-toast    { position: fixed; bottom: 28px; right: 28px; background: #10B981; color: #fff; padding: 12px 24px; border-radius: 30px; font-size: 14px; font-weight: 700; box-shadow: 0 4px 18px rgba(16,185,129,0.35); z-index: 9999; animation: slideUp 0.25s ease; }
@keyframes slideUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
</style>
