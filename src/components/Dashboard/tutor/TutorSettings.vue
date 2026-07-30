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
          <div class="user-chip" @click="$router.push('/tutor/dashboard')" style="cursor: pointer;">
            <img :src="form.avatarUrl || 'https://i.pravatar.cc/120?img=11'" :alt="form.name" class="user-chip-avatar" />
            <div class="user-chip-info">
              <p class="user-chip-name">{{ form.name }}</p>
              <p class="user-chip-role">Tutor</p>
            </div>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
          </div>
        </div>
      </header>

      <!-- Page Content -->
      <div class="page-content">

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

        <div class="page-header">
          <h2 class="page-title">Settings</h2>
          <p class="page-sub">Manage your account preferences, security, and notification settings.</p>
        </div>

        <div class="settings-layout">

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
                    <template v-if="avatarPreview || form.avatarUrl">
                      <img :src="avatarPreview || form.avatarUrl" alt="avatar" class="st-avatar-img" />
                    </template>
                    <template v-else>
                      <div class="st-avatar-placeholder">
                        <span>{{ avatarInitials }}</span>
                      </div>
                    </template>
                  </div>
                    <input type="file" ref="avatarInput" accept="image/*" style="display:none" @change="onAvatarChange" />
                    <p class="st-avatar-hint">Click to upload. JPG, PNG, max 5 MB.</p>
                  </div>
                </div>

                <!-- Display Name -->
                <div class="st-section">
                  <div class="sf-group">
                    <label class="sf-label">Tittle</label>
                    <input v-model="form.title" type="text" class="sf-input" placeholder="Mr/Mrs/Dr" />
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



                <!-- Core Subjects (Courses) - CREATE -->
                <div class="st-section">
                  <p class="st-section-label">🎓 Your Core Teaching Subjects</p>
                  <p style="font-size: 13px; color: #6B7280; margin-bottom: 14px;">Add your core teaching subjects. You can add details like type, description, and pricing in the "My Subjects" section.</p>
                  
                  <!-- Display existing courses -->
                  <div v-if="form.coreSubjectIds.length > 0" class="st-courses-list">
                    <div v-for="(subjectId, idx) in form.coreSubjectIds" :key="idx" class="st-course-item">
                      <div class="st-course-info">
                        <p class="st-course-name">{{ getCourseNameById(subjectId) }}</p>
                      </div>
                      <button 
                        type="button"
                        @click="removeCoreSubject(idx)" 
                        class="st-course-remove"
                        title="Remove this subject"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                  
                  <!-- Add new course -->
                  <div class="st-add-course-section">
                    <div class="st-add-course-form">
                      <div class="st-add-course-input-row">
                        <div class="sf-group" style="flex: 1; margin-bottom: 0;">
                          <label class="sf-label">Subject Name</label>
                          <input 
                            v-model="newCourseData.title" 
                            type="text" 
                            class="sf-input" 
                            placeholder="e.g. Mathematics, Physics, English"
                            @keyup.enter="addCoreSubject"
                          />
                        </div>
                        <button 
                          type="button"
                          @click="addCoreSubject" 
                          class="st-add-course-btn"
                          :disabled="!newCourseData.title.trim()"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Qualifications -->
                <div class="st-section">
                  <p class="st-section-label">Qualifications (Text Only)</p>
                  <p style="font-size: 13px; color: #6B7280; margin-bottom: 10px;">For document verification with certificates, go to the <strong>Documents</strong> tab.</p>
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
                    <!-- <button class="contact-action-btn" @click="alert('Email change is not available yet.')">Change</button> -->
                  </div>
                  <div class="contact-item">
                    <p class="contact-label">Phone Number</p>
                    <input v-model="form.phone" type="text" class="sf-input contact-phone-input" placeholder="enter your phone number" />
                  </div>
                </div>


                <div class="save-row">
                <button class="save-btn" @click="handleSave">Save Changes</button>
              </div>
              </div>
              <!-- <button>save button</button> -->

              <!-- Save -->
              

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
                  <p class="security-desc">For your security, we require you to enter your current password before setting a new one.</p>
                </div>

                <div class="save-row">
                  <button class="save-btn" @click="openPasswordModal">Change Password</button>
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

            <!-- ═══════════ DOCUMENTS TAB ═══════════ -->
            <template v-else-if="activeTab === 'documents'">
              
              <!-- Verification Status Card -->
              <div class="settings-card">
                <h3 class="card-heading">📋 Verification Status</h3>
                <div :class="['verification-status-banner', verificationClass]">
                  <div class="status-info">
                    <p class="status-title">{{ verificationTitle }}</p>
                    <p class="status-desc">{{ verificationDesc }}</p>
                  </div>
                  <div class="status-progress">
                    <span class="progress-count">{{ verifiedCount }}/2</span>
                    <span class="progress-label">Approved</span>
                  </div>
                </div>
              </div>

              <!-- Document Upload Section -->
              <div class="settings-card">
                <h3 class="card-heading">Upload Verification Documents</h3>
                <p class="card-sub">Upload at least 2 documents (SSCE, NCE, Degree, or Other) to verify your tutor account and unlock all features</p>
                
                <div class="doc-upload-grid">
                  <div
                    v-for="type in docTypes"
                    :key="type"
                    class="doc-upload-card"
                    :class="{ 'has-doc': getDocumentStatus(type) }"
                    @click="selectDocType(type)"
                  >
                    <p class="doc-upload-label">{{ type }}</p>
                    <div v-if="getDocumentStatus(type)" 
                         :class="['doc-status-badge', getDocumentStatus(type).toLowerCase()]">
                      {{ capitalizeStatus(getDocumentStatus(type)) }}
                    </div>
                    <div v-else class="doc-status-badge empty">
                      Add
                    </div>
                  </div>
                </div>
              </div>

              <!-- Documents List -->
              <div class="settings-card">
                <h3 class="card-heading">📁 Your Documents</h3>
                
                <div v-if="documents.length === 0" class="empty-state">
                  <p>✏️ No documents uploaded yet.</p>
                  <p style="font-size: 12px; margin-top: 8px;">Click on a document type above to start uploading your credentials.</p>
                </div>
                
                <div v-else class="doc-list">
                  <div v-for="doc in documents" :key="doc.id" class="doc-list-item">
                    <div class="doc-item-left">
                      <div class="doc-item-type">{{ doc.document_type }}</div>
                      <div class="doc-item-details">
                        <p class="doc-item-filename">{{ doc.original_filename || 'Document' }}</p>
                        <p class="doc-item-date">Uploaded on {{ formatDate(doc.created_at) }}</p>
                      </div>
                    </div>
                    
                    <div class="doc-item-center">
                      <span :class="['doc-status-badge', doc.status.toLowerCase()]">
                        {{ capitalizeStatus(doc.status) }}
                      </span>
                      <div v-if="doc.status === 'rejected' && doc.admin_notes" class="doc-rejection-info">
                        <p class="rejection-reason">Admin Note: {{ doc.admin_notes }}</p>
                      </div>
                    </div>

                    <div class="doc-item-actions">
                      <button v-if="doc.status === 'approved'" 
                              @click="downloadDocument(doc)" 
                              class="action-btn primary" 
                              title="Download approved document">
                         Download
                      </button>
                      <button v-else-if="doc.status === 'pending'" 
                              @click="deleteDocument(doc.id)" 
                              class="action-btn danger"
                              title="Delete pending document">
                         Delete
                      </button>
                      <button v-else-if="doc.status === 'rejected'" 
                              @click="selectDocType(doc.document_type)" 
                              class="action-btn warning"
                              title="Reupload rejected document">
                       Reupload
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Submit Button Row -->
                <div v-if="documents.length > 0" class="save-row">
                  <button 
                    class="save-btn" 
                    @click="handleSubmitDocuments"
                    :disabled="submittingDocuments || pendingDocumentsCount === 0"
                    title="Save all pending documents to the database"
                  >
                    {{ submittingDocuments ? '⏳ Submitting...' : `📤 Submit Documents (${pendingDocumentsCount})` }}
                  </button>
                </div>
              </div>

              <!-- File Upload Modal -->
              <div v-if="showUploadModal" class="modal-overlay" @click.self="closeUploadModal">
                <div class="modal-content" @click.stop>
                  <div class="modal-header">
                    <h4>Upload {{ selectedDocType }}</h4>
                    <button class="modal-close" @click="closeUploadModal">✕</button>
                  </div>
                  
                  <div v-if="uploadError" class="error-alert">
                    ⚠️ {{ uploadError }}
                  </div>

                  <div class="upload-area" 
                       @drop.prevent="handleDrop"
                       @dragover.prevent="$event.target.style.opacity = '0.5'"
                       @dragleave.prevent="$event.target.style.opacity = '1'"
                       @click="$refs.fileInput.click()">
                    <svg class="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
                    </svg>
                    <p class="upload-text">Drag & drop your file here</p>
                    <p class="upload-or">or click to browse</p>
                    <p class="upload-hint">Supported: PDF, JPG, PNG (Max 10MB)</p>
                  </div>

                  <input 
                    ref="fileInput" 
                    type="file" 
                    hidden 
                    @change="handleFileSelect" 
                    accept=".pdf,.jpg,.jpeg,.png"
                  />

                  <div v-if="selectedFile" class="selected-file-info">
                    <p class="file-name">📄 {{ selectedFile.name }}</p>
                    <p class="file-size">{{ (selectedFile.size / 1024 / 1024).toFixed(2) }} MB</p>
                  </div>

                  <div v-if="uploadProgress > 0 && uploadProgress < 100" class="progress-bar">
                    <div class="progress-fill" :style="{width: uploadProgress + '%'}"></div>
                    <span class="progress-text">{{ uploadProgress }}%</span>
                  </div>

                  <div class="modal-actions">
                    <button @click="closeUploadModal" class="btn-cancel" :disabled="uploading">Cancel</button>
                    <button @click="uploadDocument" :disabled="!selectedFile || uploading" class="btn-upload">
                      {{ uploading ? '⏳ Uploading...' : '📤 Upload' }}
                    </button>
                  </div>
                </div>
              </div>

              <!-- Success Toast -->
              <transition name="fade">
                <div v-if="successMessage" class="success-toast">
                  ✓ {{ successMessage }}
                </div>
              </transition>

            </template>

          </div><!-- end settings-panels -->
        </div><!-- end settings-layout -->
      </div><!-- end page-content -->
    </div><!-- end main-wrap -->

    <!-- Toast -->
    <div v-if="savedToast" class="saved-toast">✓ Saved successfully</div>

    <!-- Change Password Modal -->
    <ChangePasswordModal 
      :isOpen="showPasswordModal" 
      @close="showPasswordModal = false"
      @success="onPasswordChangeSuccess"
    />

  </div><!-- end app-layout -->
