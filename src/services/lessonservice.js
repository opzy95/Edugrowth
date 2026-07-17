import api from '../axios.js';

/**
 * Gets all lessons for a specific course
 * GET /tutor/courses/{course_id}/lessons
 * @param {Number} courseId - Course ID
 * @returns {Promise} - { success: boolean, data?: Array, error?: string }
 */
export const getLessonsByCourse = async (courseId) => {
  try {
    if (!courseId) {
      return {
        success: false,
        error: 'Course ID is required',
      };
    }

    console.log(`[Lesson Service] Loading lessons for course ${courseId}`);
    const response = await api.get(`/tutor/courses/${courseId}/lessons`);

    console.log(`[Lesson Service] Full response:`, response?.data);

    let lessons = [];
    if (response?.data?.data && Array.isArray(response.data.data)) {
      lessons = response.data.data;
    } else if (response?.data?.lessons && Array.isArray(response.data.lessons)) {
      lessons = response.data.lessons;
    } else if (Array.isArray(response?.data)) {
      lessons = response.data;
    }

    console.log(`[Lesson Service] ✓ ${lessons.length} lessons loaded`);
    return {
      success: true,
      data: lessons.map(lesson => {
        const quizData = lesson.quiz && Array.isArray(lesson.quiz.questions)
          ? lesson.quiz.questions
          : Array.isArray(lesson.quiz)
            ? lesson.quiz
            : [];

        return {
          id: lesson.id || lesson.lesson_id,
          title: lesson.title,
          description: lesson.description || '',
          type: lesson.type || 'text',
          grade: lesson.grade || '',
          course_id: lesson.course_id || lesson.subject_id || courseId,
          status: lesson.status || 'PUBLISHED',
          is_taken: lesson.is_taken || lesson.taken || false,
          score: lesson.score || lesson.student_score || null,
          created_at: lesson.created_at || new Date().toISOString(),
          has_quiz: lesson.has_quiz || (lesson.quiz ? true : false),
          quiz: quizData,
        };
      }),
    };
  } catch (error) {
    console.error('[Lesson Service] Error loading lessons:', error);

    // If 404 or 405, return empty list (no lessons yet)
    if (error?.response?.status === 404 || error?.response?.status === 405) {
      console.log('[Lesson Service] No lessons found for this course (404/405)');
      return {
        success: true,
        data: [],
      };
    }

    return {
      success: false,
      error: error?.response?.data?.message || error?.message || 'Unable to load lessons',
    };
  }
};

/**
 * Validates lesson form data
 * @param {Object} form - Form object with title, category, subject_id, grade, description
 * @returns {Object} - { isValid: boolean, error: string | null }
 */
export const validateLesson = (form) => {
  if (!form.title || !form.title.trim()) {
    return { isValid: false, error: 'Please enter a lesson title before saving.' };
  }

  if (!form.subject_id) {
    return { isValid: false, error: 'Please select a course/subject before saving the lesson.' };
  }

  return { isValid: true, error: null };
};

/**
 * Gets initial empty form object
 * @returns {Object} - Empty lesson form
 */
export const getEmptyForm = () => {
  return {
    title: '',
    category: '',
    subject_id: '',
    grade: '',
    description: '',
    status: 'PUBLISHED',
    type: 'text',
    video_url: '',
    content: '',
    file: null,
  };
};

/**
 * Formats lesson form data for API submission
 * Matches backend validation:
 * - type: required, must be video|text|file
 * - video_url: required if type is video
 * - content: required if type is text
 * - file: required if type is file
 * @param {Object} form - Form object
 * @param {Array} quizQuestions - Quiz questions array (unused in new version)
 * @param {Object} quizSettings - Quiz settings object (unused in new version)
 * @param {String} subjectLabel - Display name of the subject
 * @returns {Object} - Formatted payload for API
 */
