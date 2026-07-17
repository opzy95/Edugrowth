import api from '../axios.js';

/**
 * Get the current student's profile data
 * @returns {Promise} Profile data or error
 */
export const getStudentProfile = async () => {
  try {
    console.log('[StudentProfile] Loading student profile...');
    const response = await api.get('/student/profile');
    
    console.log('[StudentProfile] Full response:', response);
    console.log('[StudentProfile] Response data:', response.data);
    
    // Handle different response structures
    let profileData = response.data.data || response.data;
    
    // If response.data has 'message' and 'data' keys, extract the data
    if (response.data.message && response.data.data) {
      profileData = response.data.data;
    } else if (response.data.message && !response.data.data) {
      // If only message exists, use the whole response.data as profile
      profileData = response.data;
    }
    
    // Normalize field names from API response
    // Backend returns phone_number but frontend expects phone
    if (profileData && profileData.phone_number && !profileData.phone) {
      profileData.phone = profileData.phone_number;
      console.log('[StudentProfile] Mapped phone_number to phone:', profileData.phone);
    }
    
    // Ensure we have a location field
    if (profileData && !profileData.location && profileData.location === undefined) {
      profileData.location = '';
    }
    
    // Ensure we have school_name
    if (profileData && !profileData.school_name) {
      profileData.school_name = 'School Name';
    }
    
    console.log('[StudentProfile] Profile loaded successfully:', profileData);
    
    return {
      success: true,
      data: profileData,
    };
  } catch (error) {
    console.error('[StudentProfile] Error loading profile:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to load student profile',
      data: null,
    };
  }
};

/**
 * Update student's personal information
 * @param {Object} profileData - Profile data to update
 * @returns {Promise} Updated profile or error
 */
export const updateStudentProfile = async (profileData) => {
  try {
    console.log('[StudentProfile] Updating profile...', profileData);
    const response = await api.put('/student/profile', profileData);
    
    console.log('[StudentProfile] Profile updated successfully');
    return {
      success: true,
      data: response.data.data || response.data,
      message: response.data.message || 'Profile updated successfully',
    };
  } catch (error) {
    console.error('[StudentProfile] Error updating profile:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to update profile',
      data: null,
    };
  }
};

/**
 * Get student's academic goals
 * @returns {Promise} Goals list or error
 */
export const getStudentGoals = async () => {
  try {
    console.log('[StudentProfile] Loading student goals...');
    const response = await api.get('/student/goals');
    
    console.log('[StudentProfile] Goals loaded successfully');
    return {
      success: true,
      data: response.data.data || response.data,
    };
  } catch (error) {
    console.error('[StudentProfile] Error loading goals:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to load goals',
      data: [],
    };
  }
};

/**
 * Add a new academic goal
 * @param {Object} goalData - Goal data
 * @returns {Promise} Created goal or error
 */
export const addStudentGoal = async (goalData) => {
  try {
    console.log('[StudentProfile] Adding new goal...', goalData);
    const response = await api.post('/student/goals', goalData);
    
    console.log('[StudentProfile] Goal added successfully');
    return {
      success: true,
      data: response.data.data || response.data,
      message: response.data.message || 'Goal added successfully',
    };
  } catch (error) {
    console.error('[StudentProfile] Error adding goal:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to add goal',
      data: null,
    };
  }
};

/**
 * Delete an academic goal
 * @param {number} goalId - Goal ID to delete
 * @returns {Promise} Success or error
 */
export const deleteStudentGoal = async (goalId) => {
  try {
    console.log('[StudentProfile] Deleting goal...', goalId);
    const response = await api.delete(`/student/goals/${goalId}`);
    
    console.log('[StudentProfile] Goal deleted successfully');
    return {
      success: true,
      message: response.data.message || 'Goal deleted successfully',
    };
  } catch (error) {
    console.error('[StudentProfile] Error deleting goal:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to delete goal',
    };
  }
};

/**
 * Update student's account settings
 * @param {Object} settings - Settings to update
 * @returns {Promise} Updated settings or error
 */
export const updateStudentSettings = async (settings) => {
  try {
    console.log('[StudentProfile] Updating account settings...', settings);
    const response = await api.put('/student/settings', settings);
    
    console.log('[StudentProfile] Settings updated successfully');
    return {
      success: true,
      data: response.data.data || response.data,
      message: response.data.message || 'Settings updated successfully',
    };
  } catch (error) {
    console.error('[StudentProfile] Error updating settings:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to update settings',
      data: null,
    };
  }
};

/**
 * Get student's growth/progress data
 * @returns {Promise} Growth data or error
 */
export const getStudentGrowth = async () => {
  try {
    console.log('[StudentProfile] Loading student growth data...');
    const response = await api.get('/student/growth');
    
    console.log('[StudentProfile] Growth data loaded successfully');
    return {
      success: true,
      data: response.data.data || response.data,
    };
  } catch (error) {
    console.error('[StudentProfile] Error loading growth data:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to load growth data',
      data: {
        level: 0,
        currentXP: 0,
        requiredXP: 0,
      },
    };
  }
};

/**
 * Upload student's profile avatar
 * @param {FormData} formData - FormData containing avatar file
 * @returns {Promise} Avatar URL or error
 */
export const uploadAvatar = async (formData) => {
  try {
    console.log('[StudentProfile] Uploading avatar...');
    const response = await api.post('/student/upload-avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    console.log('[StudentProfile] Avatar uploaded successfully');
    return {
      success: true,
      avatar_url: response.data.avatar_url || response.data.data?.avatar_url,
      message: response.data.message || 'Avatar uploaded successfully',
    };
  } catch (error) {
    console.error('[StudentProfile] Error uploading avatar:', error?.response?.data || error?.message);
    return {
      success: false,
      error: error?.response?.data?.message || 'Failed to upload avatar',
      avatar_url: null,
    };
  }
};
