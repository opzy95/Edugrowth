<template>
  <div class="tutor-profile-card">
    <!-- Tutor Header with Verification Badge -->
    <div class="tutor-header">
      <div class="tutor-avatar">
        <img :src="tutor.avatar_url || defaultAvatar" :alt="tutor.name" />
        <!-- Verification Badge -->
        <div v-if="isVerified" class="verification-badge verified" title="Verified Tutor">
          <span class="badge-icon">✓</span>
          <span class="badge-text">Verified</span>
        </div>
        <div v-else class="verification-badge unverified" title="Verification Pending">
          <span class="badge-icon">⏳</span>
          <span class="badge-text">Pending</span>
        </div>
      </div>

      <div class="tutor-info">
        <div class="tutor-name-row">
          <h2 class="tutor-name">{{ tutor.name }}</h2>
          <span v-if="tutor.title" class="tutor-title">{{ tutor.title }}</span>
        </div>
        
        <p class="tutor-email">{{ tutor.email }}</p>
        
        <div v-if="tutor.location" class="tutor-location">
          📍 {{ tutor.location }}
        </div>

        <div v-if="tutor.phone" class="tutor-phone">
          📞 {{ tutor.phone }}
        </div>

        <div class="tutor-subjects" v-if="tutor.coreSubjects && tutor.coreSubjects.length > 0">
          <span class="subjects-label">Subjects:</span>
          <div class="subjects-list">
            <span v-for="(subject, idx) in tutor.coreSubjects" :key="idx" class="subject-chip">
              {{ subject }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Verification Status Section -->
    <div class="verification-section">
      <h3 class="section-title">Verification Status</h3>
      <div :class="['verification-status', verificationClass]">
        <div class="status-indicator">
          <span class="status-icon">{{ statusIcon }}</span>
        </div>
        <div class="status-details">
          <p class="status-title">{{ verificationTitle }}</p>
          <p class="status-description">{{ verificationDescription }}</p>
          <div v-if="!isVerified" class="progress-bar">
            <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
          </div>
          <p v-if="!isVerified" class="progress-text">
            {{ approvedDocuments }} of 2 documents approved
          </p>
        </div>
      </div>
    </div>

    <!-- Biography Section -->
    <div v-if="tutor.biography" class="biography-section">
      <h3 class="section-title">About</h3>
      <p class="biography-text">{{ tutor.biography }}</p>
    </div>

    <!-- Education Level Section -->
    <div v-if="tutor.education_level" class="education-section">
      <h3 class="section-title">Education</h3>
      <p class="education-level">{{ tutor.education_level }}</p>
    </div>

    <!-- Documents Section (Admin/Self View) -->
    <div v-if="showDocuments" class="documents-section">
      <h3 class="section-title">Submitted Documents</h3>
      <div v-if="documents.length === 0" class="empty-docs">
        <p>No documents submitted</p>
      </div>
      <div v-else class="docs-list">
        <div v-for="doc in documents" :key="doc.id" class="doc-item-badge">
          <span class="doc-type">{{ doc.document_type }}</span>
          <span :class="['doc-status', doc.status]">{{ capitalizeStatus(doc.status) }}</span>
        </div>
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="actions-section">
      <button v-if="showContactButton" @click="contactTutor" class="btn-primary">
        💬 Contact Tutor
      </button>
      <button v-if="showDocumentsButton" @click="viewDocuments" class="btn-secondary">
        📄 View Documents
      </button>
      <button v-if="showManageButton" @click="manageTutor" class="btn-secondary">
        ⚙️ Manage
      </button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'TutorProfile',
  props: {
    tutor: {
      type: Object,
      required: true,
      default: () => ({
        id: null,
        name: '',
        email: '',
        title: '',
        location: '',
        phone: '',
        biography: '',
        education_level: '',
        avatar_url: '',
        coreSubjects: [],
      }),
    },
    approvedDocuments: {
      type: Number,
      default: 0,
    },
    documents: {
      type: Array,
      default: () => [],
    },
    showDocuments: {
      type: Boolean,
      default: false,
    },
    showContactButton: {
      type: Boolean,
      default: true,
    },
    showDocumentsButton: {
      type: Boolean,
      default: false,
    },
    showManageButton: {
      type: Boolean,
      default: false,
    },
  },

  data() {
    return {
      defaultAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop',
    };
  },

  computed: {
    isVerified() {
      return this.approvedDocuments >= 2;
    },

    verificationClass() {
      return this.isVerified ? 'verified' : 'pending';
    },

    statusIcon() {
      return this.isVerified ? '✓' : '⏳';
    },

    verificationTitle() {
      return this.isVerified ? 'Profile Verified' : 'Verification Pending';
    },

    verificationDescription() {
      if (this.isVerified) {
        return 'This tutor has been verified and is authorized to teach on our platform.';
      }
      const remaining = 2 - this.approvedDocuments;
      return `This tutor needs ${remaining} more document(s) to complete verification.`;
    },

    progressPercent() {
      return (this.approvedDocuments / 2) * 100;
    },
  },

  methods: {
    capitalizeStatus(status) {
      const labels = {
        pending: 'Pending',
        approved: 'Approved',
        rejected: 'Rejected',
      };
      return labels[status] || status;
    },

    contactTutor() {
      this.$emit('contact', this.tutor);
    },

    viewDocuments() {
      this.$emit('view-documents', this.tutor);
    },

    manageTutor() {
      this.$emit('manage', this.tutor);
    },
  },
};
</script>