export const formatLessonPayload = (form, quizQuestions = [], quizSettings = {}, subjectLabel = '') => {
  const payload = {
    title: form.title.trim(),
    description: form.description || '',
    type: form.type || 'text',
    order: form.order || 0,
  };

  // Add type-specific fields based on validation rules
  if (form.type === 'video') {
    payload.video_url = form.video_url || '';
  } else if (form.type === 'text') {
    payload.content = form.content || '';
  } else if (form.type === 'file') {
    payload.file = form.file || null;
  }

  // Add optional fields
  payload.subject = subjectLabel || form.category || '';
  payload.subject_id = form.subject_id;
  payload.course_id = form.course_id || form.subject_id;
  payload.grade = form.grade || '';
  payload.status = form.status || 'PUBLISHED';

  return payload;
};

/**
 * Normalizes lesson response from backend
 * @param {Object} response - API response object
 * @param {String} fallbackId - Fallback ID if not found in response
 * @param {Object} payload - Original payload submitted
 * @returns {Object} - Normalized lesson object
 */
export const normalizeLessonResponse = (response, fallbackId = null, payload = {}) => {
  const lessonPayload = response?.data?.lesson || response?.data?.data || response?.data || {};

  return {
    id: lessonPayload.id || lessonPayload.lesson_id || fallbackId || Date.now(),
    title: lessonPayload.title || payload.title,
    subject: lessonPayload.subject || lessonPayload.subject_name || lessonPayload.course_name || payload.subject,
    subject_id: lessonPayload.subject_id || lessonPayload.course_id || payload.subject_id,
    grade: lessonPayload.grade || payload.grade,
    description: lessonPayload.description || payload.description,
    type: lessonPayload.type || payload.type,
    date: lessonPayload.date || lessonPayload.created_at || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    students: lessonPayload.students || lessonPayload.student_count || 0,
    status: lessonPayload.status || payload.status || 'PUBLISHED',
  };
};

/**
 * Creates or updates a lesson
 * Matches your Laravel routes:
 * POST /tutor/courses/{course}/lessons
 * PUT /tutor/lessons/{lesson}
 * @param {Object} payload - Lesson payload with title, description, etc.
 * @param {String | null} editLessonId - Lesson ID if updating, null if creating
 * @param {String} courseId - Course/Subject ID
 * @returns {Promise} - { success: boolean, data?: Object, error?: string }
 */
