import api from '../axios.js'

/**
 * Student Dashboard Service
 * Handles all API calls for student dashboard data
 */

/**
 * Get student dashboard stats
 * Returns: enrolled courses, quiz scores, lessons, discussions, and summary stats
 */
export const getStudentDashboard = async () => {
  try {
    console.log('[StudentDashboard] Loading dashboard data...')
    
    const response = await api.get('/student/dashboard-stats')
    
    console.log('[StudentDashboard] Dashboard data loaded successfully', response.data)
    
    return {
      success: true,
      data: response.data || {},
    }
  } catch (error) {
    console.error('[StudentDashboard] Error loading dashboard:', error?.response?.data || error?.message)
    
    return {
      success: false,
      message: error?.response?.data?.message || 'Failed to load dashboard data',
      error: error?.response?.data?.error || error?.message,
    }
  }
}

/**
 * Get all enrolled courses for student
 */
export const getEnrolledCourses = async () => {
  try {
    console.log('[StudentDashboard] Loading enrolled courses...')
    
    const response = await api.get('/student/courses')
    
    console.log('[StudentDashboard] Enrolled courses loaded successfully', response.data)
    
    return {
      success: response.data.success,
      data: response.data.data || [],
    }
  } catch (error) {
    console.error('[StudentDashboard] Error loading courses:', error?.response?.data || error?.message)
    
    return {
      success: false,
      message: error?.response?.data?.message || 'Failed to load enrolled courses',
      error: error?.response?.data?.error || error?.message,
    }
  }
}

/**
 * Enroll student in a course
 * @param {number} courseId - The course ID to enroll in
 */
export const enrollCourse = async (courseId) => {
  try {
    console.log('[StudentDashboard] Enrolling in course:', courseId)
    
    const response = await api.post(`/student/enroll/${courseId}`, {
      course_id: courseId,
    })
    
    console.log('[StudentDashboard] Enrollment successful', response.data)
    
    return {
      success: response.data.success,
      message: response.data.message,
    }
  } catch (error) {
    console.error('[StudentDashboard] Error enrolling in course:', error?.response?.data || error?.message)
    
    return {
      success: false,
      message: error?.response?.data?.message || 'Failed to enroll in course',
      error: error?.response?.data?.error || error?.message,
    }
  }
}

/**
 * Get quiz scores for student
 */
export const getQuizScores = async () => {
  try {
    console.log('[StudentDashboard] Loading quiz scores...')
    
    const response = await api.get('/student/quiz-scores')
    
    console.log('[StudentDashboard] Quiz scores loaded successfully', response.data)
    
    return {
      success: response.data.success,
      data: response.data.data || [],
    }
  } catch (error) {
    console.error('[StudentDashboard] Error loading quiz scores:', error?.response?.data || error?.message)
    
    return {
      success: false,
      message: error?.response?.data?.message || 'Failed to load quiz scores',
      error: error?.response?.data?.error || error?.message,
    }
  }
}

/**
 * Get community discussions
 * @deprecated Use getStudentDiscussions instead
 */
export const getCommunityDiscussions = async () => {
  try {
    console.log('[StudentDashboard] Loading community discussions...')
    
    const response = await api.get('/student/discussions')
    
    console.log('[StudentDashboard] Discussions loaded successfully', response.data)
    
    return {
      success: response.data.success,
      data: response.data.data || [],
    }
  } catch (error) {
    console.error('[StudentDashboard] Error loading discussions:', error?.response?.data || error?.message)
    
    return {
      success: false,
      message: error?.response?.data?.message || 'Failed to load discussions',
      error: error?.response?.data?.error || error?.message,
    }
  }
}

/**
 * Get community discussions for student
 * Loads discussions from all enrolled courses using GET /api/courses/{course_id}/forum
 * Returns array of forum threads from each course
 * 
 * Note: This function attempts to get enrolled courses via available-courses or dashboard endpoints
 */
