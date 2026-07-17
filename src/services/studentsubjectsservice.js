import api from '../axios.js'

/**
 * Student Subjects Service
 * Handles all API calls for student enrolled subjects/courses
 */

/**
 * Get all enrolled subjects for the student
 * Returns: list of courses student is enrolled in with details
 */
export const getEnrolledSubjects = async () => {
  try {
    console.log('[StudentSubjects] Loading enrolled subjects from /student/dashboard-stats...')
    
    // Use the dashboard-stats endpoint which returns enrolled courses
    const response = await api.get('/student/dashboard-stats')
    
    console.log('[StudentSubjects] Enrolled subjects loaded successfully', response.data)
    
    // Extract courses from response - handle multiple possible response structures
    let enrolledCourses = []
    
    if (response.data?.enrolled_courses) {
      enrolledCourses = response.data.enrolled_courses
    } else if (response.data?.data?.enrolled_courses) {
      enrolledCourses = response.data.data.enrolled_courses
    } else if (response.data?.data?.courses) {
      enrolledCourses = response.data.data.courses
    } else if (response.data?.data?.subjects) {
      enrolledCourses = response.data.data.subjects
    } else if (response.data?.courses) {
      enrolledCourses = response.data.courses
    } else if (response.data?.subjects) {
      enrolledCourses = response.data.subjects
    }
    
    console.log('[StudentSubjects] Extracted courses:', enrolledCourses)
    
    return {
      success: true,
      data: enrolledCourses,
    }
  } catch (error) {
    console.error('[StudentSubjects] Error loading enrolled subjects:', error?.response?.data || error?.message)
    
    return {
      success: false,
      message: error?.response?.data?.message || 'Failed to load enrolled subjects',
      error: error?.response?.data?.error || error?.message,
      data: [],
    }
  }
}

/**
 * Get available courses for enrollment
 * Returns: all available courses student can enroll in
 */
export const getAvailableCourses = async () => {
  try {
    console.log('[StudentSubjects] Loading available courses...')
    
    // Call the backend endpoint
    const response = await api.get('/student/available-courses')
    
    console.log('[StudentSubjects] Available courses loaded successfully', response.data)
    
    return {
      success: true,
      data: response.data?.data || [],
    }
  } catch (error) {
    console.error('[StudentSubjects] Error loading available courses:', error?.response?.data || error?.message)
    
    return {
      success: false,
      message: error?.response?.data?.message || 'Failed to load available courses',
      error: error?.response?.data?.error || error?.message,
      data: [],
    }
  }
}

/**
 * Enroll student in a course
 * @param {number} courseId - The course ID to enroll in
 */
export const enrollInCourse = async (courseId) => {
  try {
    console.log('[StudentSubjects] Enrolling in course:', courseId)
    
    // Backend route: POST /student/enroll/{course_id}
    const response = await api.post(`/student/enroll/${courseId}`)
    
    console.log('[StudentSubjects] Enrollment successful', response.data)
    
    return {
      success: response.data.success || true,
      message: response.data.message || 'Enrolled successfully',
      data: response.data.data,
    }
  } catch (error) {
    console.error('[StudentSubjects] Error enrolling in course:', error?.response?.data || error?.message)
    
    return {
      success: false,
      message: error?.response?.data?.message || 'Failed to enroll in course',
      error: error?.response?.data?.error || error?.message,
    }
  }
}

/**
 * Get course details with modules/lessons
 * @param {number} courseId - The course ID
 */
export const getCourseDetails = async (courseId) => {
  try {
    console.log('[StudentSubjects] Loading course details:', courseId)
    
    const response = await api.get(`/student/courses/${courseId}`)
    
    console.log('[StudentSubjects] Course details loaded successfully', response.data)
    
    return {
      success: true,
      data: response.data || {},
    }
  } catch (error) {
    console.error('[StudentSubjects] Error loading course details:', error?.response?.data || error?.message)
    
    return {
      success: false,
      message: error?.response?.data?.message || 'Failed to load course details',
      error: error?.response?.data?.error || error?.message,
    }
  }
}

/**
 * Complete a course
 * @param {number} courseId - The course ID to mark as complete
 */
export const completeCourse = async (courseId) => {
  try {
    console.log('[StudentSubjects] Completing course:', courseId)
    
    // TODO: Backend needs endpoint for this
    // Placeholder - this endpoint doesn't exist yet on backend
    console.log('[StudentSubjects] Course completion not yet implemented on backend')
    
    return {
      success: false,
      message: 'Course completion endpoint not yet implemented',
      error: 'Backend endpoint needed: POST /student/courses/{courseId}/complete',
    }
  } catch (error) {
    console.error('[StudentSubjects] Error completing course:', error?.response?.data || error?.message)
    
    return {
      success: false,
      message: error?.response?.data?.message || 'Failed to complete course',
      error: error?.response?.data?.error || error?.message,
    }
  }
}
