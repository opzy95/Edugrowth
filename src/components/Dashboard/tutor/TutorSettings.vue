<template>
  <div class="app-layout">

    <!-- ── Sidebar ── -->
    <aside class="sidebar">
      <div class="sidebar-brand">
        <h1 class="brand-title">Tutor Portal</h1>
        <p class="brand-sub">Guided Growth</p>
      </div>

      <nav class="sidebar-nav">
        <router-link
          v-for="item in navItems"
          :key="item.label"
          :to="item.path"
          class="nav-item"
          active-class="active"
        >
          <span class="nav-icon" v-html="item.icon"></span>
          {{ item.label }}
        </router-link>
      </nav>

      <button class="start-lesson-btn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
        Start Lesson
      </button>
    </aside>

    <!-- ── Main ── -->
    <div class="main-wrap">

      <!-- Top Bar -->
      <header class="topbar">
        <div class="search-box">
          <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" placeholder="Search lessons, students..." />
        </div>
        <div class="topbar-right">
          <button class="icon-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
          </button>
          <div class="divider-v"></div>
          <div class="user-chip">
            <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=80&h=80&fit=crop&crop=face" alt="Dr. Sarah Jenkins" class="user-chip-avatar" />
            <div class="user-chip-info">
              <p class="user-chip-name">Dr. Sarah Jenkins</p>
              <p class="user-chip-role">Senior Math Tutor</p>
            </div>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
          </div>
        </div>
      </header>

      <!-- Page Content -->
      <div class="page-content">

        <div class="page-header">
          <h2 class="page-title">Settings</h2>
          <p class="page-sub">Manage your account preferences, security, and notification settings.</p>
        </div>

        <div class="settings-layout">

          <!-- Tab Nav -->
          <nav class="settings-tabs">
            <button
              v-for="tab in tabs"
              :key="tab.key"
              :class="['settings-tab', { active: activeTab === tab.key }]"
              @click="activeTab = tab.key"
            >
              <span class="tab-icon" v-html="tab.icon"></span>
              {{ tab.label }}
            </button>
          </nav>

          <!-- Panels -->
          <div class="settings-panels">

            <!-- ═══════════ ACCOUNT TAB ═══════════ -->
            <template v-if="activeTab === 'account'">

              <!-- Avatar + Name card -->
              <div class="settings-card">
                <h3 class="card-heading">Profile Settings</h3>

                <!-- Avatar Upload -->
                <div class="st-section">
                  <p class="st-section-label">Profile Photo</p>
                  <div class="st-avatar-row">
                    <div class="st-avatar-wrap" @click="$refs.avatarInput.click()" title="Click to change">
                      <img :src="avatarPreview || form.avatarUrl" alt="avatar" class="st-avatar-img" />
                      <div class="st-avatar-overlay">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                      </div>
                    </div>
                    <input type="file" ref="avatarInput" accept="image/*" style="display:none" @change="onAvatarChange" />
                    <p class="st-avatar-hint">Click to upload. JPG, PNG, max 5 MB.</p>
                  </div>
                </div>

                <!-- Display Name -->
                <div class="st-section">
                  <div class="sf-group">
                    <label class="sf-label">Display Name</label>
                    <input v-model="form.displayName" type="text" class="sf-input" placeholder="Display name" />
                  </div>
                </div>

                <!-- First / Last Name -->
                <div class="st-section">
                  <div class="sf-grid-2">
                    <div class="sf-group">
                      <label class="sf-label">First Name</label>
                      <input v-model="form.firstName" type="text" class="sf-input" placeholder="First name" />
                    </div>
                    <div class="sf-group">
                      <label class="sf-label">Last Name</label>
                      <input v-model="form.lastName" type="text" class="sf-input" placeholder="Last name" />
                    </div>
                  </div>
                </div>

                <!-- Title + Location -->
                <div class="st-section">
                  <div class="sf-grid-2">
                    <div class="sf-group">
                      <label class="sf-label">Title / Role</label>
                      <input v-model="form.title" type="text" class="sf-input" placeholder="e.g. Senior Math Tutor" />
                    </div>
                    <div class="sf-group">
                      <label class="sf-label">Location</label>
                      <input v-model="form.location" type="text" class="sf-input" placeholder="City, Country" />
                    </div>
                  </div>
                </div>

                <!-- Bio -->
                <div class="st-section">
                  <div class="sf-group">
                    <label class="sf-label">
                      Biography
                      <span class="sf-counter">{{ form.biography.length }}/400</span>
                    </label>
                    <textarea v-model="form.biography" class="sf-textarea" rows="4" maxlength="400" placeholder="Tell students about yourself..."></textarea>
                  </div>
                </div>

                <!-- Core Subjects -->
                <div class="st-section">
                  <p class="st-section-label">Core Subjects</p>
                  <div class="st-chips-row">
                    <span v-for="(sub, idx) in form.coreSubjects" :key="idx" class="st-chip">
                      {{ sub }}
                      <button class="st-chip-remove" @click="removeSubject(idx)">&times;</button>
                    </span>
                  </div>
                  <div class="st-add-chip-row">
                    <input v-model="newSubject" type="text" class="sf-input" placeholder="Add subject..." @keyup.enter="addSubject" />
                    <button class="st-add-btn" @click="addSubject">Add</button>
                  </div>
                </div>

                <!-- Qualifications -->
                <div class="st-section">
                  <p class="st-section-label">Qualifications</p>
                  <div v-for="(q, idx) in form.qualifications" :key="idx" class="st-qual-row">
                    <div class="sf-grid-3">
                      <div class="sf-group">
                        <label class="sf-label">Degree</label>
                        <input v-model="q.degree" type="text" class="sf-input" placeholder="e.g. PhD in Mathematics" />
                      </div>
                      <div class="sf-group">
                        <label class="sf-label">Institution</label>
                        <input v-model="q.institution" type="text" class="sf-input" placeholder="University name" />
                      </div>
                      <div class="sf-group">
                        <label class="sf-label">Year</label>
                        <input v-model="q.year" type="text" class="sf-input" placeholder="2015" />
                      </div>
                    </div>
                    <button class="st-qual-delete" @click="removeQualification(idx)" title="Remove">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>
                    </button>
                  </div>
                  <button class="st-add-qual-btn" @click="addQualification">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                    Add Qualification
                  </button>
                </div>
              </div>

              <!-- Contact Information -->
              <div class="settings-card">
                <h3 class="card-heading">Contact Information</h3>
                <div class="contact-row">
                  <div class="contact-item">
                    <p class="contact-label">Email Address</p>
                    <p class="contact-value">{{ form.email }}</p>
                    <button class="contact-action-btn" @click="alert('Email change is not available yet.')">Change</button>
                  </div>
                  <div class="contact-item">
                    <p class="contact-label">Phone Number</p>
                    <input v-model="form.phone" type="text" class="sf-input contact-phone-input" />
                  </div>
                </div>
              </div>

              <!-- Save -->
              <div class="save-row">
                <button class="save-btn" @click="handleSave">Save Changes</button>
              </div>

            </template>

            <!-- ═══════════ NOTIFICATIONS TAB ═══════════ -->
            <template v-else-if="activeTab === 'notifications'">
              <div class="settings-card">
                <h3 class="card-heading">Notification Preferences</h3>
                <p class="card-sub">Choose what you want to be notified about.</p>

                <div class="notif-list">
                  <div v-for="item in notifications" :key="item.key" class="notif-row">
                    <div class="notif-info">
                      <p class="notif-label">{{ item.label }}</p>
                      <p class="notif-desc">{{ item.desc }}</p>
                    </div>
                    <label class="qz-toggle-wrap">
                      <input type="checkbox" class="qz-toggle" v-model="item.enabled" />
                      <span class="qz-toggle-track"></span>
                    </label>
                  </div>
                </div>
              </div>
              <div class="save-row">
                <button class="save-btn" @click="handleSave">Save Preferences</button>
              </div>
            </template>

            <!-- ═══════════ SECURITY TAB ═══════════ -->
            <template v-else-if="activeTab === 'security'">
              <div class="settings-card">
                <h3 class="card-heading">Change Password</h3>
                <p class="card-sub">Use a strong password to keep your account secure.</p>

                <div class="st-section">
                  <div class="sf-group">
                    <label class="sf-label">Current Password</label>
                    <input v-model="security.currentPassword" type="password" class="sf-input" placeholder="Enter current password" />
                  </div>
                  <div class="sf-group">
                    <label class="sf-label">New Password</label>
                    <input v-model="security.newPassword" type="password" class="sf-input" placeholder="Enter new password" @input="checkPasswordStrength" />
                    <!-- Strength indicator -->
                    <div v-if="security.newPassword.length > 0" class="pw-strength-wrap">
                      <div class="pw-strength-bar">
                        <div class="pw-strength-fill" :class="passwordStrengthClass" :style="{ width: passwordStrengthWidth }"></div>
                      </div>
                      <span class="pw-strength-label" :class="passwordStrengthClass">{{ passwordStrengthText }}</span>
                    </div>
                  </div>
                  <div class="sf-group">
                    <label class="sf-label">Confirm New Password</label>
                    <input v-model="security.confirmPassword" type="password" class="sf-input" placeholder="Confirm new password" />
                  </div>
                  <p v-if="security.errorMsg" class="pw-error-msg">{{ security.errorMsg }}</p>
                </div>

                <div class="save-row">
                  <button class="save-btn" @click="handleUpdatePassword">Update Password</button>
                </div>
              </div>
            </template>

            <!-- ═══════════ BILLING TAB ═══════════ -->
            <template v-else-if="activeTab === 'billing'">
              <div class="settings-card">
                <h3 class="card-heading">Current Plan</h3>
                <div class="billing-plan-row">
                  <div class="billing-plan-info">
                    <span class="billing-plan-badge">Pro Educator</span>
                    <div class="billing-plan-details">
                      <p class="billing-plan-price">$29<span class="billing-plan-period">/month</span></p>
                      <p class="billing-plan-renew">Renews on <strong>January 15, 2025</strong></p>
                    </div>
                  </div>
                  <button class="save-btn" @click="alert('Plan upgrade coming soon!')">Upgrade Plan</button>
                </div>
              </div>

              <div class="settings-card">
                <h3 class="card-heading">Payment Method</h3>
                <div class="billing-payment-row">
                  <div class="billing-card-display">
                    <div class="billing-card-icon">
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="1.5"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
                    </div>
                    <div>
                      <p class="billing-card-number">•••• •••• •••• 4242</p>
                      <p class="billing-card-expiry">Expires 08 / 2027</p>
                    </div>
                  </div>
                  <button class="btn-outline" @click="alert('Payment update coming soon!')">Update Payment</button>
                </div>
              </div>
            </template>

          </div><!-- end settings-panels -->
        </div><!-- end settings-layout -->
      </div><!-- end page-content -->
    </div><!-- end main-wrap -->

    <!-- Toast -->
    <div v-if="savedToast" class="saved-toast">✓ Saved successfully</div>

  </div><!-- end app-layout -->
