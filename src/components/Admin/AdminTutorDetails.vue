<template>
  <div class="atd-shell">
    <!-- Sidebar -->
    <aside class="atd-sidebar">
      <div class="atd-sidebar-brand">
        <div class="atd-brand-mark">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path
              d="M12 3 1 9l11 6 9-4.91V17h2V9L12 3zm0 10.5L4.5 9 12 5l7.5 4-7.5 4.5zM5 13.18v4.4c0 1.1 3.13 2.42 7 2.42s7-1.32 7-2.42v-4.4l-7 3.82-7-3.82z"
            />
          </svg>
        </div>
        <div>
          <div class="atd-brand-text-title">EduGrowth</div>
          <div class="atd-brand-text-subtitle">ADMIN PORTAL</div>
        </div>
      </div>

      <nav class="atd-sidebar-nav">
        <router-link class="atd-nav-item" to="/admin">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
          </svg>
          <span>Overview</span>
        </router-link>
        <router-link class="atd-nav-item" :class="{ active: $route.path.includes('/admin/students') }" to="/admin/students">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
          <span>Students</span>
        </router-link>
        <router-link class="atd-nav-item" :class="{ active: $route.path.includes('/admin/tutors') }" to="/admin/tutors">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <circle cx="12" cy="8" r="4" />
            <path d="M5 21c0-3.87 3.13-7 7-7s7 3.13 7 7" />
            <path d="M16 8.5c1.5-.5 2.5-2 2.5-3.5" />
          </svg>
          <span>Tutors</span>
        </router-link>
        <router-link class="atd-nav-item" to="/admin/courses">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
          </svg>
          <span>Courses</span>
        </router-link>
      </nav>

      <div class="atd-sidebar-footer">
        <div class="atd-admin-card">
          <img
            class="atd-admin-avatar"
            src="https://i.pravatar.cc/100?img=52"
            alt="Dr. Aris Thorne"
          />
          <div>
            <div class="atd-admin-name">Dr. Aris Thorne</div>
            <div class="atd-admin-role">Lead Administrator</div>
          </div>
        </div>
      </div>
    </aside>

    <!-- Main -->
    <div class="atd-main">
      <!-- Topbar -->
      <header class="atd-topbar">
        <button class="atd-back-btn" @click="goBack">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          <span>Back to Tutors</span>
        </button>
        <div class="atd-topbar-actions">
          <button class="atd-icon-btn" aria-label="Notifications">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            <span class="dot"></span>
          </button>
        </div>
      </header>

      <!-- Content -->
      <main class="atd-content">
        <div v-if="loading" class="atd-loading">Loading tutor details...</div>
        
        <div v-if="errorMessage" class="atd-error">{{ errorMessage }}</div>
        
        <div v-if="!loading && !errorMessage && tutor" class="atd-details-container">
          <!-- Tutor Profile Header -->
          <div class="atd-profile-card">
            <div class="atd-profile-header">
              <div class="atd-profile-avatar-wrapper">
                <img
                  v-if="tutor.avatar"
                  class="atd-profile-avatar"
                  :src="tutor.avatar"
                  :alt="tutor.name"
                  @error="handleAvatarError"
                />
                <div v-else class="atd-profile-avatar-initials">
                  {{ tutor.initials }}
                </div>
              </div>
              <div class="atd-profile-info">
                <div class="atd-profile-top">
                  <div>
                    <h1 class="atd-profile-name">{{ tutor.name }}</h1>
                    <p v-if="tutor.title" class="atd-profile-title">{{ tutor.title }}</p>
                  </div>
                  <div class="atd-profile-badge">
                    <span
                      class="atd-status-badge"
                      :class="statusClass(tutor.status)"
                    >
                      <span class="atd-status-dot"></span>
                      {{ tutor.status }}
                    </span>
                  </div>
                </div>
                <p class="atd-profile-email">{{ tutor.email }}</p>
              </div>
              <div class="atd-profile-actions">
                <button
                  class="atd-btn-approve"
                  @click="toggleTutorApproval"
                  :disabled="updatingApproval"
                >
                  {{ isTutorApproved ? 'Unapprove Tutor' : 'Approve Tutor' }}
                </button>
              </div>
            </div>
          </div>

          <!-- Personal Information Section -->
          <div class="atd-section-card">
            <h2 class="atd-section-title">Personal Information</h2>
            <div class="atd-info-grid">
              <div class="atd-info-item">
                <span class="atd-info-label">First Name</span>
                <span class="atd-info-value">{{ tutor.first_name || '-' }}</span>
              </div>
              <div class="atd-info-item">
                <span class="atd-info-label">Last Name</span>
                <span class="atd-info-value">{{ tutor.last_name || '-' }}</span>
              </div>
              <div class="atd-info-item">
                <span class="atd-info-label">Email</span>
                <span class="atd-info-value">{{ tutor.email || '-' }}</span>
              </div>
              <div class="atd-info-item">
                <span class="atd-info-label">Phone Number</span>
                <span class="atd-info-value">{{ tutor.phone || tutor.phone_number || '-' }}</span>
              </div>
              <div class="atd-info-item">
                <span class="atd-info-label">Role</span>
                <span class="atd-info-value atd-role-badge">{{ tutor.role || tutor.user_type || 'Tutor' }}</span>
              </div>
              <div class="atd-info-item">
                <span class="atd-info-label">Location</span>
                <span class="atd-info-value">{{ tutor.location || tutor.city || '-' }}</span>
              </div>
            </div>
          </div>

          <!-- Professional Information Section -->
          <div class="atd-section-card">
            <h2 class="atd-section-title">Professional Information</h2>
            <div class="atd-info-grid-2col">
              <div class="atd-info-item">
                <span class="atd-info-label">Total Students</span>
                <span class="atd-info-value atd-large">{{ tutor.students || 0 }}</span>
              </div>
              <div class="atd-info-item">
                <span class="atd-info-label">Rating</span>
                <span class="atd-info-value atd-large">{{ (tutor.rating || 0).toFixed(1) }}/5.0</span>
              </div>
            </div>
          </div>

          <!-- Biography Section -->
          <div v-if="tutor.biography" class="atd-section-card">
            <h2 class="atd-section-title">Biography</h2>
            <div class="atd-biography">
              {{ tutor.biography }}
            </div>
          </div>

          <!-- Subjects/Courses Section -->
          <div class="atd-section-card">
            <div class="atd-section-header">
              <h2 class="atd-section-title">Courses Taught</h2>
              <span class="atd-document-count">{{ courses.length }} course(s)</span>
            </div>
            
            <div v-if="loadingCourses" class="atd-loading-small">Loading courses...</div>
            
            <div v-if="!loadingCourses && courses.length > 0" class="atd-courses-list">
              <div
                v-for="course in courses"
                :key="course.id"
                class="atd-course-item"
              >
                <div class="atd-course-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                  </svg>
                </div>
                <div class="atd-course-info">
                  <div class="atd-course-name">{{ course.name }}</div>
                  <div class="atd-course-meta">
                    <span v-if="course.code" class="atd-course-code">{{ course.code }}</span>
                    <span class="atd-course-type" :class="'atd-type-' + course.type">{{ course.type }}</span>
                    <span v-if="course.price && course.price !== '0.00'" class="atd-course-price">${{ course.price }}</span>
                  </div>
                  <p v-if="course.description" class="atd-course-description">{{ course.description }}</p>
                </div>
                <div class="atd-course-stats">
                  <div class="atd-course-stat">
                    <span class="atd-stat-label">Students</span>
                    <span class="atd-stat-number">{{ course.students }}</span>
                  </div>
                  <div class="atd-course-stat">
                    <span class="atd-stat-label">Lessons</span>
                    <span class="atd-stat-number">{{ course.lessons }}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div v-if="!loadingCourses && courses.length === 0" class="atd-empty-state">
              No courses found
            </div>
          </div>

          <!-- Documents Section -->
          <div class="atd-section-card">
            <div class="atd-section-header">
              <h2 class="atd-section-title">Verification Documents</h2>
              <span class="atd-document-count">{{ documents.length }} document(s)</span>
            </div>
            
            <div v-if="loadingDocuments" class="atd-loading-small">Loading documents...</div>
            
            <div v-if="!loadingDocuments && documents.length > 0" class="atd-documents-list">
              <div
                v-for="doc in documents"
                :key="doc.id"
                class="atd-document-item"
              >
                <div class="atd-document-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                </div>
                <div class="atd-document-info">
                  <div class="atd-document-name">{{ doc.document_name || doc.name || 'Untitled Document' }}</div>
                  <div class="atd-document-meta">
                    <span class="atd-document-type">{{ doc.document_type || 'Unknown' }}</span>
                    <span v-if="doc.created_at" class="atd-document-date">
                      Uploaded: {{ formatDate(doc.created_at) }}
                    </span>
                  </div>
                </div>
                <div class="atd-document-actions">
                  <button
                    v-if="doc.file_path || doc.file_url"
                    @click="viewDocumentInModal(doc)"
                    class="atd-btn-view-doc"
                  >
                    View
                  </button>
                </div>
              </div>
            </div>
            
            <div v-if="!loadingDocuments && documents.length === 0" class="atd-empty-state">
              No documents uploaded yet
            </div>
          </div>
        </div>
      </main>
    </div>

    <!-- Document View Modal -->
    <div v-if="showDocumentModal" class="atd-modal-overlay" @click="closeDocumentModal">
      <div class="atd-modal-content" @click.stop>
        <div class="atd-modal-header">
          <div class="atd-modal-title">
            <div class="atd-modal-document-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
            </div>
            <div>
              <h3>{{ selectedDocument?.document_name || selectedDocument?.name || 'Document' }}</h3>
              <p class="atd-modal-document-type">{{ selectedDocument?.document_type || 'Unknown Type' }}</p>
            </div>
          </div>
          <button class="atd-modal-close" @click="closeDocumentModal" aria-label="Close modal">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        
        <div class="atd-modal-body">
          <div v-if="loadingDocumentContent" class="atd-modal-loading">
            <div class="atd-loading-spinner"></div>
            <p>Loading document...</p>
          </div>
          
          <div v-else-if="documentContentError" class="atd-modal-error">
            <div class="atd-error-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="15" y1="9" x2="9" y2="15"/>
                <line x1="9" y1="9" x2="15" y2="15"/>
              </svg>
            </div>
            <h4>Failed to Load Document</h4>
            <p>{{ documentContentError }}</p>
            <div v-if="documentContent" class="atd-debug-info">
              <details>
                <summary>Debug Info</summary>
                <p><strong>Attempted URL:</strong> <code>{{ documentContent }}</code></p>
                <p><strong>Original file path:</strong> <code>{{ selectedDocument?.file_path || selectedDocument?.file_url || 'Not available' }}</code></p>
              </details>
            </div>
            <div class="atd-modal-error-actions">
              <button class="atd-btn-retry" @click="viewDocumentInModal(selectedDocument)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="23 4 23 10 17 10"/>
                  <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
                </svg>
                Retry
              </button>
              <a 
                :href="getDocumentUrl(selectedDocument)" 
                target="_blank" 
                class="atd-btn-external"
                rel="noopener noreferrer"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                  <polyline points="15 3 21 3 21 9"/>
                  <line x1="10" y1="14" x2="21" y2="3"/>
                </svg>
                Open in New Tab
              </a>
            </div>
          </div>
          
          <div v-else-if="documentContent" class="atd-modal-document">
            <!-- Image Document -->
            <div v-if="isImageDocument(selectedDocument)" class="atd-document-image-container">
              <img 
                :src="documentContent" 
                :alt="selectedDocument?.document_name || 'Document'"
                class="atd-document-image"
                @error="handleDocumentImageError"
              />
            </div>
            
            <!-- PDF Document -->
            <div v-else-if="isPdfDocument(selectedDocument)" class="atd-document-pdf-container">
              <iframe
                :src="documentContent"
                class="atd-document-pdf"
                frameborder="0"
                @error="handleDocumentPdfError"
              ></iframe>
              <div class="atd-pdf-fallback">
                <p>PDF viewer not supported in your browser?</p>
                <a 
                  :href="documentContent" 
                  target="_blank" 
                  class="atd-btn-download"
                  rel="noopener noreferrer"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                    <polyline points="7 10 12 15 17 10"/>
                    <line x1="12" y1="15" x2="12" y2="3"/>
                  </svg>
                  Download PDF
                </a>
              </div>
            </div>
            
            <!-- Unsupported Document -->
            <div v-else class="atd-document-unsupported">
              <div class="atd-unsupported-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" y1="13" x2="8" y2="13"/>
                  <line x1="16" y1="17" x2="8" y2="17"/>
                  <polyline points="10 9 9 9 8 9"/>
                </svg>
              </div>
              <h4>Preview Not Available</h4>
              <p>This file type cannot be previewed in the browser.</p>
              <a 
                :href="documentContent" 
                target="_blank" 
                class="atd-btn-download"
                rel="noopener noreferrer"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="7 10 12 15 17 10"/>
                  <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                Download Document
              </a>
            </div>
          </div>
        </div>
        
        <div class="atd-modal-footer">
          <div class="atd-modal-document-info">
            <span class="atd-modal-info-item">
              <strong>Type:</strong> {{ selectedDocument?.document_type || 'Unknown' }}
            </span>
            <span v-if="selectedDocument?.created_at" class="atd-modal-info-item">
              <strong>Uploaded:</strong> {{ formatDate(selectedDocument.created_at) }}
            </span>
            <span v-if="selectedDocument?.original_filename" class="atd-modal-info-item">
              <strong>Filename:</strong> {{ selectedDocument.original_filename }}
            </span>
          </div>
          <div class="atd-modal-actions">
            <a 
              v-if="documentContent" 
              :href="documentContent" 
              target="_blank" 
              class="atd-btn-external-small"
              rel="noopener noreferrer"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                <polyline points="15 3 21 3 21 9"/>
                <line x1="10" y1="14" x2="21" y2="3"/>
              </svg>
              Open External
            </a>
            <button class="atd-btn-close" @click="closeDocumentModal">Close</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from "../../axios";
