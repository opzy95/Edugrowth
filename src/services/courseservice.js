import api from '../axios.js';

/**
 * Course Service
 * Handles fetching tutor's courses with fallback strategies
 */

export const getCourses = async (forAdmin = false) => {
  // Determine which endpoints to try based on user type
  const endpoints = forAdmin ? [
    '/admin/courses',           // Admin endpoint (if available)
    '/courses',                 // Public courses endpoint
    '/tutor/my-courses',        // Fallback to tutor endpoint (won't work for admin, but try anyway)
    '/tutor/courses',           // Another tutor fallback
  ] : [
    '/tutor/my-courses',        // Tutor's own courses
    '/tutor/courses',           // Fallback alias
  ];

  for (const endpoint of endpoints) {
    try {
      console.log(`[CourseService] Attempting GET ${endpoint}`);
      const response = await api.get(endpoint);
      
      if (response?.status === 200 && response?.data) {
        // Parse response
        let courses = [];
        if (response.data?.data && Array.isArray(response.data.data)) {
          courses = response.data.data;
        } else if (response.data?.courses && Array.isArray(response.data.courses)) {
          courses = response.data.courses;
        } else if (Array.isArray(response.data)) {
          courses = response.data;
        }

        if (courses.length > 0 || endpoint === '/courses') {
          // Accept empty array from /courses endpoint since it's the public endpoint
          console.log(`[CourseService] ✓ Got ${courses.length} courses from ${endpoint}`, courses);
          return {
            success: true,
            data: courses,
            endpoint: endpoint,
          };
        }
      }
    } catch (error) {
      console.warn(`[CourseService] ✗ Failed at ${endpoint}:`, {
        status: error?.response?.status,
        statusText: error?.response?.statusText,
        message: error?.response?.data?.message || error?.message,
      });
    }
  }

  // Fallback: return empty array
  console.error('[CourseService] All endpoints failed - returning empty courses');
  return {
    success: false,
    data: [],
    error: 'Unable to fetch courses',
  };
};

export const createCourse = async (courseData) => {
  try {
    const response = await api.post('/tutor/courses', courseData);
    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    return {
      success: false,
      error: error?.response?.data?.message || error?.message,
    };
  }
};

export const updateCourse = async (courseId, courseData) => {
  try {
    const response = await api.put(`/tutor/courses/${courseId}`, courseData);
    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    return {
      success: false,
      error: error?.response?.data?.message || error?.message,
    };
  }
};

export const deleteCourse = async (courseId) => {
  try {
    const response = await api.delete(`/tutor/courses/${courseId}`);
    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    return {
      success: false,
      error: error?.response?.data?.message || error?.message,
    };
  }
};

export const getStats = async () => {
  try {
    const response = await api.get('/admin/stats');
    return {
      success: true,
      data: response.data?.data,
    };
  } catch (error) {
    return {
      success: false,
      error: error?.response?.data?.message || error?.message,
    };
  }
};