</template>

<script>
import ChangePasswordModal from '../../modals/ChangePasswordModal.vue'
import * as tutorProfileService from '../../../services/tutorprofileservice.js'
import api from '../../../axios.js'
import { normalizeAvatarUrl, extractAvatarUrl } from '../../../utils/urlHelpers.js'

export default {
  name: 'TutorSettings',
  components: {
    ChangePasswordModal,
  },
  data() {
    return {
      activeTab: 'account',
      savedToast: false,
      showPasswordModal: false,
      avatarPreview: null,
      // Document-related data
      documents: [],
      // Courses data
      availableCourses: [],
      loadingCourses: false,
      newCourseData: {
        title: '',
      },
      loading: false,
      loadingError: '',
      uploading: false,
      uploadProgress: 0,
      uploadError: '',
      successMessage: '',
      showUploadModal: false,
      selectedDocType: null,
      selectedFile: null,
      docTypes: ['SSCE', 'NCE', 'Degree', 'Other'],
      isLoadingProfile: false,
      isLoadingNotifications: false,
      submittingDocuments: false,

      form: {
        avatarUrl: null,
        displayName: '',
        firstName: '',
        lastName: '',
        title: '',
        location: '',
        biography: '',
        email: '',
        phone: '',
        coreSubjectIds: [], // IDs of selected courses
        qualifications: [],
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
    
        { label: 'Settings', path: '/tutor/settings', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/></svg>' },
      ],

      tabs: [
        { key: 'account', label: 'Account', icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>' },
        { key: 'documents', label: 'Documents', icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="13" x2="12" y2="19"/><line x1="9" y1="16" x2="15" y2="16"/></svg>' },
        { key: 'notifications', label: 'Notifications', icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>' },
        { key: 'security', label: 'Security', icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>' },
        { key: 'billing', label: 'Billing', icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>' },
      ],
    };
  },
  computed: {
    avatarInitials() {
      const name = `${this.form.firstName || ''} ${this.form.lastName || ''}`.trim() || this.form.displayName || ''
      const parts = name.split(/\s+/).filter(Boolean)
      if (parts.length >= 2) {
        return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase()
      }
      if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase()
      }
      return 'TU'
    },
    verifiedCount() {
      return this.documents.filter(d => d.status === 'approved').length;
    },
    isVerified() {
      return this.verifiedCount >= 2;
    },
    verificationClass() {
      return this.isVerified ? 'verified' : 'pending';
    },
    statusIcon() {
      return this.isVerified ? '✓' : '⏱';
    },
    verificationTitle() {
      return this.isVerified ? 'Profile Verified' : 'Verification Pending';
    },
    verificationDesc() {
      if (this.isVerified) {
        return 'Your profile has been verified. You can now create and manage courses.';
      }
      return `Submit at least ${2 - this.verifiedCount} more document(s) to complete verification.`;
    },
    pendingDocumentsCount() {
      return this.documents.filter(d => d.status === 'pending').length;
    },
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
    openPasswordModal() {
      this.showPasswordModal = true;
    },
    onPasswordChangeSuccess() {
      this.savedToast = true;
      setTimeout(() => { this.savedToast = false; }, 2000);
    },
    onAvatarChange(e) {
      const file = e.target.files[0];
      if (file) {
        this.avatarPreview = URL.createObjectURL(file);
        // Keep the file reference for later upload
        this.$refs.avatarInput._file = file;
      }
    },

    addQualification() {
      this.form.qualifications.push({ degree: '', institution: '', year: '' });
    },
    removeQualification(idx) {
      this.form.qualifications.splice(idx, 1);
    },
    // ── Core Subject Creation Methods ──
    async addCoreSubject() {
      if (!this.newCourseData.title.trim()) {
        alert('Please enter a subject name');
        return;
      }

      try {
        // Create course via API with required fields
        const courseData = {
          title: this.newCourseData.title.trim(),
          description: this.newCourseData.title.trim(),  // Use title as default description
          type: 'free',     // Default to free - can be changed in My Subjects
        };

        console.log('[TutorSettings] Creating course:', courseData);
        const response = await api.post('/tutor/courses', courseData);
        
        if (response.data && response.data.data) {
          const newCourse = response.data.data;
          const courseId = newCourse.id || newCourse.course_id;
          
          // Add to local availableCourses list for display
          this.availableCourses.push({
            id: courseId,
            title: newCourse.title || this.newCourseData.title,
          });
          
          // Add to core subjects list
          this.form.coreSubjectIds.push(courseId);
          
          // Reset form
          this.newCourseData = {
            title: '',
          };
          
          console.log('[TutorSettings] Course created and added to core subjects:', courseId);
        }
      } catch (error) {
        console.error('[TutorSettings] Error creating course:', error);
        alert('Failed to create subject: ' + (error?.response?.data?.message || error?.message));
      }
    },
    removeCoreSubject(idx) {
      this.form.coreSubjectIds.splice(idx, 1);
    },
    getCourseNameById(courseId) {
      const course = this.availableCourses.find(c => c.id === courseId);
      return course ? (course.title || course.name) : `Subject #${courseId}`;
    },
    handleSave() {
      // Don't save the preview URL - let saveTutorProfile handle the upload
      // if (this.avatarPreview) {
      //   this.form.avatarUrl = this.avatarPreview;
      //   this.avatarPreview = null;
      // }
      // Save to backend - which will handle avatar upload if needed
      this.saveTutorProfile();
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
    // Document Methods
    selectDocType(type) {
      this.selectedDocType = type;
      this.showUploadModal = true;
      this.uploadError = '';
      this.selectedFile = null;
      this.uploadProgress = 0;
    },
    closeUploadModal() {
      this.showUploadModal = false;
      this.selectedFile = null;
      this.uploadProgress = 0;
      this.uploadError = '';
    },
    handleFileSelect(e) {
      const file = e.target.files[0];
      if (file) {
        this.uploadError = '';
        this.selectedFile = file;
      }
    },
    handleDrop(e) {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file) {
        this.uploadError = '';
        this.selectedFile = file;
      }
    },
    async uploadDocument() {
      if (!this.selectedFile || !this.selectedDocType) {
        this.uploadError = 'Please select a file and document type';
        return;
      }

      this.uploading = true;
      this.uploadError = '';

      try {
        // Create FormData for file upload
        const formData = new FormData();
        formData.append('document_type', this.selectedDocType);
        formData.append('document_name', this.selectedFile.name);
        formData.append('file', this.selectedFile);
        
        console.log('[TutorSettings] Uploading document:');
        console.log('- document_type:', this.selectedDocType);
        console.log('- document_name:', this.selectedFile.name);
        console.log('- file:', this.selectedFile.name, this.selectedFile.type, this.selectedFile.size);
        
        const result = await tutorProfileService.uploadDocument(formData);
        
        if (result.success) {
          this.successMessage = 'Document uploaded successfully!';
          
          // Add the uploaded document to the list
          this.documents.push({
            id: result.data.id || Date.now(),
            document_type: this.selectedDocType,
            original_filename: this.selectedFile.name,
            status: result.data.status || 'pending',
            created_at: result.data.created_at || new Date().toISOString(),
            admin_notes: result.data.admin_notes || '',
          });
          
          this.closeUploadModal();
          setTimeout(() => {
            this.successMessage = '';
          }, 3000);
        } else {
          this.uploadError = result.error || 'Upload failed. Please try again.';
        }
      } catch (error) {
        this.uploadError = 'Upload failed. Please try again.';
        console.error('[TutorSettings] Upload error:', error);
      } finally {
        this.uploading = false;
      }
    },
    async downloadDocument(doc) {
      // Implement download logic
      window.alert('Download functionality will be implemented with backend integration');
    },
    async deleteDocument(docId) {
      if (!confirm('Are you sure you want to delete this document?')) {
        return;
      }
      
      // Call backend to delete
      const result = await tutorProfileService.deleteDocument(docId);
      
      if (result.success) {
        this.documents = this.documents.filter(d => d.id !== docId);
        this.successMessage = 'Document deleted successfully';
        setTimeout(() => {
          this.successMessage = '';
        }, 3000);
      } else {
        this.loadingError = result.error || 'Failed to delete document';
      }
    },
    async handleSubmitDocuments() {
      const pendingDocs = this.documents.filter(d => d.status === 'pending');
      
      if (pendingDocs.length === 0) {
        this.loadingError = 'No pending documents to submit';
        return;
      }

      this.submittingDocuments = true;
      this.loadingError = '';

      try {
        // Submit pending documents to backend
        const docIds = pendingDocs.map(d => d.id);
        const result = await tutorProfileService.submitDocuments(docIds);
        
        if (result.success) {
          this.successMessage = 'Documents submitted successfully for review!';
          
          // Update document statuses to 'submitted' or reload
          pendingDocs.forEach(doc => {
            doc.status = 'submitted';
          });
          
          // Notify other components to refresh verification status
          window.dispatchEvent(new CustomEvent('refresh-verification'));
          
          setTimeout(() => {
            this.successMessage = '';
          }, 3000);
          
          console.log('[TutorSettings] Documents submitted:', result.message);
        } else {
          this.loadingError = result.error || 'Failed to submit documents';
          console.error('[TutorSettings] Submit error:', result.error);
        }
      } catch (error) {
        this.loadingError = 'An error occurred while submitting documents';
        console.error('[TutorSettings] Submit error:', error);
      } finally {
        this.submittingDocuments = false;
      }
    },
    getDocumentStatus(type) {
      const doc = this.documents.find(d => d.document_type === type);
      return doc ? doc.status : null;
    },
    getDocumentTypeIcon(type) {
      const icons = {
        SSCE: '📜',
        NCE: '🎓',
        Degree: '🏆',
        Other: '📄',
      };
      return icons[type] || '📄';
    },
    formatDate(dateString) {
      const options = { year: 'numeric', month: 'short', day: 'numeric' };
      return new Date(dateString).toLocaleDateString(undefined, options);
    },
    capitalizeStatus(status) {
      if (!status) return '';
      const labels = {
        pending: 'Pending Review',
        approved: 'Approved',
        rejected: 'Rejected',
      };
      return labels[status] || status.charAt(0).toUpperCase() + status.slice(1);
    },
    async loadTutorProfile() {
      this.isLoadingProfile = true;
      this.loadingError = '';
      try {
        const result = await tutorProfileService.getTutorProfile();
        if (result.success && result.data) {
          // Map backend data to form
          const data = result.data;
          const user = data.user || data;
          
          // Avatar: prioritize avatar_url, then fall back to default
          // The avatar_url is the full path built by the backend from the avatar column
          this.form.avatarUrl = extractAvatarUrl(user) || this.form.avatarUrl;
          this.form.displayName = user.name || this.form.displayName;
          this.form.firstName = user.first_name || this.form.firstName;
          this.form.lastName = user.last_name || this.form.lastName;
          this.form.title = user.title || this.form.title;
          this.form.location = user.location || this.form.location;
          this.form.biography = user.biography || this.form.biography;
          this.form.email = user.email || this.form.email;
          this.form.phone = user.phone || this.form.phone;
          
          console.log('[TutorSettings] Loaded avatar URL:', this.form.avatarUrl);
          
          // Load core subject IDs (selected courses)
          // Initialize as empty array if null/undefined
          if (user.core_subject_ids && Array.isArray(user.core_subject_ids)) {
            this.form.coreSubjectIds = user.core_subject_ids;
          } else if (user.core_subjects && Array.isArray(user.core_subjects)) {
            this.form.coreSubjectIds = user.core_subjects;
          } else {
            // Initialize empty array in backend on first save
            this.form.coreSubjectIds = [];
          }
          
          // Map qualifications
          if (data.qualifications && Array.isArray(data.qualifications)) {
            this.form.qualifications = data.qualifications.map(q => ({
              degree: q.degree || '',
              institution: q.institution || '',
              year: q.year || '',
            }));
          }
          
          console.log('[TutorSettings] Profile loaded successfully. Core subjects:', this.form.coreSubjectIds);
        } else {
          this.loadingError = result.error || 'Failed to load profile';
          console.error('[TutorSettings] Failed to load profile:', result.error);
        }
      } catch (error) {
        this.loadingError = 'An error occurred while loading your profile';
        console.error('[TutorSettings] Error loading profile:', error);
      } finally {
        this.isLoadingProfile = false;
      }
    },
    async loadQualifications() {
      try {
        const result = await tutorProfileService.getTutorQualifications();
        if (result.success && result.data) {
          // Map backend qualifications to form
          this.form.qualifications = result.data.map(q => ({
            degree: q.degree || q.title || '',
            institution: q.institution || '',
            year: q.year || q.graduation_year || '',
          }));
          console.log('[TutorSettings] Qualifications loaded successfully');
        }
      } catch (error) {
        console.error('[TutorSettings] Error loading qualifications:', error);
      }
    },
    async loadNotifications() {
      this.isLoadingNotifications = true;
      try {
        const result = await tutorProfileService.getTutorNotifications();
        if (result.success && result.data) {
          // Map backend notifications to form
          this.notifications = result.data.map(n => ({
            key: n.key || n.id,
            label: n.label || n.name || '',
            desc: n.desc || n.description || '',
            enabled: n.enabled || n.is_enabled || false,
          }));
          console.log('[TutorSettings] Notifications loaded successfully');
        }
      } catch (error) {
        console.error('[TutorSettings] Error loading notifications:', error);
      } finally {
        this.isLoadingNotifications = false;
      }
    },
    async loadDocuments() {
      try {
        const result = await tutorProfileService.getTutorDocuments();
        if (result.success && result.data) {
          // Map backend documents to form
          this.documents = Array.isArray(result.data) ? result.data : [];
          console.log('[TutorSettings] Documents loaded successfully:', this.documents);
        }
      } catch (error) {
        console.error('[TutorSettings] Error loading documents:', error);
      }
    },
    async loadAvailableCourses() {
      this.loadingCourses = true;
      try {
        // Load courses for the tutor to populate the dropdown/list
        const result = await tutorProfileService.getTutorCourses?.() || { success: false };
        
        // Alternative approach: fetch via api if service method doesn't exist
        if (!result.success) {
          try {
            const response = await api.get('/tutor/my-courses');
            if (response.data && response.data.data) {
              this.availableCourses = Array.isArray(response.data.data) ? response.data.data : [];
              console.log('[TutorSettings] Available courses loaded:', this.availableCourses);
            }
          } catch (apiError) {
            console.warn('[TutorSettings] Could not load courses:', apiError);
            this.availableCourses = [];
          }
        } else {
          this.availableCourses = Array.isArray(result.data) ? result.data : [];
        }
      } catch (error) {
        console.error('[TutorSettings] Error loading available courses:', error);
        this.availableCourses = [];
      } finally {
        this.loadingCourses = false;
      }
    },
    async saveTutorProfile() {
      this.isLoadingProfile = true;
      this.loadingError = '';
      try {
        // 1. Upload avatar if changed
        if (this.avatarPreview) {
          const fileInput = this.$refs.avatarInput;
          if (fileInput && fileInput.files && fileInput.files[0]) {
            const avatarFormData = new FormData();
            avatarFormData.append('avatar', fileInput.files[0]);
            
            console.log('[TutorSettings] Uploading avatar file:', fileInput.files[0].name);
            const avatarResult = await tutorProfileService.uploadAvatar(avatarFormData);
            
            if (!avatarResult.success) {
              this.loadingError = avatarResult.error || 'Failed to upload avatar';
              this.isLoadingProfile = false;
              return;
            }
            
            // Get the avatar URL from response and normalize it
            const avatarUrl = normalizeAvatarUrl(avatarResult.avatar_url || avatarResult.data?.avatar_url);
            if (avatarUrl) {
              this.form.avatarUrl = avatarUrl;
              console.log('[TutorSettings] Avatar uploaded successfully:', avatarUrl);
            }
            this.avatarPreview = null;
          }
        }

        // 2. Save basic profile information with all fields
        // Always include core_subject_ids (empty array if no subjects added)
        const profileData = {
          first_name: this.form.firstName,
          last_name: this.form.lastName,
          title: this.form.title,
          location: this.form.location,
          biography: this.form.biography,
          phone: this.form.phone,
          core_subject_ids: this.form.coreSubjectIds || [], // Always send, even if empty
        };

        console.log('[TutorSettings] Saving profile data:', profileData);
        const result = await tutorProfileService.updateTutorProfile(profileData);
        
        if (!result.success) {
          this.loadingError = result.error || 'Failed to save profile';
          this.isLoadingProfile = false;
          return;
        }

        console.log('[TutorSettings] Profile saved successfully with core subjects:', this.form.coreSubjectIds);

        // 3. Save qualifications
        if (this.form.qualifications && this.form.qualifications.length > 0) {
          console.log('[TutorSettings] Saving qualifications:', this.form.qualifications);
          const qualsResult = await tutorProfileService.updateQualifications(this.form.qualifications);
          if (!qualsResult.success) {
            console.warn('[TutorSettings] Failed to save qualifications:', qualsResult.error);
            // Don't fail completely, just warn
          } else {
            console.log('[TutorSettings] Qualifications saved successfully');
          }
        }

        // 4. Reload profile to get updated avatar URL from DB
        console.log('[TutorSettings] Reloading profile to refresh avatar URL...');
        await this.loadTutorProfile();

        this.savedToast = true;
        setTimeout(() => { this.savedToast = false; }, 2000);
        console.log('[TutorSettings] All profile data saved successfully');
        
        // Notify other components to refresh verification status
        window.dispatchEvent(new CustomEvent('refresh-verification'));
      } catch (error) {
        this.loadingError = 'An error occurred while saving your profile';
        console.error('[TutorSettings] Error saving profile:', error);
      } finally {
        this.isLoadingProfile = false;
      }
    },
    async saveNotifications() {
      this.isLoadingNotifications = true;
      try {
        const notificationData = this.notifications.map(n => ({
          key: n.key,
          enabled: n.enabled,
        }));

        const result = await tutorProfileService.updateTutorNotifications(notificationData);
        if (result.success) {
          this.savedToast = true;
          setTimeout(() => { this.savedToast = false; }, 2000);
          console.log('[TutorSettings] Notifications saved successfully');
        } else {
          this.loadingError = result.error || 'Failed to save notification settings';
          console.error('[TutorSettings] Failed to save notifications:', result.error);
        }
      } catch (error) {
        this.loadingError = 'An error occurred while saving notification settings';
        console.error('[TutorSettings] Error saving notifications:', error);
      } finally {
        this.isLoadingNotifications = false;
      }
    },
  },
  mounted() {
    // Load all data when component mounts
    console.log('[TutorSettings] Component mounted, loading data...');
    this.loadTutorProfile();
    this.loadQualifications();
    this.loadNotifications();
    this.loadDocuments();
    this.loadAvailableCourses();
  },
};
</script>

<style src="./TutorSettings.css" scoped></style>
<style src="./TutorDocuments.css" scoped></style>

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
  background: #F3F4F6;
  display: flex;
  align-items: center;
  justify-content: center;
}

.st-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.st-avatar-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #E5E7EB;
}

.st-avatar-placeholder span {
  font-size: 26px;
  font-weight: 700;
  color: #374151;
}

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

/* Save Button Styles */
.save-row {
  display: flex;
  justify-content: flex-end;
  margin-top: 28px;
  padding-top: 20px;
  border-top: 1px solid #F3F4F6;
}

.save-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px 32px;
  background: linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%);
  color: #fff;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(37, 99, 235, 0.3);
}

.save-btn:hover {
  background: linear-gradient(135deg, #1D4ED8 0%, #1E40AF 100%);
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.4);
  transform: translateY(-2px);
}

.save-btn:active {
  transform: translateY(0);
  box-shadow: 0 1px 4px rgba(37, 99, 235, 0.3);
}

.save-btn:disabled {
  background: #D1D5DB;
  cursor: not-allowed;
  box-shadow: none;
}
</style>

/* ══════════════════════════════════════════════════════════════ */
/* DOCUMENTS TAB STYLES */
/* ══════════════════════════════════════════════════════════════ */

.verification-status-banner {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  border-radius: 12px;
  margin-bottom: 20px;
  border-left: 4px solid;
  background: #fafafa;
  transition: all 0.3s ease;
}

.verification-status-banner.verified {
  background: #ecfdf5;
  border-left-color: #10b981;
}

.verification-status-banner.verified .status-icon {
  color: #10b981;
  background: rgba(16, 185, 129, 0.1);
}

.verification-status-banner.pending {
  background: #fef3c7;
  border-left-color: #f59e0b;
}

.verification-status-banner.pending .status-title,
.verification-status-banner.pending .status-desc,
.verification-status-banner.pending .status-progress,
.verification-status-banner.pending .progress-count,
.verification-status-banner.pending .progress-label 


.status-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: bold;
  flex-shrink: 0;
}

