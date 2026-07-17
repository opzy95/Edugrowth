<template>
  <div v-if="isOpen" class="modal-overlay" @click.self="closeModal">
    <div class="modal-content">
      <div class="modal-header">
        <h2>{{ isEditing ? 'Edit Course' : 'Create New Course' }}</h2>
        <button class="close-btn" @click="closeModal">&times;</button>
      </div>

      <form @submit.prevent="submitForm" class="modal-body">
        <!-- Title -->
        <div class="form-group">
          <label for="title">Course Title *</label>
          <input
            id="title"
            v-model="form.title"
            type="text"
            placeholder="Enter course title"
            maxlength="255"
            required
          />
          <small>Max 255 characters</small>
        </div>

        <!-- Description -->
        <div class="form-group">
          <label for="description">Description *</label>
          <textarea
            id="description"
            v-model="form.description"
            placeholder="Enter course description"
            rows="4"
            required
          ></textarea>
        </div>

        <!-- Course Type -->
        <div class="form-group">
          <label>Course Type *</label>
          <div class="radio-group">
            <label class="radio-label">
              <input
                v-model="form.type"
                type="radio"
                value="free"
                required
              />
              <span>Free Course</span>
            </label>
            <label class="radio-label">
              <input
                v-model="form.type"
                type="radio"
                value="paid"
                required
              />
              <span>Paid Course</span>
            </label>
          </div>
        </div>

        <!-- Price (shown only if paid) -->
        <div v-if="form.type === 'paid'" class="form-group">
          <label for="price">Price ($) *</label>
          <input
            id="price"
            v-model.number="form.price"
            type="number"
            placeholder="Enter price"
            step="0.01"
            min="0.01"
            required
          />
          <small>Must be greater than 0 for paid courses</small>
        </div>

        <!-- Buttons -->
        <div class="modal-footer">
          <button
            type="button"
            class="btn btn-secondary"
            @click="closeModal"
            :disabled="isSubmitting"
          >
            Cancel
          </button>
          <button
            type="submit"
            class="btn btn-primary"
            :disabled="isSubmitting"
          >
            {{ isSubmitting ? 'Saving...' : (isEditing ? 'Update Course' : 'Create Course') }}
          </button>
        </div>

        <!-- Error Message -->
        <div v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import { submitCourseForm, getEmptyForm, updateCourse } from '../../../services/subjectservice.js';

export default {
  name: 'TutorCreateSubject',
  props: {
    isOpen: {
      type: Boolean,
      default: false,
    },
    subjectToEdit: {
      type: Object,
      default: null,
    },
  },
  data() {
    return {
      form: getEmptyForm(),
      isSubmitting: false,
      errorMessage: '',
    };
  },
  computed: {
    isEditing() {
      return !!this.subjectToEdit;
    },
  },
  watch: {
    isOpen(newVal) {
      if (newVal && this.subjectToEdit) {
        // Load existing subject data for editing
        this.form = {
          title: this.subjectToEdit.title || '',
          description: this.subjectToEdit.description || '',
          type: this.subjectToEdit.type || 'free',
          price: this.subjectToEdit.price || 0,
        };
      } else if (!newVal) {
        this.resetForm();
      }
    },
    'form.type'(newVal) {
      // Reset price if changing from paid to free
      if (newVal === 'free') {
        this.form.price = 0;
      }
    },
  },
  methods: {
    closeModal() {
      this.$emit('close');
    },

    resetForm() {
      this.form = getEmptyForm();
      this.errorMessage = '';
    },

    async submitForm() {
      this.isSubmitting = true;
      this.errorMessage = '';

      try {
        let result;
        
        if (this.isEditing) {
          // Update existing course
          result = await updateCourse(this.subjectToEdit.id, this.form);
          if (result.success) {
            this.$emit('course-updated', result.data);
          }
        } else {
          // Create new course
          result = await submitCourseForm(this.form);
          if (result.success) {
            this.$emit('course-created', result.data);
          }
        }

        if (!result.success) {
          this.errorMessage = result.error;
        } else {
          this.closeModal();
        }
      } catch (error) {
        this.errorMessage = 'An unexpected error occurred. Please try again.';
        console.error('Form submission error:', error);
      } finally {
        this.isSubmitting = false;
      }
    },
  },
};
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #e0e0e0;
}

.modal-header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  font-size: 28px;
  cursor: pointer;
  color: #666;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  color: #000;
}

.modal-body {
  padding: 20px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #333;
}

.form-group input[type='text'],
.form-group input[type='number'],
.form-group textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  font-family: inherit;
}

.form-group input[type='text']:focus,
.form-group input[type='number']:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #4a90e2;
  box-shadow: 0 0 0 3px rgba(74, 144, 226, 0.1);
}

.form-group small {
  display: block;
  margin-top: 4px;
  color: #666;
  font-size: 12px;
}

.radio-group {
  display: flex;
  gap: 20px;
}

.radio-label {
  display: flex;
  align-items: center;
  cursor: pointer;
  font-weight: normal;
}

.radio-label input[type='radio'] {
  margin-right: 8px;
  cursor: pointer;
}

.modal-footer {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  padding: 20px;
  border-top: 1px solid #e0e0e0;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-primary {
  background-color: #4a90e2;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: #357abd;
}

.btn-secondary {
  background-color: #f0f0f0;
  color: #333;
}

.btn-secondary:hover:not(:disabled) {
  background-color: #e0e0e0;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error-message {
  margin-top: 15px;
  padding: 12px;
  background-color: #fee;
  color: #c33;
  border-radius: 4px;
  font-size: 14px;
}
</style>