<style scoped>
.tutor-profile-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* Tutor Header */
.tutor-header {
  display: grid;
  grid-template-columns: 120px 1fr;
  gap: 20px;
  margin-bottom: 25px;
}

.tutor-avatar {
  position: relative;
  width: 120px;
  height: 120px;
}

.tutor-avatar img {
  width: 100%;
  height: 100%;
  border-radius: 8px;
  object-fit: cover;
}

/* Verification Badge */
.verification-badge {
  position: absolute;
  bottom: -5px;
  right: -5px;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 700;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  border: 3px solid white;
}

.verification-badge.verified {
  background: #10b981;
  color: white;
}

.verification-badge.unverified {
  background: #f59e0b;
  color: white;
}

.badge-icon {
  font-size: 20px;
  line-height: 1;
}

.badge-text {
  display: block;
  font-size: 9px;
  margin-top: 2px;
}

/* Tutor Info */
.tutor-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tutor-name-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.tutor-name {
  font-size: 22px;
  font-weight: 700;
  color: #1f2937;
  margin: 0;
}

.tutor-title {
  background: #f3f4f6;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;
  color: #6b7280;
  font-weight: 500;
}

.tutor-email {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

.tutor-location,
.tutor-phone {
  font-size: 13px;
  color: #4b5563;
}

/* Subjects */
.tutor-subjects {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.subjects-label {
  font-size: 12px;
  font-weight: 600;
  color: #374151;
}

.subjects-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.subject-chip {
  background: #dbeafe;
  color: #1e40af;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

/* Verification Status Section */
.verification-section,
.biography-section,
.education-section,
.documents-section {
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #e5e7eb;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 12px;
}

.verification-status {
  display: grid;
  grid-template-columns: 60px 1fr;
  gap: 15px;
  padding: 15px;
  border-radius: 6px;
}

.verification-status.verified {
  background: #ecfdf5;
  border: 1px solid #d1fae5;
}

.verification-status.pending {
  background: #fffbeb;
  border: 1px solid #fef3c7;
}

.status-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
}

.status-icon {
  font-size: 28px;
  line-height: 1;
}

.status-details {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.status-title {
  font-size: 14px;
  font-weight: 600;
  color: #065f46;
  margin: 0;
}

.verification-status.pending .status-title {
  color: #92400e;
}

.status-description {
  font-size: 12px;
  color: #047857;
  margin: 0;
}

.verification-status.pending .status-description {
  color: #b45309;
}

.progress-bar {
  width: 100%;
  height: 6px;
  background: rgba(0, 0, 0, 0.1);
  border-radius: 3px;
  overflow: hidden;
  margin-top: 8px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #3b82f6, #10b981);
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 11px;
  color: #047857;
  margin: 4px 0 0 0;
}

.verification-status.pending .progress-text {
  color: #b45309;
}

/* Biography */
.biography-text {
  font-size: 13px;
  line-height: 1.6;
  color: #4b5563;
  margin: 0;
}

/* Education */
.education-level {
  font-size: 13px;
  color: #4b5563;
  margin: 0;
}

/* Documents */
.empty-docs {
  font-size: 13px;
  color: #9ca3af;
  text-align: center;
  padding: 15px;
}

.docs-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.doc-item-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: #f3f4f6;
  border-radius: 4px;
  font-size: 12px;
}

.doc-type {
  font-weight: 600;
  color: #374151;
}

.doc-status {
  padding: 2px 6px;
  border-radius: 2px;
  font-size: 11px;
  font-weight: 600;
}

.doc-status.pending {
  background: #fef3c7;
  color: #92400e;
}

.doc-status.approved {
  background: #d1fae5;
  color: #065f46;
}

.doc-status.rejected {
  background: #fee2e2;
  color: #7f1d1d;
}

/* Actions */
.actions-section {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.btn-primary,
.btn-secondary {
  padding: 10px 16px;
  border: none;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: 0.2s;
}

.btn-primary {
  background: #3b82f6;
  color: white;
}

.btn-primary:hover {
  background: #2563eb;
}

.btn-secondary {
  background: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
}

.btn-secondary:hover {
  background: #e5e7eb;
}

/* Responsive */
@media (max-width: 768px) {
  .tutor-header {
    grid-template-columns: 1fr;
    gap: 15px;
  }

  .tutor-avatar {
    width: 100px;
    height: 100px;
  }

  .tutor-name {
    font-size: 18px;
  }

  .actions-section {
    flex-direction: column;
  }

  .btn-primary,
  .btn-secondary {
    width: 100%;
  }
}
</style>