.status-info {
  flex: 1;
}

.status-title {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
  margin-bottom: 2px;
}

.status-desc {
  font-size: 12px;
  color: #6b7280;
  line-height: 1.5;
}

.status-progress {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  white-space: nowrap;
}

/* Document Upload Grid */
.doc-upload-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 12px;
  margin-bottom: 20px;
}

.doc-upload-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 20px;
  border: 1px solid #e5e7eb;
  border-right: 0;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
  text-align: center;
  background: #fafafa;
}

.doc-upload-card:hover {
  border-color: #2563eb;
  background: #eff6ff;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.1);
}

.doc-upload-label {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  margin: 0;
}

.doc-status-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.doc-status-badge.pending {
  background: #fef3c7;
  color: #92400e;
}

.doc-status-badge.approved {
  background: #dcfce7;
  color: #166534;
}

.doc-status-badge.rejected {
  background: #fee2e2;
  color: #991b1b;
}

/* Modal Overlay and Content */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.15s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.modal-content {
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  padding: 24px;
  max-width: 500px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  animation: slideUp 0.2s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.modal-content h4 {
  font-size: 16px;
  font-weight: 700;
  color: #111827;
  margin-bottom: 16px;
  margin-top: 0;
}

.error-alert {
  padding: 12px 16px;
  background: #fee2e2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  color: #991b1b;
  font-size: 13px;
  margin-bottom: 16px;
}

/* File Upload Area */
.upload-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 40px 20px;
  border: 2px dashed #d1d5db;
  border-radius: 10px;
  cursor: pointer;
  margin-bottom: 16px;
  transition: all 0.2s;
  background: #fafafa;
}