</template>

<script>
export default {
  name: 'TutorSettings',
  data() {
    return {
      activeTab: 'account',
      savedToast: false,
      avatarPreview: null,
      newSubject: '',

      form: {
        avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop&crop=face',
        displayName: 'Dr. Sarah Jenkins',
        firstName: 'Sarah',
        lastName: 'Jenkins',
        title: 'Senior Mathematics Educator',
        location: 'London, UK',
        biography: 'Ph.D. in Pure Mathematics with over 10 years of experience helping students achieve academic excellence. Specializing in AP Calculus and advanced algebraic theory.',
        email: 'sarah.jenkins@edugrowth.com',
        phone: '+1 (555) 012-3456',
        coreSubjects: ['Advanced Calculus', 'Linear Algebra', 'AP Mathematics'],
        qualifications: [
          { degree: 'PhD in Pure Mathematics', institution: 'University of Cambridge', year: '2013' },
          { degree: 'MSc in Applied Mathematics', institution: 'Imperial College London', year: '2009' },
        ],
      },

      notifications: [
        { key: 'enrollment', label: 'New Student Enrollment', desc: 'Get notified when a student enrolls in your course.', enabled: true },
        { key: 'discussion', label: 'Discussion Replies', desc: 'Receive alerts when someone replies to a discussion thread.', enabled: true },
        { key: 'quiz', label: 'Quiz Submissions', desc: 'Be notified when students submit a quiz.', enabled: false },
        { key: 'report', label: 'Weekly Performance Report', desc: 'Receive a weekly summary of your teaching performance.', enabled: true },
        { key: 'platform', label: 'Platform Announcements', desc: 'Stay updated with the latest EduGrowth platform news.', enabled: false },
      ],

      security: {
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
        errorMsg: '',
      },

      navItems: [
        { label: 'Dashboard', path: '/tutor', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>' },
        { label: 'My Subjects', path: '/tutor/subjects', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/></svg>' },
        { label: 'Lessons', path: '/tutor/lessons', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>' },
        { label: 'Discussions', path: '/tutor/discussions', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' },
        { label: 'Profile', path: '/tutor/profile', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>' },
        { label: 'Settings', path: '/tutor/settings', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/></svg>' },
      ],

      tabs: [
        { key: 'account', label: 'Account', icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>' },
        { key: 'notifications', label: 'Notifications', icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>' },
        { key: 'security', label: 'Security', icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>' },
        { key: 'billing', label: 'Billing', icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>' },
      ],
    };
  },
  computed: {
    passwordStrengthText() {
      const len = this.security.newPassword.length;
      if (len === 0) return '';
      if (len < 6) return 'Weak';
      if (len <= 10) return 'Fair';
      return 'Strong';
    },
    passwordStrengthClass() {
      const t = this.passwordStrengthText;
      if (t === 'Weak') return 'pw-weak';
      if (t === 'Fair') return 'pw-fair';
      return 'pw-strong';
    },
    passwordStrengthWidth() {
      const t = this.passwordStrengthText;
      if (t === 'Weak') return '33%';
      if (t === 'Fair') return '66%';
      return '100%';
    },
  },
  methods: {
    onAvatarChange(e) {
      const file = e.target.files[0];
      if (file) this.avatarPreview = URL.createObjectURL(file);
    },
    addSubject() {
      const val = this.newSubject.trim();
      if (val && !this.form.coreSubjects.includes(val)) {
        this.form.coreSubjects.push(val);
      }
      this.newSubject = '';
    },
    removeSubject(idx) {
      this.form.coreSubjects.splice(idx, 1);
    },
    addQualification() {
      this.form.qualifications.push({ degree: '', institution: '', year: '' });
    },
    removeQualification(idx) {
      this.form.qualifications.splice(idx, 1);
    },
    handleSave() {
      if (this.avatarPreview) {
        this.form.avatarUrl = this.avatarPreview;
        this.avatarPreview = null;
      }
      this.savedToast = true;
      setTimeout(() => { this.savedToast = false; }, 2000);
    },
    handleUpdatePassword() {
      this.security.errorMsg = '';
      if (!this.security.currentPassword) {
        this.security.errorMsg = 'Please enter your current password.';
        return;
      }
      if (!this.security.newPassword) {
        this.security.errorMsg = 'Please enter a new password.';
        return;
      }
      if (this.security.newPassword !== this.security.confirmPassword) {
        this.security.errorMsg = 'New password and confirmation do not match.';
        return;
      }
      this.security.currentPassword = '';
      this.security.newPassword = '';
      this.security.confirmPassword = '';
      this.savedToast = true;
      setTimeout(() => { this.savedToast = false; }, 2000);
    },
    checkPasswordStrength() {
      // computed handles display, nothing extra needed
    },
    alert(msg) {
      window.alert(msg);
    },
  },
};
</script>

<style src="./TutorSettings.css" scoped></style>

<style scoped>
/* ── Additional Settings Styles ───────────────── */

.card-sub {
  font-size: 13.5px;
  color: #6B7280;
  margin-top: -14px;
  margin-bottom: 20px;
}

/* Section divider within a card */
.st-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 18px;
  border-top: 1px solid #F3F4F6;
}

.st-section:first-child {
  border-top: none;
  padding-top: 0;
}

.st-section-label {
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: 0.6px;
  color: #9CA3AF;
  text-transform: uppercase;
  margin-bottom: 2px;
}

/* Avatar in settings */
.st-avatar-row {
  display: flex;
  align-items: center;
  gap: 18px;
}

.st-avatar-wrap {
  position: relative;
  width: 88px;
  height: 88px;
  border-radius: 50%;
  overflow: hidden;
  cursor: pointer;
  flex-shrink: 0;
  border: 3px solid #E5E7EB;
}

.st-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.st-avatar-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s;
}

.st-avatar-wrap:hover .st-avatar-overlay { opacity: 1; }

.st-avatar-hint {
  font-size: 12.5px;
  color: #6B7280;
  line-height: 1.55;
}

/* Form fields */
.sf-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.sf-label {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.sf-counter {
  font-size: 12px;
  font-weight: 400;
  color: #9CA3AF;
}

.sf-input {
  width: 100%;
  padding: 9px 13px;
  border: 1.5px solid #D1D5DB;
  border-radius: 8px;
  font-size: 14px;
  color: #111827;
  font-family: inherit;
  outline: none;
  background: #fff;
  transition: border-color 0.13s, box-shadow 0.13s;
}

.sf-input:focus {
  border-color: #2563EB;
  box-shadow: 0 0 0 3px rgba(37,99,235,0.08);
}

.sf-textarea {
  width: 100%;
  padding: 10px 13px;
  border: 1.5px solid #D1D5DB;
  border-radius: 8px;
  font-size: 14px;
  color: #111827;
  font-family: inherit;
  outline: none;
  resize: vertical;
  line-height: 1.65;
  background: #fff;
  transition: border-color 0.13s, box-shadow 0.13s;
}

.sf-textarea:focus {
  border-color: #2563EB;
  box-shadow: 0 0 0 3px rgba(37,99,235,0.08);
}

.sf-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.sf-grid-3 {
  display: grid;
  grid-template-columns: 2fr 2fr 1fr;
  gap: 12px;
}

/* Chips */
.st-chips-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 30px;
}

.st-chip {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  background: #EFF6FF;
  color: #2563EB;
  border: 1px solid #BFDBFE;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
}

.st-chip-remove {
  background: none;
  border: none;
  color: #93C5FD;
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  padding: 0;
  font-family: inherit;
  transition: color 0.13s;
}

.st-chip-remove:hover { color: #2563EB; }

.st-add-chip-row {
  display: flex;
  gap: 10px;
}

.st-add-btn {
  padding: 9px 18px;
  background: #2563EB;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  white-space: nowrap;
  transition: background 0.13s;
}

.st-add-btn:hover { background: #1D4ED8; }

/* Qualification rows */
.st-qual-row {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  padding-bottom: 12px;
  border-bottom: 1px dashed #E5E7EB;
}

.st-qual-row:last-of-type { border-bottom: none; padding-bottom: 0; }

.st-qual-row .sf-grid-3 { flex: 1; }

.st-qual-delete {
  flex-shrink: 0;
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #FEF2F2;
  border: 1.5px solid #FECACA;
  border-radius: 8px;
  color: #EF4444;
  cursor: pointer;
  transition: background 0.13s;
}

.st-qual-delete:hover { background: #FEE2E2; }

.st-add-qual-btn {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 14px;
  background: transparent;
  border: 1.5px dashed #D1D5DB;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  color: #6B7280;
  cursor: pointer;
  font-family: inherit;
  align-self: flex-start;
  margin-top: 6px;
  transition: border-color 0.13s, color 0.13s;
}

.st-add-qual-btn:hover { border-color: #2563EB; color: #2563EB; }

/* Contact phone override */
.contact-phone-input {
  margin-top: 6px;
}

/* Notification toggles */
.notif-list {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.notif-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 0;
  border-bottom: 1px solid #F3F4F6;
}

.notif-row:last-child { border-bottom: none; }

.notif-info { flex: 1; }

.notif-label {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
}

.notif-desc {
  font-size: 13px;
  color: #6B7280;
  margin-top: 2px;
}

/* Toggle */
.qz-toggle-wrap {
  position: relative;
  flex-shrink: 0;
  margin-left: 24px;
}

.qz-toggle {
  appearance: none;
  -webkit-appearance: none;
  width: 44px;
  height: 24px;
  cursor: pointer;
  position: relative;
  outline: none;
}

.qz-toggle-track {
  position: absolute;
  top: 0;
  left: 0;
  width: 44px;
  height: 24px;
  background: #D1D5DB;
  border-radius: 12px;
  transition: background 0.2s;
  pointer-events: none;
}

.qz-toggle-track::after {
  content: '';
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0,0,0,0.15);
  transition: transform 0.2s;
}

.qz-toggle:checked + .qz-toggle-track {
  background: #2563EB;
}

.qz-toggle:checked + .qz-toggle-track::after {
  transform: translateX(20px);
}

/* Password strength */
.pw-strength-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 4px;
}

.pw-strength-bar {
  flex: 1;
  height: 5px;
  background: #E5E7EB;
  border-radius: 3px;
  overflow: hidden;
}

.pw-strength-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.3s, background 0.3s;
}

.pw-weak  { background: #EF4444; color: #EF4444; }
.pw-fair  { background: #F59E0B; color: #F59E0B; }
.pw-strong { background: #10B981; color: #10B981; }

.pw-strength-label {
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.pw-error-msg {
  font-size: 13px;
  color: #EF4444;
  font-weight: 500;
  padding: 8px 12px;
  background: #FEF2F2;
  border: 1px solid #FECACA;
  border-radius: 7px;
}

/* Billing */
.billing-plan-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
}

.billing-plan-info {
  display: flex;
  align-items: center;
  gap: 18px;
}

.billing-plan-badge {
  padding: 6px 16px;
  background: linear-gradient(135deg, #2563EB, #7C3AED);
  color: #fff;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
}

.billing-plan-price {
  font-size: 22px;
  font-weight: 800;
  color: #111827;
  letter-spacing: -0.5px;
}

.billing-plan-period {
  font-size: 14px;
  font-weight: 400;
  color: #6B7280;
}

.billing-plan-renew {
  font-size: 13px;
  color: #6B7280;
  margin-top: 2px;
}

.billing-payment-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
}

.billing-card-display {
  display: flex;
  align-items: center;
  gap: 14px;
}

.billing-card-icon {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  background: #EFF6FF;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1.5px solid #BFDBFE;
}

.billing-card-number {
  font-size: 15px;
  font-weight: 700;
  color: #111827;
  letter-spacing: 1px;
}

.billing-card-expiry {
  font-size: 12.5px;
  color: #6B7280;
  margin-top: 2px;
}

/* btn-outline used in billing */
.btn-outline {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 9px 18px;
  background: #fff;
  color: #374151;
  border: 1.5px solid #E5E7EB;
  border-radius: 9px;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  transition: border-color 0.13s, color 0.13s;
}

.btn-outline:hover {
  border-color: #2563EB;
  color: #2563EB;
}

/* Toast */
.saved-toast {
  position: fixed;
  bottom: 28px;
  right: 28px;
  background: #10B981;
  color: #fff;
  padding: 12px 24px;
  border-radius: 30px;
  font-size: 14px;
  font-weight: 700;
  box-shadow: 0 4px 18px rgba(16,185,129,0.35);
  z-index: 9999;
  animation: slideUp 0.25s ease;
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}
</style>
