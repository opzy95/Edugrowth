import api from '../axios.js';

/**
 * Validates course form data
 * @param {Object} form - Form object with title, description, type, price
 * @returns {Object} - { isValid: boolean, error: string | null }
 */
export const validateCourse = (form) => {
  if (!form.title || !form.title.trim()) {
    return { isValid: false, error: 'Title is required' };
  }

  if (!form.description || !form.description.trim()) {
    return { isValid: false, error: 'Description is required' };
  }

  if (!form.type) {
    return { isValid: false, error: 'Course type is required' };
  }

  if (form.type === 'paid' && (!form.price || form.price <= 0)) {
    return { isValid: false, error: 'Price must be greater than 0 for paid courses' };
  }

  return { isValid: true, error: null };
};

/**
 * Formats course form data for API submission
 * @param {Object} form - Form object with title, description, type, price
 * @returns {Object} - Formatted payload for API
 */
export const formatCoursePayload = (form) => {
  return {
    title: form.title.trim(),
    description: form.description.trim(),
    type: form.type,
    price: form.type === 'free' ? 0 : form.price,
  };
};

/**
 * Checks if a course with the same title already exists
 * @param {String} title - Course title to check
 * @returns {Promise} - { exists: boolean, course?: Object }
 */
export const checkCourseExists = async (title) => {
  try {
    // Try to fetch all courses/subjects to check for duplicates
    const endpoints = ['/tutor/courses', '/subjects', '/courses'];
    
    for (const endpoint of endpoints) {
      try {
        const response = await api.get(endpoint);
        const courses = response?.data?.data || response?.data?.courses || response?.data || [];
        
        if (Array.isArray(courses)) {
          const existing = courses.find(
            (c) => (c.title || c.name || '').toLowerCase().trim() === title.toLowerCase().trim()
          );
          
          if (existing) {
            return { exists: true, course: existing };
          }
        }
      } catch (error) {
        // Continue to next endpoint
        if (error?.response?.status === 404) continue;
        throw error;
      }
    }
    
    return { exists: false };
  } catch (error) {
    console.warn('[Course Check] Error checking for duplicates:', error?.message);
    // On error, allow creation (don't block)
    return { exists: false };
  }
};

/**
 * Creates a new course/subject
 * @param {Object} courseData - Course data with title, description, type, price
 * @returns {Promise} - API response
 */
export const createCourse = async (courseData) => {
  try {
    // Check if course with same title already exists
    const { exists, course } = await checkCourseExists(courseData.title);
    
    if (exists) {
      return {
        success: false,
        error: `A course titled "${courseData.title}" already exists. Please use a different title.`,
      };
    }

    console.log('Submitting course payload:', courseData);

    const response = await api.post('/tutor/courses', courseData);

    console.log('Course created successfully:', response?.data);

    return {
      success: true,
      data: response?.data?.course || response?.data?.data || response?.data || {},
    };
  } catch (error) {
    console.error('Error creating course:', {
      status: error?.response?.status,
      message: error?.response?.data?.message,
      errors: error?.response?.data?.errors,
      data: error?.response?.data,
    });

    let errorMessage = 'Unable to create course. Please try again.';

    // Show validation errors from backend
    if (error?.response?.data?.errors) {
      const errors = error?.response?.data?.errors;
      const firstError = Object.values(errors)[0];
      errorMessage = Array.isArray(firstError) ? firstError[0] : firstError;
    } else if (error?.response?.data?.message) {
      errorMessage = error?.response?.data?.message;
    } else if (error?.message) {
      errorMessage = error?.message;
    }

    return {
      success: false,
      error: errorMessage,
    };
  }
};

/**
 * Updates an existing course/subject
 * @param {String} courseId - Course ID to update
 * @param {Object} courseData - Updated course data with title, description, type, price
 * @returns {Promise} - { success: boolean, data?: Object, error?: string }
 */
export const updateCourse = async (courseId, courseData) => {
  try {
    console.log(`Updating course ${courseId} with payload:`, courseData);

    const response = await api.put(`/tutor/courses/${courseId}`, courseData);

    console.log('Course updated successfully:', response?.data);

    return {
      success: true,
      data: response?.data?.course || response?.data?.data || response?.data || {},
    };
  } catch (error) {
    console.error('Error updating course:', {
      status: error?.response?.status,
      message: error?.response?.data?.message,
      errors: error?.response?.data?.errors,
      data: error?.response?.data,
    });

    let errorMessage = 'Unable to update course. Please try again.';

    // Show validation errors from backend
    if (error?.response?.data?.errors) {
      const errors = error?.response?.data?.errors;
      const firstError = Object.values(errors)[0];
      errorMessage = Array.isArray(firstError) ? firstError[0] : firstError;
    } else if (error?.response?.data?.message) {
      errorMessage = error?.response?.data?.message;
    } else if (error?.message) {
      errorMessage = error?.message;
    }

    return {
      success: false,
      error: errorMessage,
    };
  }
};

/**
 * Gets initial empty form object
 * @returns {Object} - Empty course form
 */
export const getEmptyForm = () => {
  return {
    title: '',
    description: '',
    type: 'free',
    price: 0,
  };
};

/**
 * Handles complete course creation workflow (validation + creation)
 * @param {Object} form - Course form data
 * @returns {Promise} - { success: boolean, data?: Object, error?: string }
 */
export const submitCourseForm = async (form) => {
  // Validate form
  const validation = validateCourse(form);
  if (!validation.isValid) {
    return { success: false, error: validation.error };
  }

  // Format and submit
  const payload = formatCoursePayload(form);
  return await createCourse(payload);
};
