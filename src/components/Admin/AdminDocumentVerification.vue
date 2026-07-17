<template>
  <div class="admin-doc-verify">
    
    <!-- Header Stats -->
    <div class="doc-stats-grid">
      <div class="stat-card pending">
        <div class="stat-value">{{ stats.pending }}</div>
        <div class="stat-label">Pending Review</div>
      </div>
      <div class="stat-card approved">
        <div class="stat-value">{{ stats.approved }}</div>
        <div class="stat-label">Approved</div>
      </div>
      <div class="stat-card rejected">
        <div class="stat-value">{{ stats.rejected }}</div>
        <div class="stat-label">Rejected</div>
      </div>
      <div class="stat-card verified">
        <div class="stat-value">{{ stats.verified_tutors }}</div>
        <div class="stat-label">Verified Tutors</div>
      </div>
    </div>

    <!-- Filter Section -->
    <div class="doc-filter-card">
      <h3 class="card-heading">🔍 Filter Documents</h3>
      <div class="filter-controls">
        <div class="filter-group">
          <label>Status</label>
          <div class="checkbox-group">
            <label><input type="checkbox" v-model="filters.status" value="pending" /> Pending</label>
            <label><input type="checkbox" v-model="filters.status" value="approved" /> Approved</label>
            <label><input type="checkbox" v-model="filters.status" value="rejected" /> Rejected</label>
          </div>
        </div>
        
        <div class="filter-group">
          <label>Document Type</label>
          <div class="checkbox-group">
            <label><input type="checkbox" v-model="filters.type" value="SSCE" /> SSCE</label>
            <label><input type="checkbox" v-model="filters.type" value="NCE" /> NCE</label>
            <label><input type="checkbox" v-model="filters.type" value="Degree" /> Degree</label>
            <label><input type="checkbox" v-model="filters.type" value="Other" /> Other</label>
          </div>
        </div>

        <div class="filter-group">
          <label>Search Tutor</label>
          <input v-model="filters.search" type="text" placeholder="Name or email..." class="filter-input" />
        </div>

        <div class="filter-actions">
          <button @click="applyFilters" class="btn-filter">Apply Filters</button>
          <button @click="resetFilters" class="btn-reset">Reset</button>
        </div>
      </div>
    </div>

    <!-- Document List -->
    <div class="doc-list-card">
      <h3 class="card-heading">📋 Documents</h3>
      
      <div v-if="loading" class="loading-spinner">Loading documents...</div>
      
      <div v-else-if="documents.length === 0" class="empty-state">
        <p>📭 No documents found matching your filters.</p>
      </div>

      <div v-else class="doc-items">
        <div v-for="doc in documents" :key="doc.id" class="doc-item">
          <div class="doc-item-header">
            <div class="doc-item-type-badge" :class="doc.document_type.toLowerCase()">
              {{ doc.document_type }}
            </div>
            <div class="doc-item-info">
              <p class="doc-tutor-name">{{ doc.tutor.name }}</p>
              <p class="doc-tutor-email">{{ doc.tutor.email }}</p>
            </div>
            <div class="doc-item-status" :class="doc.status.toLowerCase()">
              {{ capitalizeStatus(doc.status) }}
            </div>
          </div>

          <div class="doc-item-details">
            <span class="detail-label">File:</span>
            <span class="detail-value">{{ doc.filename }}</span>
            
            <span class="detail-label">Submitted:</span>
            <span class="detail-value">{{ formatDate(doc.submitted_at) }}</span>
            
            <span v-if="doc.reviewed_at" class="detail-label">Reviewed:</span>
            <span v-if="doc.reviewed_at" class="detail-value">{{ formatDate(doc.reviewed_at) }}</span>
          </div>

          <div class="doc-item-actions">
            <button @click="openPreview(doc)" class="action-btn preview">👁️ Preview</button>
            <button @click="downloadDoc(doc)" class="action-btn download">⬇️ Download</button>
            
            <template v-if="doc.status === 'pending'">
              <button @click="openApproveModal(doc)" class="action-btn approve">✓ Approve</button>
              <button @click="openRejectModal(doc)" class="action-btn reject">✕ Reject</button>
            </template>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="documents.length > 0" class="pagination">
        <button @click="previousPage" :disabled="currentPage === 1" class="pagination-btn">← Previous</button>
        <span class="pagination-info">Page {{ currentPage }} of {{ totalPages }}</span>
        <button @click="nextPage" :disabled="currentPage >= totalPages" class="pagination-btn">Next →</button>
      </div>
    </div>

    <!-- Document Preview Modal -->
    <div v-if="showPreviewModal" class="modal-overlay" @click.self="closePreviewModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h4>📄 Document Preview</h4>
          <button class="modal-close" @click="closePreviewModal">✕</button>
        </div>
        
        <div class="preview-info">
          <p><strong>Type:</strong> {{ previewDoc.document_type }}</p>
          <p><strong>Tutor:</strong> {{ previewDoc.tutor.name }}</p>
          <p><strong>Filename:</strong> {{ previewDoc.filename }}</p>
          <p><strong>Status:</strong> <span :class="['status-badge', previewDoc.status.toLowerCase()]">{{ capitalizeStatus(previewDoc.status) }}</span></p>
          <p v-if="previewDoc.admin_notes"><strong>Admin Notes:</strong> {{ previewDoc.admin_notes }}</p>
        </div>

        <div class="preview-actions">
          <button @click="downloadDoc(previewDoc)" class="btn-download">⬇️ Download</button>
          <button @click="closePreviewModal" class="btn-close">Close</button>
        </div>
      </div>
    </div>

    <!-- Approve Modal -->
    <div v-if="showApproveModal" class="modal-overlay" @click.self="closeApproveModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h4>✓ Approve Document</h4>
          <button class="modal-close" @click="closeApproveModal">✕</button>
        </div>
        
        <div class="modal-body">
          <p>Are you sure you want to approve this document?</p>
          <p class="doc-info">
            <strong>Document:</strong> {{ approveDoc.document_type }}<br>
            <strong>Tutor:</strong> {{ approveDoc.tutor.name }}
          </p>
        </div>

        <div class="modal-actions">
          <button @click="closeApproveModal" class="btn-cancel">Cancel</button>
          <button @click="confirmApprove" :disabled="approvingLoading" class="btn-confirm">
            {{ approvingLoading ? '⏳ Approving...' : '✓ Confirm Approve' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Reject Modal -->
    <div v-if="showRejectModal" class="modal-overlay" @click.self="closeRejectModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h4>✕ Reject Document</h4>
          <button class="modal-close" @click="closeRejectModal">✕</button>
        </div>
        
        <div class="modal-body">
          <p>Why are you rejecting this document?</p>
          <p class="doc-info">
            <strong>Document:</strong> {{ rejectDoc.document_type }}<br>
            <strong>Tutor:</strong> {{ rejectDoc.tutor.name }}
          </p>
          <textarea v-model="rejectNotes" placeholder="Enter rejection reason..." class="reject-textarea"></textarea>
        </div>

        <div class="modal-actions">
          <button @click="closeRejectModal" class="btn-cancel">Cancel</button>
          <button @click="confirmReject" :disabled="rejectingLoading || !rejectNotes.trim()" class="btn-confirm">
            {{ rejectingLoading ? '⏳ Rejecting...' : '✕ Confirm Reject' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Toast Notifications -->
    <div v-if="toast.message" :class="['toast', toast.type]">
      {{ toast.message }}
    </div>

  </div>
</template>

<script>
import documentService from '../../services/documentservice';

export default {
  name: 'AdminDocumentVerification',
  data() {
    return {
      documents: [],
      stats: {
        pending: 0,
        approved: 0,
        rejected: 0,
        verified_tutors: 0,
      },
      loading: false,
      approvingLoading: false,
      rejectingLoading: false,
      currentPage: 1,
      totalPages: 1,
      perPage: 10,
      
      filters: {
        status: [],
        type: [],
        search: '',
      },

      showPreviewModal: false,
      showApproveModal: false,
      showRejectModal: false,
      
      previewDoc: null,
      approveDoc: null,
      rejectDoc: null,
      rejectNotes: '',

      toast: {
        message: '',
        type: '',
      },
    };
  },

  methods: {
    async loadDocuments() {
      this.loading = true;
      try {
        const params = {
          page: this.currentPage,
          per_page: this.perPage,
        };

        if (this.filters.status.length > 0) {
          params.status = this.filters.status;
        }
        if (this.filters.type.length > 0) {
          params.document_type = this.filters.type;
        }
        if (this.filters.search) {
          params.search = this.filters.search;
        }

        const response = await documentService.getAdminAllDocuments(params);
        this.documents = response.data.documents || [];
        this.totalPages = response.data.last_page || 1;
        this.currentPage = response.data.current_page || 1;
      } catch (error) {
        console.error('Failed to load documents:', error);
        this.showToast('Failed to load documents', 'error');
      } finally {
        this.loading = false;
      }
    },

    async loadStats() {
      try {
        const response = await documentService.getAdminAllDocuments({ per_page: 1 });
        // Stats would typically come from a separate endpoint
        // For now, calculate from all documents
        this.stats.pending = this.documents.filter(d => d.status === 'pending').length;
        this.stats.approved = this.documents.filter(d => d.status === 'approved').length;
        this.stats.rejected = this.documents.filter(d => d.status === 'rejected').length;
      } catch (error) {
        console.error('Failed to load stats:', error);
      }
    },

    applyFilters() {
      this.currentPage = 1;
      this.loadDocuments();
    },

    resetFilters() {
      this.filters = { status: [], type: [], search: '' };
      this.currentPage = 1;
      this.loadDocuments();
    },

    async downloadDoc(doc) {
      try {
        await documentService.downloadDocument(doc.id, doc.filename);
        this.showToast('Download started', 'success');
      } catch (error) {
        console.error('Download failed:', error);
        this.showToast('Failed to download document', 'error');
      }
    },

    openPreview(doc) {
      this.previewDoc = doc;
      this.showPreviewModal = true;
    },

    closePreviewModal() {
      this.showPreviewModal = false;
      this.previewDoc = null;
    },

    openApproveModal(doc) {
      this.approveDoc = doc;
      this.showApproveModal = true;
    },

    closeApproveModal() {
      this.showApproveModal = false;
      this.approveDoc = null;
    },

    async confirmApprove() {
      if (!this.approveDoc) return;
      
      this.approvingLoading = true;
      try {
        await documentService.approveDocument(this.approveDoc.id);
        this.showToast('Document approved successfully', 'success');
        this.closeApproveModal();
        this.loadDocuments();
      } catch (error) {
        console.error('Approval failed:', error);
        this.showToast(error.response?.data?.message || 'Failed to approve document', 'error');
      } finally {
        this.approvingLoading = false;
      }
    },

    openRejectModal(doc) {
      this.rejectDoc = doc;
      this.rejectNotes = '';
      this.showRejectModal = true;
    },

    closeRejectModal() {
      this.showRejectModal = false;
      this.rejectDoc = null;
      this.rejectNotes = '';
    },

    async confirmReject() {
      if (!this.rejectDoc || !this.rejectNotes.trim()) return;
      
      this.rejectingLoading = true;
      try {
        await documentService.rejectDocument(this.rejectDoc.id, {
          admin_notes: this.rejectNotes,
        });
        this.showToast('Document rejected', 'success');
        this.closeRejectModal();
        this.loadDocuments();
      } catch (error) {
        console.error('Rejection failed:', error);
        this.showToast(error.response?.data?.message || 'Failed to reject document', 'error');
      } finally {
        this.rejectingLoading = false;
      }
    },

    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.currentPage++;
        this.loadDocuments();
      }
    },

    previousPage() {
      if (this.currentPage > 1) {
        this.currentPage--;
        this.loadDocuments();
      }
    },

    capitalizeStatus(status) {
      const labels = {
        pending: 'Pending Review',
        approved: 'Approved',
        rejected: 'Rejected',
      };
      return labels[status] || status;
    },

    formatDate(dateString) {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    },

    showToast(message, type = 'info') {
      this.toast = { message, type };
      setTimeout(() => {
        this.toast = { message: '', type: '' };
      }, 3000);
    },
  },

  mounted() {
    this.loadDocuments();
  },
};
</script>

<style scoped>
@import './AdminDocumentVerification.css';
</style>
