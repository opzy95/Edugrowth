import api from '../axios.js';

/**
 * Get the current tutor's profile data including subjects and qualifications
 * Fetches from /tutor/dashboard endpoint
 * @returns {Promise} Profile data or error
 */
export const getTutorProfile = async () => {
  try {
    console.log('[TutorProfile] Loading tutor profile...');
    const response = await api.get('/tutor/dashboard');
    
    console.log('[TutorProfile] Profile loaded successfully:', response.data);
    return {
      success: true,
      data: response.data.data || response.data,
    };
  } catch (error) {
    console.error('[TutorProfile] Error loading profile:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to load tutor profile',
      data: null,
    };
  }
};

/**
 * Update tutor's profile information
 * Saves changes to the backend /tutor/profile endpoint
 * Supports: first_name, last_name, title, location, biography, phone, core_subject_ids
 * @param {Object} profileData - Profile data to update
 * @returns {Promise} Updated profile or error
 */
export const updateTutorProfile = async (profileData) => {
  try {
    console.log('[TutorProfile] Updating profile...', profileData);
    // Call the tutor profile endpoint to save profile changes including core_subject_ids
    const response = await api.put('/tutor/profile', profileData);
    
    console.log('[TutorProfile] Profile updated successfully');
    return {
      success: true,
      data: response.data.data || response.data,
      message: response.data.message || 'Profile updated successfully',
    };
  } catch (error) {
    console.error('[TutorProfile] Error updating profile:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to update profile',
      data: null,
    };
  }
};

/**
 * Get tutor's qualifications
 * @returns {Promise} Qualifications list or error
 */
export const getTutorQualifications = async () => {
  try {
    console.log('[TutorProfile] Loading tutor qualifications...');
    const response = await api.get('/tutor/qualifications');
    
    console.log('[TutorProfile] Qualifications loaded successfully');
    return {
      success: true,
      data: response.data.data || response.data,
    };
  } catch (error) {
    console.error('[TutorProfile] Error loading qualifications:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to load qualifications',
      data: [],
    };
  }
};

/**
 * Add a new qualification
 * @param {Object} qualificationData - Qualification data
 * @returns {Promise} Created qualification or error
 */
export const addTutorQualification = async (qualificationData) => {
  try {
    console.log('[TutorProfile] Adding new qualification...', qualificationData);
    const response = await api.post('/tutor/qualifications', qualificationData);
    
    console.log('[TutorProfile] Qualification added successfully');
    return {
      success: true,
      data: response.data.data || response.data,
      message: response.data.message || 'Qualification added successfully',
    };
  } catch (error) {
    console.error('[TutorProfile] Error adding qualification:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to add qualification',
      data: null,
    };
  }
};

/**
 * Delete a qualification
 * @param {number} qualificationId - Qualification ID to delete
 * @returns {Promise} Success or error
 */
export const deleteTutorQualification = async (qualificationId) => {
  try {
    console.log('[TutorProfile] Deleting qualification...', qualificationId);
    const response = await api.delete(`/tutor/qualifications/${qualificationId}`);
    
    console.log('[TutorProfile] Qualification deleted successfully');
    return {
      success: true,
      message: response.data.message || 'Qualification deleted successfully',
    };
  } catch (error) {
    console.error('[TutorProfile] Error deleting qualification:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to delete qualification',
    };
  }
};

/**
 * Get tutor's notification preferences
 * @returns {Promise} Notification settings or error
 */
export const getTutorNotifications = async () => {
  try {
    console.log('[TutorProfile] Loading notification preferences...');
    const response = await api.get('/tutor/notifications');
    
    console.log('[TutorProfile] Notification preferences loaded successfully');
    return {
      success: true,
      data: response.data.data || response.data,
    };
  } catch (error) {
    console.error('[TutorProfile] Error loading notifications:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to load notification settings',
      data: [],
    };
  }
};

/**
 * Update tutor's notification preferences
 * @param {Object} notificationSettings - Notification settings to update
 * @returns {Promise} Updated settings or error
 */
export const updateTutorNotifications = async (notificationSettings) => {
  try {
    console.log('[TutorProfile] Updating notification preferences...', notificationSettings);
    const response = await api.put('/tutor/notifications', notificationSettings);
    
    console.log('[TutorProfile] Notification preferences updated successfully');
    return {
      success: true,
      data: response.data.data || response.data,
      message: response.data.message || 'Notification settings updated successfully',
    };
  } catch (error) {
    console.error('[TutorProfile] Error updating notifications:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to update notification settings',
      data: null,
    };
  }
};

/**
 * Get tutor's teaching statistics/growth data
 * @returns {Promise} Statistics data or error
 */
