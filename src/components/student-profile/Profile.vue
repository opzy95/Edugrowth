<template>
  <div class="app-layout">
    <!-- Sidebar -->
    <aside class="sidebar">
      <div class="sidebar-brand">
        <span class="brand-name">GrowthPortal</span>
        <span class="brand-sub">Student Account</span>
      </div>
      <nav class="sidebar-nav">
        <router-link to="/student" class="nav-item">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
          Dashboard
        </router-link>
        <router-link to="/student/subjects" class="nav-item">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
          Subjects
        </router-link>
        <router-link to="/student/discussions" class="nav-item">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          Discussions
        </router-link>
        <router-link to="/student/profile" class="nav-item active">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          Profile
        </router-link>
      </nav>
      <router-link to="/student/subjects" class="start-lesson-btn">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>
        Start Lesson
      </router-link>

      <router-link to="/login" class="subjects-nav-item" >
          <span class="subjects-nav-icon">-&gt;</span>
          Logout
        </router-link>
    </aside>

    <!-- Main Content -->
    <div class="main-content">
      <!-- Top Bar -->
      <header class="topbar">
        <div class="search-bar">
          <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input type="text" placeholder="Search courses, tutors, or goals..." />
        </div>
        <div class="topbar-actions">
          <button class="icon-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
          </button>
          <button class="icon-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M4.93 4.93a10 10 0 0 0 0 14.14"/></svg>
          </button>
          <div class="avatar-sm"></div>
        </div>
      </header>

      <!-- Profile Content -->
      <div class="profile-content">
        <!-- Hero Row -->
        <div class="hero-row">
          <!-- Profile Hero Card -->
          <div class="hero-card">
            <div class="avatar-wrap">
              <div class="avatar-lg">
                <img src="https://i.pravatar.cc/120?img=11" alt="Alex Jensen" />
              </div>
              <button class="edit-avatar-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="12" height="12"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </button>
            </div>
            <div class="hero-info">
              <span class="honor-badge">HONOR ROLL STUDENT</span>
              <h1 class="student-name">Alex Jensen</h1>
              <p class="student-meta">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
                Grade 11, Westview High
              </p>
              <p class="student-since">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15"><polyline points="20 6 9 17 4 12"/></svg>
                Member since 2023
              </p>
            </div>
          </div>

          <!-- Growth Progress Card -->
          <div class="growth-card">
            <p class="growth-label">Growth Progress</p>
            <p class="growth-level">Level 14</p>
            <p class="growth-xp">2,450 / 3,000 XP</p>
            <div class="xp-bar-track">
              <div class="xp-bar-fill" style="width: 82%"></div>
            </div>
            <span class="xp-percent">82%</span>
          </div>
        </div>

        <!-- Info Row -->
        <div class="info-row">
          <!-- Personal Information -->
          <div class="card personal-card">
            <div class="card-header">
              <h2>Personal Information</h2>
              <button class="save-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
                Save Changes
              </button>
            </div>
            <div class="form-grid">
              <div class="form-group">
                <label>Full Name</label>
                <input type="text" value="Alex Jensen" />
              </div>
              <div class="form-group">
                <label>Email Address</label>
                <input type="email" value="alex.jensen@student.edu" />
              </div>
              <div class="form-group">
                <label>Phone Number</label>
                <input type="tel" value="+1 (555) 012-3456" />
              </div>
              <div class="form-group">
                <label>School Name</label>
                <input type="text" value="Westview Senior High" />
              </div>
            </div>
          </div>

          <!-- Academic Goals -->
          <div class="card goals-card">
            <div class="card-header">
              <h2>Academic Goals</h2>
              <button class="add-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              </button>
            </div>
            <div class="goals-list">
              <div class="goal-item">
                <div class="goal-icon goal-icon--blue">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>
                </div>
                <div class="goal-text">
                  <strong>Master Calculus</strong>
                  <span>Focus: Derivatives &amp; Integrals</span>
                </div>
                <button class="check-btn">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><circle cx="12" cy="12" r="10"/><polyline points="9 12 11 14 15 10"/></svg>
                </button>
              </div>
              <div class="goal-item">
                <div class="goal-icon goal-icon--green">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                </div>
                <div class="goal-text">
                  <strong>Improve Essay Writing</strong>
                  <span>Focus: Structural Thesis Design</span>
                </div>
                <button class="check-btn">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><circle cx="12" cy="12" r="10"/><polyline points="9 12 11 14 15 10"/></svg>
                </button>
              </div>
              <div class="goal-item">
                <div class="goal-icon goal-icon--orange">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
                </div>
                <div class="goal-text">
                  <strong>B2 Spanish Level</strong>
                  <span>Focus: Conversational Fluency</span>
                </div>
                <button class="check-btn">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><circle cx="12" cy="12" r="10"/><polyline points="9 12 11 14 15 10"/></svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Settings Row -->
        <div class="info-row">
          <!-- Account Settings -->
          <div class="card settings-card">
            <div class="card-header">
              <h2>Account Settings</h2>
            </div>
            <div class="settings-list">
              <div class="setting-item">
                <div class="setting-text">
                  <strong>Email Notifications</strong>
                  <span>Receive weekly progress reports and tutor alerts.</span>
                </div>
                <label class="toggle">
                  <input type="checkbox" checked />
                  <span class="toggle-track"></span>
                </label>
              </div>
              <div class="setting-item">
                <div class="setting-text">
                  <strong>Profile Visibility</strong>
                  <span>Allow fellow students and tutors to find you.</span>
                </div>
                <label class="toggle">
                  <input type="checkbox" />
                  <span class="toggle-track"></span>
                </label>
              </div>
              <div class="setting-item">
                <div class="setting-text">
                  <strong>Learning Analytics</strong>
                  <span>Share anonymized data to improve AI recommendations.</span>
                </div>
                <label class="toggle">
                  <input type="checkbox" checked />
                  <span class="toggle-track"></span>
                </label>
              </div>
            </div>
          </div>

          <!-- Security -->
          <div class="card security-card">
            <div class="security-header">
              <svg viewBox="0 0 24 24" fill="none" stroke="#e53e3e" stroke-width="2" width="18" height="18"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              <span class="security-title">Security</span>
            </div>
            <p class="security-desc">Keep your account secure by regularly updating your password and monitoring login activity.</p>
            <button class="change-password-btn">Change Password</button>
            <button class="tfa-btn">Two-Factor Authentication</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ProfileView'
}
</script>

<style src="./profile.css" scoped></style>