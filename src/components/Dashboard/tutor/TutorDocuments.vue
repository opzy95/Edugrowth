<template>
  <div class="documents-tab-content">
    
    <!-- Verification Status Card -->
    <div class="settings-card">
      <h3 class="card-heading">Verification Status</h3>
      <div :class="['verification-status-banner', verificationClass]">
        <div class="status-icon">{{ statusIcon }}</div>
        <div class="status-info">
          <p class="status-title">{{ verificationTitle }}</p>
          <p class="status-desc">{{ verificationDesc }}</p>
        </div>
        <p class="status-progress">{{ verifiedCount }}/2 Documents</p>
      </div>
    </div>

    <!-- Document Upload Section -->
    <div class="settings-card">
      <h3 class="card-heading">Upload Documents</h3>
      <p class="card-sub">Submit at least 2 documents to verify your profile</p>
      
      <div class="doc-upload-grid">
        <div
          v-for="type in docTypes"
          :key="type"
          class="doc-upload-card"
          @click="selectDocType(type)"
        >
          <div class="doc-upload-icon">{{ getDocumentTypeIcon(type) }}</div>
          <p class="doc-upload-label">{{ type }}</p>
          <div v-if="getDocumentStatus(type)" 
               :class="['doc-status-badge', getDocumentStatus(type)]">
            {{ capitalizeStatus(getDocumentStatus(type)) }}
          </div>
        </div>
      </div>

      <!-- File Upload Modal -->
      <div v-if="showUploadModal" class="modal-overlay" @click.self="closeUploadModal">
        <div class="modal-content" @click.stop>
          <h4>Upload {{ selectedDocType }}</h4>
          
          <div v-if="uploadError" class="error-alert">
            {{ uploadError }}
          </div>

          <div class="upload-area" 
               @drop.prevent="handleDrop"
               @dragover.prevent
               @click="$refs.fileInput.click()">
            <svg class="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
            <p>Drag & drop or click to upload</p>
            <p class="upload-hint">PDF, JPG, PNG • Max 10MB</p>
          </div>

          <input ref="fileInput" type="file" hidden @change="handleFileSelect" accept=".pdf,.jpg,.jpeg,.png" />

          <div v-if="uploadProgress > 0 && uploadProgress < 100" class="progress-bar">
            <div class="progress-fill" :style="{width: uploadProgress + '%'}"></div>
            <span class="progress-text">{{ uploadProgress }}%</span>
          </div>

          <div class="modal-actions">
            <button @click="closeUploadModal" class="btn-cancel">Cancel</button>
            <button @click="uploadDocument" :disabled="!selectedFile || uploading" class="btn-upload">
              {{ uploading ? 'Uploading...' : 'Upload' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Documents List -->
    <div class="settings-card">
      <h3 class="card-heading">Your Documents</h3>
      
      <div v-if="documents.length === 0" class="empty-state">
        <p>No documents uploaded yet. Start by uploading your first document.</p>
      </div>
      
      <div v-else class="doc-list">
        <div v-for="doc in documents" :key="doc.id" class="doc-list-item">
          <div class="doc-item-info">
            <div class="doc-item-type">{{ doc.document_type }}</div>
            <div class="doc-item-details">
              <p class="doc-item-filename">{{ doc.original_filename }}</p>
              <p class="doc-item-date">Uploaded {{ formatDate(doc.created_at) }}</p>
            </div>
          </div>
          
          <div class="doc-item-status">
            <span :class="['doc-status-badge', doc.status]">
              {{ capitalizeStatus(doc.status) }}
            </span>
            <div v-if="doc.status === 'rejected'" class="doc-rejection-info">
              <p class="rejection-reason">{{ doc.rejection_reason }}</p>
              <p v-if="doc.rejection_notes" class="rejection-notes">{{ doc.rejection_notes }}</p>
            </div>
          </div>

          <div class="doc-item-actions">
            <button v-if="doc.status === 'approved'" 
                    @click="downloadDocument(doc)" 
                    class="action-btn secondary">
              Download
            </button>
            <button v-if="doc.status === 'pending'" 
                    @click="deleteDocument(doc.id)" 
                    class="action-btn danger">
              Delete
            </button>
            <button v-if="doc.status === 'rejected'" 
                    @click="selectDocType(doc.document_type)" 
                    class="action-btn primary">
              Reupload
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Success Toast -->
    <div v-if="successMessage" class="toast success-toast">
      ✓ {{ successMessage }}
    </div>

  </div>
</template>

<script>
import documentService from '../../../services/documentservice';

export default {
  name: 'TutorDocuments',
  data() {
    return {
      documents: [],
      loading: false,
      uploading: false,
      uploadProgress: 0,
      uploadError: '',
      successMessage: '',
      showUploadModal: false,
      selectedDocType: null,
      selectedFile: null,
      docTypes: ['SSCE', 'NCE', 'Degree', 'Other'],
    };
  },
  computed: {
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
  },
  methods: {
    async loadDocuments() {
      this.loading = true;
      try {
        const response = await documentService.getUserDocuments();
        if (response.data.success) {
          this.documents = response.data.data.documents || [];
        }
      } catch (error) {
        console.error('Failed to load documents', error);
        this.uploadError = 'Failed to load documents. Please refresh the page.';
      } finally {
        this.loading = false;
      }
    },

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
        const errors = documentService.validateFile(file);
        if (errors.length > 0) {
          this.uploadError = errors[0];
          this.selectedFile = null;
        } else {
          this.uploadError = '';
          this.selectedFile = file;
        }
      }
    },

    handleDrop(e) {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file) {
        const errors = documentService.validateFile(file);
        if (errors.length > 0) {
          this.uploadError = errors[0];
          this.selectedFile = null;
        } else {
          this.uploadError = '';
          this.selectedFile = file;
        }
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
        const response = await documentService.uploadDocument(
          this.selectedFile,
          this.selectedDocType
        );

        if (response.data.success) {
          this.successMessage = 'Document uploaded successfully!';
          this.closeUploadModal();
          await this.loadDocuments();
          
          setTimeout(() => {
            this.successMessage = '';
          }, 3000);
        }
      } catch (error) {
        this.uploadError = error.response?.data?.message || 'Upload failed. Please try again.';
      } finally {
        this.uploading = false;
        this.uploadProgress = 0;
      }
    },

    async downloadDocument(doc) {
      try {
        await documentService.downloadDocument(doc.id, doc.original_filename);
      } catch (error) {
        console.error('Download failed', error);
        this.uploadError = 'Failed to download document. Please try again.';
      }
    },

    async deleteDocument(docId) {
      if (!confirm('Are you sure you want to delete this document?')) {
        return;
      }

      try {
        const response = await documentService.deleteDocument(docId);
        if (response.data.success) {
          this.successMessage = 'Document deleted successfully';
          await this.loadDocuments();
          
          setTimeout(() => {
            this.successMessage = '';
          }, 3000);
        }
      } catch (error) {
        this.uploadError = error.response?.data?.message || 'Delete failed. Please try again.';
      }
    },

    getDocumentStatus(type) {
      const doc = this.documents.find(d => d.document_type === type);
      return doc ? doc.status : null;
    },

    getDocumentTypeIcon(type) {
      return documentService.getDocumentTypeIcon(type);
    },

    formatDate(dateString) {
      return documentService.formatDate(dateString);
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
  },

  mounted() {
    this.loadDocuments();
  },
};
</script>

<style scoped>
@import './TutorDocuments.css';
</style>
