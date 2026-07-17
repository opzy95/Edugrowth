<template>
  <div class="verification-modal-overlay">
    <div class="verification-modal-content">
      <!-- Modal Header -->
      <div class="verification-modal-header">
        <div class="verification-icon">⚠️</div>
        <h2 class="verification-title">Profile Verification Required</h2>
      </div>

      <!-- Modal Body -->
      <div class="verification-modal-body">
        <p class="verification-message">
          Your tutor profile has not been verified yet. To access courses, lessons, and discussions, you need to complete your profile and upload the required documents for admin approval.
        </p>

        <div class="verification-steps">
          <div class="step">
            <div class="step-number">1</div>
            <div class="step-content">
              <h4 class="step-title">Complete Your Profile</h4>
              <p class="step-description">Fill in your professional information and qualifications</p>
            </div>
          </div>

          <div class="step">
            <div class="step-number">2</div>
            <div class="step-content">
              <h4 class="step-title">Upload Documents</h4>
              <p class="step-description">Submit at least 2 verification documents (SSCE, NCE, Degree, or Other)</p>
            </div>
          </div>

          <div class="step">
            <div class="step-number">3</div>
            <div class="step-content">
              <h4 class="step-title">Wait for Approval</h4>
              <p class="step-description">Our admin team will review and approve your profile</p>
            </div>
          </div>
        </div>

        <div class="verification-status-box">
          <p class="status-label">Current Verification Status:</p>
          <p class="status-value">{{ verificationStatus }}</p>
          <p class="status-help">Upload {{ documentsNeeded }} more document(s) to complete verification</p>
        </div>
      </div>

      <!-- Modal Actions -->
      <div class="verification-modal-actions">
        <button class="btn-cancel" @click="closeModal">
          ← Go Back
        </button>
        <button class="btn-settings" @click="goToSettings">
          Go to Settings →
        </button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'VerificationRequiredModal',
  props: {
    verifiedCount: {
      type: Number,
      default: 0,
    },
  },
  computed: {
    documentsNeeded() {
      return Math.max(0, 2 - this.verifiedCount);
    },
    verificationStatus() {
      if (this.documentsNeeded === 0) {
        return '✓ Approved - You can now access all features!';
      }
      return `⏳ Pending - ${this.verifiedCount}/2 documents approved`;
    },
  },
  methods: {
    closeModal() {
      this.$emit('close');
    },
    goToSettings() {
      this.$emit('go-to-settings');
    },
  },
};
</script>

<style scoped>
.verification-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  animation: fadeIn 0.2s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.verification-modal-content {
  background: white;
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  max-width: 520px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.verification-modal-header {
  padding: 32px 28px;
  text-align: center;
  border-bottom: 1px solid #F3F4F6;
  background: linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%);
}

.verification-icon {
  font-size: 48px;
  margin-bottom: 12px;
  display: block;
}

.verification-title {
  font-size: 22px;
  font-weight: 700;
  color: #1F2937;
  margin: 0;
}

.verification-modal-body {
  padding: 28px;
}

.verification-message {
  font-size: 14px;
  line-height: 1.6;
  color: #4B5563;
  margin: 0 0 24px 0;
}

.verification-steps {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-bottom: 24px;
}

.step {
  display: flex;
  gap: 14px;
  padding: 14px;
  background: #F9FAFB;
  border-radius: 10px;
  border: 1px solid #E5E7EB;
}

.step-number {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  min-width: 32px;
  background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);
  color: white;
  border-radius: 50%;
  font-weight: 700;
  font-size: 14px;
}

.step-content {
  flex: 1;
}

.step-title {
  font-size: 13px;
  font-weight: 700;
  color: #1F2937;
  margin: 0 0 4px 0;
}

.step-description {
  font-size: 12px;
  color: #6B7280;
  margin: 0;
}

.verification-status-box {
  padding: 14px;
  background: #EFF6FF;
  border: 1px solid #BFDBFE;
  border-radius: 10px;
  margin-bottom: 24px;
}

.status-label {
  font-size: 12px;
  font-weight: 600;
  color: #1E40AF;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin: 0 0 6px 0;
}

.status-value {
  font-size: 16px;
  font-weight: 700;
  color: #1E40AF;
  margin: 0 0 8px 0;
}

.status-help {
  font-size: 12px;
  color: #1E40AF;
  margin: 0;
  opacity: 0.8;
}

.verification-modal-actions {
  display: flex;
  gap: 10px;
  padding: 20px 28px;
  border-top: 1px solid #F3F4F6;
  background: #FAFBFC;
  border-radius: 0 0 16px 16px;
}

.btn-cancel,
.btn-settings {
  flex: 1;
  padding: 12px 18px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: inherit;
}

.btn-cancel {
  background: #F3F4F6;
  color: #374151;
}

.btn-cancel:hover {
  background: #E5E7EB;
}

.btn-settings {
  background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
}

.btn-settings:hover {
  background: linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%);
  box-shadow: 0 6px 16px rgba(37, 99, 235, 0.4);
  transform: translateY(-2px);
}

@media (max-width: 600px) {
  .verification-modal-content {
    width: 95%;
  }

  .verification-modal-header {
    padding: 24px 20px;
  }

  .verification-title {
    font-size: 18px;
  }

  .verification-modal-body {
    padding: 20px;
  }

  .verification-modal-actions {
    flex-direction: column;
    padding: 16px 20px;
  }

  .btn-cancel,
  .btn-settings {
    width: 100%;
  }
}
</style>