import { extractAvatarUrl } from "../../utils/urlHelpers.js";

export default {
  name: "AdminTutorDetails",
  data() {
    return {
      tutor: null,
      courses: [],
      documents: [],
      loading: true,
      loadingCourses: false,
      loadingDocuments: false,
      errorMessage: "",
      updatingApproval: false,
      
      // Modal state
      showDocumentModal: false,
      selectedDocument: null,
      documentContent: null,
      loadingDocumentContent: false,
      documentContentError: null,
    };
  },
  computed: {
    isTutorApproved() {
      return (
        this.tutor?.is_verified === true ||
        this.tutor?.status === "Active"
      );
    },
  },
  mounted() {
    this.loadTutorDetails();
  },
  beforeUnmount() {
    // Clean up event listeners
    if (this.showDocumentModal) {
      window.document.removeEventListener('keydown', this.handleModalKeydown);
    }
  },
  methods: {
    async loadTutorDetails() {
      this.loading = true;
      this.errorMessage = "";

      const tutorId = this.$route.params.id;

      try {
        // Try multiple possible endpoints
        const endpoints = [
          `/admin/tutors/${tutorId}`,
          `/tutors/${tutorId}`,
          `/admin/users/${tutorId}`,
          `/users/${tutorId}`,
        ];

        let tutorData = null;

        for (const endpoint of endpoints) {
          try {
            const response = await api.get(endpoint);
            tutorData = response.data?.data || response.data;
            console.log(`Loaded tutor from ${endpoint}:`, tutorData);
            break;
          } catch (error) {
            if (error?.response?.status !== 404) {
              throw error;
            }
          }
        }

        if (!tutorData) {
          this.errorMessage = "Tutor not found";
          this.loading = false;
          return;
        }

        // Normalize subjects
        let subjects = [];
        if (tutorData.subjects) {
          if (Array.isArray(tutorData.subjects)) {
            subjects = tutorData.subjects;
          } else if (typeof tutorData.subjects === 'string') {
            // Try to parse as JSON
            try {
              subjects = JSON.parse(tutorData.subjects);
              if (!Array.isArray(subjects)) {
                subjects = [tutorData.subjects];
              }
            } catch {
              subjects = [tutorData.subjects];
            }
          } else {
            subjects = [tutorData.subjects];
          }
        }
        
        // Filter out empty values
        subjects = subjects.filter(s => s && String(s).trim());

        // Normalize avatar URL using utility function
        const avatarUrl = extractAvatarUrl(tutorData);
        
        console.log('Avatar URL processing:', {
          raw: tutorData.avatar || tutorData.profile_photo,
          final: avatarUrl,
        });
        console.log('Normalized tutor data:', {
          id: tutorData.id,
          name: tutorData.name,
          first_name: tutorData.first_name,
          last_name: tutorData.last_name,
          email: tutorData.email,
          phone: tutorData.phone || tutorData.phone_number,
          role: tutorData.role || tutorData.user_type,
          title: tutorData.title,
          location: tutorData.location || tutorData.city,
          biography: tutorData.biography,
          avatar: avatarUrl,
          subjects: subjects,
          rating: tutorData.rating,
          students: tutorData.students,
        });

        // Normalize tutor data
        this.tutor = {
          id: tutorData.id,
          name: tutorData.name || tutorData.full_name || "Unknown",
          first_name: tutorData.first_name || "",
          last_name: tutorData.last_name || "",
          email: tutorData.email || "",
          phone: tutorData.phone || tutorData.phone_number || "",
          avatar: avatarUrl,
          initials: this.getInitials(tutorData.name || tutorData.full_name || "TU"),
          role: tutorData.role || tutorData.user_type || "Tutor",
          title: tutorData.title || "",
          location: tutorData.location || tutorData.city || "",
          biography: tutorData.biography || tutorData.bio || "",
          subjects: subjects,
          rating: Number(tutorData.rating || tutorData.average_rating || 0),
          students: Number(tutorData.students || tutorData.student_count || 0),
          status: tutorData.is_verified || tutorData.is_approved 
            ? "Active" 
            : tutorData.status || "Pending",
          is_verified: tutorData.is_verified || tutorData.is_approved || false,
        };

        // Load documents and courses
        await this.loadCourses();
        await this.loadDocuments();
      } catch (error) {
        console.error("Error loading tutor details:", error);
        this.errorMessage = 
          error?.response?.data?.message || 
          "Failed to load tutor details";
      } finally {
        this.loading = false;
      }
    },
    async loadDocuments() {
      this.loadingDocuments = true;
      const tutorId = this.$route.params.id;

      try {
        // Try multiple possible endpoints for documents
        const endpoints = [
          `/admin/tutors/${tutorId}/documents`,
          `/tutors/${tutorId}/documents`,
          `/admin/users/${tutorId}/documents`,
          `/users/${tutorId}/documents`,
        ];

        for (const endpoint of endpoints) {
          try {
            const response = await api.get(endpoint);
            const docData = Array.isArray(response.data?.data) 
              ? response.data.data 
              : Array.isArray(response.data) 
              ? response.data 
              : [];
            
            console.log(`Documents from ${endpoint}:`, docData);
            
            // Add detailed logging for each document to help debug URL issues
            docData.forEach((doc, index) => {
              console.log(`[AdminTutorDetails] Document ${index + 1}:`, {
                id: doc.id,
                document_name: doc.document_name,
                document_type: doc.document_type,
                file_path: doc.file_path,
                file_url: doc.file_url,
                original_filename: doc.original_filename,
                status: doc.status,
                generatedUrl: this.getDocumentUrl(doc)
              });
            });
            
            this.documents = docData;
            break;
          } catch (error) {
            if (error?.response?.status !== 404) {
              console.error(`Error loading documents from ${endpoint}:`, error);
            }
          }
        }
        
        console.log('Final documents loaded:', this.documents);
      } catch (error) {
        console.error("Error loading documents:", error);
      } finally {
        this.loadingDocuments = false;
      }
    },
    async loadCourses() {
      this.loadingCourses = true;
      const tutorId = this.$route.params.id;

      try {
        // Try multiple possible endpoints for courses
        const endpoints = [
          `/courses?tutor_id=${tutorId}`,
          `/admin/courses?tutor_id=${tutorId}`,
          `/api/courses?tutor_id=${tutorId}`,
          `/api/admin/courses?tutor_id=${tutorId}`,
          `/admin/tutors/${tutorId}/courses`,
          `/tutors/${tutorId}/courses`,
        ];

        for (const endpoint of endpoints) {
          try {
            const response = await api.get(endpoint);
            let courseData = [];
            
            if (Array.isArray(response.data?.data)) {
              courseData = response.data.data;
            } else if (Array.isArray(response.data)) {
              courseData = response.data;
            }
            
            // Filter courses by tutor_id to ensure we only show courses for this specific tutor
            const filteredCourses = courseData.filter(course => 
              course.tutor_id == tutorId || course.instructor_id == tutorId
            );
            
            console.log(`Courses from ${endpoint}:`, courseData);
            console.log(`Filtered courses for tutor ${tutorId}:`, filteredCourses);
            
            // Normalize course data
            this.courses = filteredCourses.map((course, index) => ({
              id: course.id || index,
              name: course.title || course.name || 'Untitled Course',
              description: course.description || '',
              code: course.code || course.course_code || '',
              students: course.students || course.student_count || course.enrolled_count || 0,
              lessons: course.lessons || course.lesson_count || 0,
              type: course.type || 'free',
              price: course.price || '0.00',
            }));
            
            console.log('Final normalized courses:', this.courses);
            break;
          } catch (error) {
            if (error?.response?.status !== 404) {
              console.error(`Error loading courses from ${endpoint}:`, error);
            }
          }
        }
        
        console.log(`Total courses loaded for tutor ${tutorId}:`, this.courses.length);
      } catch (error) {
        console.error("Error loading courses:", error);
      } finally {
        this.loadingCourses = false;
      }
    },
    async toggleTutorApproval() {
      if (this.updatingApproval) return;

      this.updatingApproval = true;
      const newApprovalStatus = !this.isTutorApproved;

      try {
        const payload = {
          is_verified: newApprovalStatus,
          is_approved: newApprovalStatus,
          approved: newApprovalStatus,
        };

        const endpoints = [
          { method: "put", url: `/admin/tutors/${this.tutor.id}/approve`, data: payload },
          { method: "post", url: `/admin/tutors/${this.tutor.id}/approve`, data: payload },
          { method: "patch", url: `/admin/tutors/${this.tutor.id}`, data: payload },
        ];

        let success = false;
        for (const endpoint of endpoints) {
          try {
            await api.request(endpoint);
            success = true;
            break;
          } catch (error) {
            if (error?.response?.status !== 404) {
              throw error;
            }
          }
        }

        // Update local state
        this.tutor.is_verified = newApprovalStatus;
        this.tutor.status = newApprovalStatus ? "Active" : "Pending";

        alert(
          success
            ? `Tutor ${newApprovalStatus ? "approved" : "unapproved"} successfully`
            : `Tutor ${newApprovalStatus ? "approved" : "unapproved"} locally (server endpoint not available)`
        );
      } catch (error) {
        console.error("Error updating tutor approval:", error);
        alert("Failed to update tutor approval status");
      } finally {
        this.updatingApproval = false;
      }
    },
    getInitials(name) {
      return (name || "TU")
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();
    },
    statusClass(status) {
      if (status === "Active") return "atd-status-active";
      if (status === "Pending") return "atd-status-pending";
      return "atd-status-review";
    },
    formatDate(dateString) {
      if (!dateString) return "";
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    },
    getDocumentUrl(doc) {
      const filePath = doc.file_path || doc.file_url;
      if (!filePath) return "#";
      
      // If it's already a full URL, return it (after normalizing domain if needed)
      if (filePath.startsWith("http")) {
        // Fix domain mismatch like we do for avatars
        if (filePath.includes('edugrowth-backenddd.test')) {
          return filePath.replace('edugrowth-backenddd.test', '127.0.0.1:8000');
        }
        return filePath;
      }
      
      // Otherwise, construct the URL
      // Get base URL without the /api suffix for storage files
      let baseUrl = api.defaults.baseURL || "http://127.0.0.1:8000";
      if (baseUrl.endsWith('/api')) {
        baseUrl = baseUrl.slice(0, -4); // Remove '/api'
      }
      
      // Ensure proper path formatting
      const cleanPath = filePath.startsWith('/') ? filePath : `/${filePath}`;
      const finalUrl = `${baseUrl}${cleanPath.startsWith('/storage') ? cleanPath : `/storage${cleanPath}`}`;
      
      console.log('[AdminTutorDetails] Document URL construction:', {
        originalPath: filePath,
        baseUrl,
        finalUrl
      });
      
      return finalUrl;
    },
    goBack() {
      this.$router.push({ name: "AdminTutors" });
    },
    handleAvatarError() {
      // If avatar fails to load, fall back to initials
      if (this.tutor) {
        this.tutor.avatar = null;
      }
    },
    
    // Document Modal Methods
    async viewDocumentInModal(doc) {
      this.selectedDocument = doc;
      this.showDocumentModal = true;
      this.loadingDocumentContent = true;
      this.documentContentError = null;
      this.documentContent = null;
      
      // Add keyboard event listener for Escape key
      window.document.addEventListener('keydown', this.handleModalKeydown);
      
      try {
        console.log('[AdminTutorDetails] Opening document modal for:', doc);
        
        const documentUrl = this.getDocumentUrl(doc);
        
        if (!documentUrl || documentUrl === '#') {
          throw new Error('Document URL not available. Check file_path or file_url in document data.');
        }
        
        console.log('[AdminTutorDetails] Generated document URL:', documentUrl);
        
        // Test if the URL is accessible by trying to fetch it (for images) or just use it (for PDFs)
        if (this.isImageDocument(doc)) {
          // For images, test if the URL is accessible
          await this.testImageUrl(documentUrl);
          this.documentContent = documentUrl;
        } else if (this.isPdfDocument(doc)) {
          // For PDFs, we'll load them directly
          this.documentContent = documentUrl;
        } else {
          // For other file types, provide download link
          this.documentContent = documentUrl;
        }
        
      } catch (error) {
        console.error('Error loading document:', error);
        console.error('Document data:', doc);
        this.documentContentError = error.message || 'Failed to load document';
      } finally {
        this.loadingDocumentContent = false;
      }
    },
    
    // Test if image URL is accessible
    async testImageUrl(url) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(true);
        img.onerror = () => reject(new Error(`Failed to load image from: ${url}. The file may be corrupted, not accessible, or the URL may be incorrect.`));
        img.src = url;
      });
    },
    
    closeDocumentModal() {
      this.showDocumentModal = false;
      this.selectedDocument = null;
      this.documentContent = null;
      this.documentContentError = null;
      this.loadingDocumentContent = false;
      
      // Remove keyboard event listener
      window.document.removeEventListener('keydown', this.handleModalKeydown);
    },
    
    handleModalKeydown(event) {
      if (event.key === 'Escape' && this.showDocumentModal) {
        this.closeDocumentModal();
      }
    },
    
    isImageDocument(doc) {
      if (!doc) return false;
      const filename = doc.original_filename || doc.file_path || '';
      const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.svg'];
      return imageExtensions.some(ext => filename.toLowerCase().endsWith(ext));
    },
    
    isPdfDocument(doc) {
      if (!doc) return false;
      const filename = doc.original_filename || doc.file_path || '';
      return filename.toLowerCase().endsWith('.pdf');
    },
    
    handleDocumentImageError() {
      const url = this.documentContent;
      console.error('Failed to load document image:', url);
      this.documentContentError = `Failed to load image from: ${url}. The file may be corrupted or not accessible.`;
    },
    
    handleDocumentPdfError() {
      const url = this.documentContent;
      console.error('Failed to load document PDF:', url);
      this.documentContentError = 'Failed to load PDF. Your browser may not support PDF viewing or the file may be corrupted.';
    },
  },
};
</script>

<style src="./AdminTutorDetails.css"></style>