.upload-area:hover {
  border-color: #2563eb;
  background: #eff6ff;
}

.upload-icon {
  width: 40px;
  height: 40px;
  color: #9ca3af;
}

.upload-area p {
  margin: 0;
  font-size: 14px;
  color: #374151;
}

.upload-hint {
  font-size: 12px;
  color: #9ca3af;
  margin-top: 4px;
}

/* Progress Bar */
.progress-bar {
  width: 100%;
  height: 6px;
  background: #e5e7eb;
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 16px;
  position: relative;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #2563eb, #1d4ed8);
  border-radius: 3px;
  transition: width 0.3s ease;
  box-shadow: 0 0 8px rgba(37, 99, 235, 0.4);
}

.progress-text {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 11px;
  font-weight: 600;
  color: #374151;
  background: white;
  padding: 2px 6px;
  border-radius: 3px;
}

/* Modal Actions */
.modal-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

.btn-cancel,
.btn-upload {
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
  font-family: inherit;
}

.btn-cancel {
  background: #f3f4f6;
  color: #374151;
}

.btn-cancel:hover {
  background: #e5e7eb;
}

.btn-upload {
  background: #2563eb;
  color: white;
}

.btn-upload:hover {
  background: #1d4ed8;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
}

.btn-upload:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background: #9ca3af;
}

