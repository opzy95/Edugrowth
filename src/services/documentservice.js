/**
 * Document Service
 * Handles all document-related API calls and client-side logic
 */

import api from '../axios';

export default {
  // Upload a document
  uploadDocument(file, documentType) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('document_type', documentType);

    return api.post('/tutor/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        const progress = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        return progress;
      },
    });
  },

  // Get user's documents
  getUserDocuments() {
    return api.get('/tutor/documents');
  },

  // Download a document
  downloadDocument(documentId, filename) {
    return api.get(`/tutor/documents/${documentId}/download`, {
      responseType: 'blob',
    }).then((response) => {
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename || `document.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentElement.removeChild(link);
      window.URL.revokeObjectURL(url);
    });
  },

  // Delete a pending document
  deleteDocument(documentId) {
    return api.delete(`/tutor/documents/${documentId}`);
  },

  // Check verification status
  checkVerificationStatus() {
    return api.get('/tutor/verification-status');
  },

  // Admin: Get pending documents
  getAdminPendingDocuments(params = {}) {
    return api.get('/admin/documents/pending', { params });
  },

  // Admin: Get all documents
  getAdminAllDocuments(params = {}) {
    return api.get('/admin/documents', { params });
  },

  // Admin: Approve document
  approveDocument(documentId) {
    return api.post(`/admin/documents/${documentId}/approve`);
  },

  // Admin: Reject document
  rejectDocument(documentId, data) {
    return api.post(`/admin/documents/${documentId}/reject`, data);
  },

  // Validate file before upload
  validateFile(file) {
    const errors = [];
    const maxSize = 10 * 1024 * 1024; // 10MB
    const minSize = 50 * 1024; // 50KB
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];

    if (!file) {
      errors.push('No file selected');
      return errors;
    }

    if (file.size > maxSize) {
      errors.push(`File exceeds maximum size of 10MB`);
    }

    if (file.size < minSize) {
      errors.push(`File is too small (minimum 50KB)`);
    }

    if (!allowedTypes.includes(file.type)) {
      errors.push('Invalid file format. Allowed: PDF, JPG, PNG');
    }

    return errors;
  },

  // Format file size for display
  formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  },

  // Format date for display
  formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  },

  // Get document type icon
  getDocumentTypeIcon(type) {
    const icons = {
      SSCE: '📜',
      NCE: '🎓',
      Degree: '🏆',
      Other: '📄',
    };
    return icons[type] || '📄';
  },

  // Get status badge class
  getStatusClass(status) {
    const classes = {
      pending: 'status-pending',
      approved: 'status-approved',
      rejected: 'status-rejected',
    };
    return classes[status] || '';
  },

  // Get status label
  getStatusLabel(status) {
    const labels = {
      pending: 'Pending Review',
      approved: 'Approved',
      rejected: 'Rejected',
    };
    return labels[status] || status;
  },
};