export const getTutorStatistics = async () => {
  try {
    console.log('[TutorProfile] Loading tutor statistics...');
    const response = await api.get('/tutor/statistics');
    
    console.log('[TutorProfile] Statistics loaded successfully');
    return {
      success: true,
      data: response.data.data || response.data,
    };
  } catch (error) {
    console.error('[TutorProfile] Error loading statistics:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to load statistics',
      data: {},
    };
  }
};

/**
 * Get all documents for the tutor
 * @returns {Promise} Documents list or error
 */
export const getTutorDocuments = async () => {
  try {
    console.log('[TutorProfile] Loading tutor documents...');
    const response = await api.get('/tutor/documents');
    
    console.log('[TutorProfile] Documents loaded successfully');
    return {
      success: true,
      data: response.data.data || response.data,
    };
  } catch (error) {
    console.error('[TutorProfile] Error loading documents:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to load documents',
      data: [],
    };
  }
};

/**
 * Upload a document file
 * @param {FormData} formData - FormData containing file and document_type
 * @returns {Promise} Uploaded document or error
 */
export const uploadDocument = async (formData) => {
  try {
    console.log('[TutorProfile] Uploading document...');
    const response = await api.post('/tutor/documents', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    console.log('[TutorProfile] Document uploaded successfully');
    return {
      success: true,
      data: response.data.data || response.data,
      message: response.data.message || 'Document uploaded successfully',
    };
  } catch (error) {
    console.error('[TutorProfile] Error uploading document:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to upload document',
      data: null,
    };
  }
};

/**
 * Submit/save all pending documents (batch save)
 * @param {Array} documents - Array of document IDs or document objects to save
 * @returns {Promise} Result or error
 */
export const submitDocuments = async (documents) => {
  try {
    console.log('[TutorProfile] Submitting documents...', documents);
    const response = await api.post('/tutor/documents/submit', { documents });
    
    console.log('[TutorProfile] Documents submitted successfully');
    return {
      success: true,
      data: response.data.data || response.data,
      message: response.data.message || 'Documents submitted successfully',
    };
  } catch (error) {
    console.error('[TutorProfile] Error submitting documents:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to submit documents',
      data: null,
    };
  }
};

/**
 * Delete a document
 * @param {number} documentId - Document ID to delete
 * @returns {Promise} Success or error
 */
export const deleteDocument = async (documentId) => {
  try {
    console.log('[TutorProfile] Deleting document...', documentId);
    const response = await api.delete(`/tutor/documents/${documentId}`);
    
    console.log('[TutorProfile] Document deleted successfully');
    return {
      success: true,
      message: response.data.message || 'Document deleted successfully',
    };
  } catch (error) {
    console.error('[TutorProfile] Error deleting document:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to delete document',
    };
  }
};

/**
 * Upload tutor avatar
 * @param {FormData} formData - FormData containing avatar file
 * @returns {Promise} Avatar URL or error
 */
export const uploadAvatar = async (formData) => {
  try {
    console.log('[TutorProfile] Uploading avatar...');
    const response = await api.post('/tutor/upload-avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    console.log('[TutorProfile] Avatar uploaded successfully:', response.data);
    return {
      success: true,
      avatar_url: response.data.avatar_url || response.data.data?.avatar_url || response.data.data?.path,
      data: response.data.data || response.data,
      message: response.data.message || 'Avatar uploaded successfully',
    };
  } catch (error) {
    console.error('[TutorProfile] Error uploading avatar:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to upload avatar',
      avatar_url: null,
    };
  }
};

/**
 * Update tutor's core subject IDs (selected course IDs)
 * @param {Array} coreSubjectIds - Array of course IDs to mark as core subjects
 * @returns {Promise} Result or error
 */
export const updateCoreSubjects = async (coreSubjectIds) => {
  try {
    console.log('[TutorProfile] Updating core subjects...', coreSubjectIds);
    const response = await api.put('/tutor/core-subjects', { core_subject_ids: coreSubjectIds });
    
    console.log('[TutorProfile] Core subjects updated successfully');
    return {
      success: true,
      data: response.data.data || response.data,
      message: response.data.message || 'Core subjects updated successfully',
    };
  } catch (error) {
    console.error('[TutorProfile] Error updating core subjects:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to update core subjects',
      data: null,
    };
  }
};

/**
 * Update tutor's qualifications (batch save)
 * @param {Array} qualifications - Array of qualification objects
 * @returns {Promise} Updated qualifications or error
 */
export const updateQualifications = async (qualifications) => {
  try {
    console.log('[TutorProfile] Updating qualifications...', qualifications);
    const response = await api.put('/tutor/qualifications', { qualifications });
    
    console.log('[TutorProfile] Qualifications updated successfully');
    return {
      success: true,
      data: response.data.data || response.data,
      message: response.data.message || 'Qualifications updated successfully',
    };
  } catch (error) {
    console.error('[TutorProfile] Error updating qualifications:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to update qualifications',
      data: null,
    };
  }
};