/* Documents List */
.doc-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.doc-list-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  background: #fafafa;
  transition: all 0.2s;
}

.doc-list-item:hover {
  border-color: #d1d5db;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.doc-item-info {
  display: flex;
  gap: 12px;
  flex: 1;
  min-width: 0;
}

.doc-item-type {
  display: inline-block;
  padding: 6px 12px;
  background: #eff6ff;
  color: #2563eb;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
  flex-shrink: 0;
}

.doc-item-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.doc-item-filename {
  font-size: 13px;
  font-weight: 600;
  color: #111827;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.doc-item-date {
  font-size: 12px;
  color: #9ca3af;
}

.doc-item-status {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 120px;
}

.doc-rejection-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 8px 12px;
  background: #fff5f5;
  border-radius: 6px;
  margin-top: 8px;
}

.rejection-reason {
  font-size: 12px;
  font-weight: 600;
  color: #991b1b;
}

.rejection-notes {
  font-size: 11px;
  color: #7f1d1d;
  line-height: 1.4;
}

.doc-item-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.action-btn {
  padding: 8px 14px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
  font-family: inherit;
}

.action-btn.primary {
  background: #2563eb;
  color: white;
}

.action-btn.primary:hover {
  background: #1d4ed8;
  box-shadow: 0 2px 8px rgba(37, 99, 235, 0.2);
}

.action-btn.secondary {
  background: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
}

.action-btn.secondary:hover {
  background: #e5e7eb;
}

.action-btn.danger {
  background: #fee2e2;
  color: #991b1b;
  border: 1px solid #fecaca;
}

.action-btn.danger:hover {
  background: #fecaca;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 48px 24px;
  color: #6b7280;
  font-size: 14px;
  background: #fafafa;
  border-radius: 10px;
  border: 1px dashed #d1d5db;
}

/* Toast Notifications */
.toast {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 2000;
}

.success-toast {
  padding: 14px 18px;
  background: #dcfce7;
  border: 1px solid #86efac;
  border-radius: 8px;
  color: #166534;
  font-size: 13px;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.2);
  animation: slideInRight 0.3s ease-out;
}

@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