export const getStudentDiscussions = async () => {
  try {
    console.log('[StudentDiscussions] Loading discussions from enrolled courses...')
    
    // Try multiple endpoints to get enrolled courses
    let enrolledCourses = []
    
    // First try getting from dashboard stats
    try {
      console.log('[StudentDiscussions] Attempting to get courses from dashboard-stats...')
      const dashboardResponse = await api.get('/student/dashboard-stats')
      
      if (dashboardResponse?.data?.enrolled_courses) {
        enrolledCourses = dashboardResponse.data.enrolled_courses
        console.log('[StudentDiscussions] Got courses from dashboard:', enrolledCourses.length)
      }
    } catch (dashboardError) {
      console.warn('[StudentDiscussions] Dashboard endpoint failed, trying available courses...')
    }
    
    // If no courses from dashboard, try available-courses
    if (enrolledCourses.length === 0) {
      try {
        console.log('[StudentDiscussions] Attempting to get courses from available-courses...')
        const coursesResponse = await api.get('/student/available-courses')
        
        if (coursesResponse?.data?.data) {
          enrolledCourses = coursesResponse.data.data
          console.log('[StudentDiscussions] Got courses from available-courses:', enrolledCourses.length)
        } else if (Array.isArray(coursesResponse?.data)) {
          enrolledCourses = coursesResponse.data
          console.log('[StudentDiscussions] Got courses from response data array:', enrolledCourses.length)
        }
      } catch (coursesError) {
        console.warn('[StudentDiscussions] Available courses endpoint failed:', coursesError?.message)
      }
    }
    
    console.log('[StudentDiscussions] Total enrolled courses found:', enrolledCourses.length)
    
    if (!enrolledCourses || enrolledCourses.length === 0) {
      console.log('[StudentDiscussions] No enrolled courses found, returning empty list')
      return {
        success: true,
        data: [],
        message: 'No discussions available'
      }
    }
    
    // Load discussions from each course
    let allDiscussions = []
    let accessDeniedCount = 0
    
    for (const course of enrolledCourses) {
      try {
        const courseId = course.id || course.course_id
        console.log(`[StudentDiscussions] Loading forum for course ${courseId}`)
        
        const response = await api.get(`/courses/${courseId}/forum`)
        
        let threads = []
        
        // Handle different response formats
        if (response?.data?.threads && Array.isArray(response.data.threads)) {
          threads = response.data.threads
        } else if (response?.data?.data && Array.isArray(response.data.data)) {
          threads = response.data.data
        } else if (Array.isArray(response?.data)) {
          threads = response.data
        }
        
        // Add course info to each thread
        const threadsWithCourse = threads.map(thread => ({
          ...thread,
          course_id: courseId,
          course_title: course.title || course.name,
        }))
        
        allDiscussions = allDiscussions.concat(threadsWithCourse)
        console.log(`[StudentDiscussions] Loaded ${threadsWithCourse.length} threads from ${course.title}`)
      } catch (error) {
        // Check if it's an access denied error
        if (error?.response?.status === 403 || error?.response?.data?.message?.includes('Access denied')) {
          console.warn(`[StudentDiscussions] Access denied for course ${course.id} - this endpoint may require backend updates`)
          accessDeniedCount++
        } else {
          console.warn(`[StudentDiscussions] Error loading forum for course ${course.id}:`, error?.message)
        }
        // Continue loading other courses if one fails
      }
    }
    
    console.log('[StudentDiscussions] ✅ Discussions loaded successfully!', allDiscussions.length)
    
    // Show warning if access was denied for some courses
    let message = `Loaded ${allDiscussions.length} discussions`
    if (accessDeniedCount > 0) {
      message += ` (${accessDeniedCount} course(s) skipped due to access restrictions)`
    }
    
    return {
      success: true,
      data: allDiscussions,
      message: message
    }
  } catch (error) {
    console.error('[StudentDiscussions] ❌ Error:', error)
    
    return {
      success: false,
      data: [],
      message: error?.response?.data?.message || 'Failed to load discussions',
      error: error?.response?.data?.error || error?.message,
    }
  }
}

/**
 * Get discussions for a specific course
 * GET /api/courses/{course_id}/forum
 * @param {number} courseId - The course ID
 */
export const getDiscussionsForCourse = async (courseId) => {
  try {
    if (!courseId) {
      return {
        success: false,
        data: [],
        message: 'Course ID is required',
      }
    }
    
    console.log(`[StudentDiscussions] Loading discussions for course ${courseId}...`)
    
    const response = await api.get(`/courses/${courseId}/forum`)
    
    console.log('[StudentDiscussions] API Result:', response.data)
    
    let threads = []
    
    // Handle different response formats
    if (response?.data?.threads && Array.isArray(response.data.threads)) {
      threads = response.data.threads
    } else if (response?.data?.data && Array.isArray(response.data.data)) {
      threads = response.data.data
    } else if (Array.isArray(response?.data)) {
      threads = response.data
    }
    
    console.log('[StudentDiscussions] ✅ Discussions loaded successfully!', threads.length)
    
    return {
      success: true,
      data: threads,
      message: 'Discussions loaded successfully'
    }
  } catch (error) {
    console.error('[StudentDiscussions] ❌ Error:', error)
    
    return {
      success: false,
      data: [],
      message: error?.response?.data?.message || 'Failed to load discussions',
      error: error?.response?.data?.error || error?.message,
    }
  }
}

/**
 * Get student learning progress
 */
export const getStudentProgress = async () => {
  try {
    console.log('[StudentDashboard] Loading student progress...')
    
    const response = await api.get('/student/progress')
    
    console.log('[StudentDashboard] Progress loaded successfully', response.data)
    
    return {
      success: response.data.success,
      data: response.data.data || {},
    }
  } catch (error) {
    console.error('[StudentDashboard] Error loading progress:', error?.response?.data || error?.message)
    
    return {
      success: false,
      message: error?.response?.data?.message || 'Failed to load progress',
      error: error?.response?.data?.error || error?.message,
    }
  }
}