export const saveLessonToDB = async (payload, editLessonId = null, courseId = null) => {
  try {
    if (!payload.title || !payload.title.trim()) {
      return {
        success: false,
        error: 'Lesson title is required',
      };
    }

    if (!courseId && !payload.course_id) {
      return {
        success: false,
        error: 'Course/Subject ID is required to save the lesson',
      };
    }

    // Ensure payload has course_id
    if (!payload.course_id) {
      payload.course_id = courseId;
    }

    // If there's a file, convert payload to FormData
    let requestData = payload;
    let config = {};
    
    if (payload.file instanceof File) {
      const formData = new FormData();
      formData.append('title', payload.title);
      formData.append('description', payload.description || '');
      formData.append('type', payload.type || 'text');
      formData.append('file', payload.file);
      formData.append('order', payload.order || 0);
      formData.append('subject', payload.subject || '');
      formData.append('subject_id', payload.subject_id || '');
      formData.append('course_id', payload.course_id);
      formData.append('grade', payload.grade || '');
      formData.append('status', payload.status || 'PUBLISHED');
      
      requestData = formData;
      config = {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      };
    }

    let response = null;

    if (editLessonId) {
      // UPDATE: Use PUT for existing lesson
      console.log(`[Lesson Service] Updating lesson ${editLessonId}:`, payload);
      
      const updateEndpoints = [
        `/tutor/lessons/${editLessonId}`,
      ];

      for (const endpoint of updateEndpoints) {
        try {
          console.log(`[Lesson Service] Attempting PUT to ${endpoint}`, { payload, courseId });
          response = await api.put(endpoint, requestData, config);
          
          if (response?.status >= 200 && response?.status < 300) {
            console.log(`[Lesson Service] ✓ PUT Success from ${endpoint}:`, response?.data);
            return {
              success: true,
              data: normalizeLessonResponse(response, editLessonId, payload),
            };
          }
        } catch (error) {
          console.warn(`[Lesson Service] ✗ PUT Failed at ${endpoint}:`, {
            status: error?.response?.status,
            message: error?.response?.data?.message,
            errors: error?.response?.data?.errors,
            data: error?.response?.data,
          });
        }
      }

      // If all endpoints failed, return detailed error
      console.error(`[Lesson Service] All backend endpoints failed for UPDATE`);
      
      return {
        success: false,
        error: 'Unable to update lesson. Please check your internet connection and try again.',
      };
    } else {
      // CREATE: Use POST for new lesson
      console.log(`[Lesson Service] Creating new lesson for course ${courseId}:`, payload);
      console.log(`[Lesson Service] Full payload being sent:`, { payload, courseId, requestData });
      
      const createEndpoints = [
        `/tutor/courses/${courseId}/lessons`,
      ];

      for (const endpoint of createEndpoints) {
        try {
          console.log(`[Lesson Service] Attempting POST to ${endpoint}`, { payload, requestData });
          response = await api.post(endpoint, requestData, config);
          
          if (response?.status >= 200 && response?.status < 300) {
            console.log(`[Lesson Service] ✓ POST Success from ${endpoint}:`, response?.data);
            return {
              success: true,
              data: normalizeLessonResponse(response, null, payload),
            };
          }
        } catch (error) {
          console.warn(`[Lesson Service] ✗ POST Failed at ${endpoint}:`, {
            status: error?.response?.status,
            message: error?.response?.data?.message,
            errors: error?.response?.data?.errors,
          });
        }
      }

      // Fallback: Save to localStorage for create
      console.log(`[Lesson Service] All backend endpoints failed for CREATE. Saving to localStorage...`);
      const lessons = JSON.parse(localStorage.getItem('lessons') || '[]');
      const newLesson = {
        ...payload,
        id: Date.now(),
        created_at: new Date().toISOString(),
      };
      lessons.push(newLesson);
      localStorage.setItem('lessons', JSON.stringify(lessons));
      console.log(`[Lesson Service] ✓ New lesson ${newLesson.id} saved to localStorage`);
      
      return {
        success: true,
        data: normalizeLessonResponse({ data: newLesson }, null, payload),
      };
    }
  } catch (error) {
    console.error('[Lesson Service] Fatal error:', error);
    return {
      success: false,
      error: error?.response?.data?.message || error?.message || 'Unable to save lesson. Please check your backend configuration.',
    };
  }
};

/**
 * Handles complete lesson creation workflow
 * @param {Object} form - Lesson form data
 * @param {Array} quizQuestions - Quiz questions array (unused)
 * @param {Object} quizSettings - Quiz settings object (unused)
 * @param {Object} selectedSubject - Selected subject object
 * @param {String | null} editLessonId - Lesson ID if updating
 * @returns {Promise} - { success: boolean, data?: Object, error?: string }
 */
export const submitLessonForm = async (form, quizQuestions = [], quizSettings = {}, selectedSubject = null, editLessonId = null) => {
  // Validate form
  const validation = validateLesson(form);
  if (!validation.isValid) {
    return { success: false, error: validation.error };
  }

  // Get subject label for payload
  const subjectLabel = selectedSubject?.name || selectedSubject?.title || selectedSubject?.subject_name || selectedSubject?.course_name || form.category || 'GENERAL';

  // Format payload
  const payload = formatLessonPayload(form, quizQuestions, quizSettings, subjectLabel);

  // Save to database - pass form.course_id as courseId (not form.subject_id)
  return await saveLessonToDB(payload, editLessonId, form.course_id);
};

/**
 * Sets lesson status to DRAFT and saves
 * @param {Object} form - Lesson form data
 * @param {Array} quizQuestions - Quiz questions array (unused)
 * @param {Object} quizSettings - Quiz settings object (unused)
 * @param {Object} selectedSubject - Selected subject object
 * @param {String | null} editLessonId - Lesson ID if updating
 * @returns {Promise} - { success: boolean, data?: Object, error?: string }
 */
export const saveLessonAsDraft = async (form, quizQuestions = [], quizSettings = {}, selectedSubject = null, editLessonId = null) => {
  const draftForm = { ...form, status: 'DRAFT' };
  return submitLessonForm(draftForm, quizQuestions, quizSettings, selectedSubject, editLessonId);
};
