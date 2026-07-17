import api from '../axios.js';

/**
 * Formats quiz data for API submission (matches backend schema)
 * @param {Array} questions - Array of question objects from frontend
 * @param {Object} settings - Quiz settings (timeLimit as duration_minutes)
 * @param {Number} lessonId - Lesson ID to attach quiz to
 * @returns {Object} - Formatted payload for backend API
 */
export const formatQuizPayload = (questions, settings = {}, lessonId = null) => {
  // Convert frontend type names to backend type names
  const typeMap = {
    'multiple-choice': 'mcq',
    'true-false': 'boolean',
    'short-answer': 'essay',
  };

  return {
    title: settings.title || `Quiz for Lesson ${lessonId}`,
    duration_minutes: settings.timeLimit || 30,
    questions: questions.map((q) => {
      const backendType = typeMap[q.type] || q.type;
      const payload = {
        question_text: q.text || '',
        type: backendType,
        points: q.points || 5,
      };

      // Add options for MCQ and boolean questions
      if (backendType === 'mcq' && q.options && q.options.length > 0) {
        payload.options = q.options.map((opt) => opt.text || '');
        // Find the correct option text
        const correctOption = q.options.find((opt) => opt.correct);
        payload.correct_answer = correctOption ? correctOption.text : '';
      } else if (backendType === 'boolean') {
        payload.options = ['Yes', 'No'];
        // Get correct answer from options - MUST be 'Yes' or 'No'
        const correctOption = q.options.find((opt) => opt.correct);
        const answerText = correctOption ? correctOption.text : 'Yes';
        // Normalize to 'Yes' or 'No' in case it's coming as boolean or other format
        payload.correct_answer = (answerText === 'Yes' || answerText === true || answerText === 1) ? 'Yes' : 'No';
        console.log('[Quiz Service] Boolean question correct_answer set to:', payload.correct_answer);
      } else if (backendType === 'essay') {
        // Essays don't need options or correct_answer in the same way
        payload.correct_answer = q.expectedAnswer || '';
      }

      return payload;
    }),
  };
};

/**
 * Normalizes quiz response from backend to frontend format
 * @param {Object} response - API response object
 * @returns {Object} - Normalized quiz object with questions and settings
 */
export const normalizeQuizResponse = (response) => {
  const payload = response?.data || {}
  const quizData = payload.quiz || payload.data?.quiz || payload.data || {};
  const rootQuestions = Array.isArray(payload.questions) ? payload.questions : (Array.isArray(payload.data?.questions) ? payload.data.questions : null);

  // Type map from backend to frontend
  const typeMap = {
    'mcq': 'multiple-choice',
    'boolean': 'true-false',
    'essay': 'short-answer',
  };

  const questions = (rootQuestions || quizData.questions || []).map((q) => {
    const frontendType = typeMap[q.type] || q.type;
    const options = [];

    // Parse options based on type
    if (q.type === 'mcq' && q.options) {
      const optionsList = Array.isArray(q.options) ? q.options : JSON.parse(q.options || '[]');
      options.push(
        ...optionsList.map((opt) => ({
          text: typeof opt === 'string' ? opt : opt.text || '',
          correct: (typeof opt === 'string' ? opt : opt.text) === q.correct_answer,
        }))
      );
    } else if (q.type === 'boolean') {
      options.push(
        { text: 'Yes', correct: q.correct_answer === 'Yes' },
        { text: 'No', correct: q.correct_answer === 'No' }
      );
    }

    return {
      id: q.id || q.question_id || Math.random(),
      type: frontendType,
      text: q.question_text || q.text || q.question || '',
      points: q.points || q.score || 5,
      expanded: false,
      options: options,
      expectedAnswer: q.correct_answer || '',
    };
  });

  return {
    id: quizData.id || quizData.quiz_id,
    lessonId: quizData.lesson_id,
    questions,
    settings: {
      title: quizData.title || '',
      timeLimit: quizData.duration_minutes || 30,
      passingScore: quizData.passing_score || 70,
      shuffle: Boolean(quizData.shuffle_questions),
    },
  };
};

/**
 * Smart save: Creates quiz if it doesn't exist, updates if it does
 * Checks if quiz exists first, then calls appropriate method
 * @param {Array} questions - Array of question objects
 * @param {Object} settings - Quiz settings
 * @param {Number} lessonId - Lesson ID
 * @returns {Promise} - { success: boolean, data?: Object, error?: string }
 */
export const saveOrUpdateQuiz = async (questions, settings = {}, lessonId = null) => {
  try {
    if (!lessonId) {
      return {
        success: false,
        error: 'Lesson ID is required',
      };
    }

    console.log(`[Quiz Service] Checking if quiz exists for lesson ${lessonId}`);
    
    // First, check if quiz already exists
    const checkResult = await loadQuizByLesson(lessonId);
    
    if (checkResult.success && checkResult.data) {
      // Quiz exists, update it
      console.log(`[Quiz Service] Quiz exists, updating...`);
      return await updateQuiz(questions, settings, lessonId);
    } else {
      // Quiz doesn't exist, create it
      console.log(`[Quiz Service] Quiz doesn't exist, creating new...`);
      return await saveQuizToDB(questions, settings, lessonId);
    }
  } catch (error) {
    console.error('[Quiz Service] Error in saveOrUpdateQuiz:', error);
    return {
      success: false,
      error: error?.message || 'Unable to save quiz',
    };
  }
};

/**
 * POST /api/lessons/{lesson_id}/quizzes
 * PUT /api/lessons/{lesson_id}/quizzes
 * @param {Array} questions - Array of question objects
 * @param {Object} settings - Quiz settings
 * @param {Number} lessonId - Lesson ID
 * @returns {Promise} - { success: boolean, data?: Object, error?: string }
 */
export const saveQuizToDB = async (questions, settings = {}, lessonId = null) => {
  try {
    if (!lessonId) {
      return {
        success: false,
        error: 'Lesson ID is required to save the quiz',
      };
    }

    if (!Array.isArray(questions) || questions.length === 0) {
      return {
        success: false,
        error: 'At least one question is required',
      };
    }

    // Validate all questions have required fields
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.text || !q.text.trim()) {
        return {
          success: false,
          error: `Question ${i + 1}: Question text is required`,
        };
      }

      if (q.type === 'multiple-choice' || q.type === 'true-false') {
        if (!Array.isArray(q.options) || q.options.length === 0) {
          return {
            success: false,
            error: `Question ${i + 1}: At least one option is required`,
          };
        }

        const hasCorrect = q.options.some((opt) => opt.correct);
        if (!hasCorrect) {
          return {
            success: false,
            error: `Question ${i + 1}: Please mark the correct answer`,
          };
        }
      }
    }

    const payload = formatQuizPayload(questions, settings, lessonId);

    console.log(`[Quiz Service] Saving quiz for lesson ${lessonId}:`, payload);
    console.log(`[Quiz Service] Full payload being sent:`, { payload, lessonId });
    
    // Try multiple endpoints - remove /api prefix since axios already adds it
    const endpoints = [
      `/tutor/lessons/${lessonId}/quizzes`
    ];

    let response = null;
    for (const endpoint of endpoints) {
      try {
        console.log(`[Quiz Service] Attempting POST to ${endpoint}`, { payload, lessonId });
        response = await api.post(endpoint, payload);
        
        console.log(`[Quiz Service] POST Response status:`, response?.status);
        console.log(`[Quiz Service] POST Response data:`, JSON.stringify(response?.data, null, 2));
        
        if (response?.status >= 200 && response?.status < 300) {
          console.log(`[Quiz Service] ✓ Quiz saved successfully at ${endpoint}:`, response?.data);
          
          // Validate that quiz was actually saved (check for quiz ID in response)
          const quizData = response?.data?.quiz || response?.data?.data || response?.data;
          if (!quizData?.id && !quizData?.quiz_id) {
            console.warn(`[Quiz Service] WARNING: Response has no quiz ID. Quiz may not have been saved:`, quizData);
          }
          
          return {
            success: true,
            data: normalizeQuizResponse(response),
          };
        }
      } catch (error) {
        console.warn(`[Quiz Service] Failed at ${endpoint}:`, {
          status: error?.response?.status,
          statusText: error?.response?.statusText,
          data: error?.response?.data,
          message: error?.message,
        });
        if (error?.response?.status === 404) {
          continue; // Try next endpoint
        }
        throw error;
      }
    }

    return {
      success: false,
      error: 'Unable to save quiz on backend',
    };
  } catch (error) {
    console.error('[Quiz Service] Error saving quiz:', error);

    let errorMessage = 'Unable to save quiz. Please try again.';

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
 * Updates quiz for a lesson
 * PUT /api/lessons/{lesson_id}/quizzes
 * @param {Array} questions - Array of question objects
 * @param {Object} settings - Quiz settings
 * @param {Number} lessonId - Lesson ID
 * @returns {Promise} - { success: boolean, data?: Object, error?: string }
 */
export const updateQuiz = async (questions, settings = {}, lessonId = null) => {
  try {
    if (!lessonId) {
      return {
        success: false,
        error: 'Lesson ID is required to update the quiz',
      };
    }

    if (!Array.isArray(questions) || questions.length === 0) {
      return {
        success: false,
        error: 'At least one question is required',
      };
    }

    const payload = formatQuizPayload(questions, settings, lessonId);

    console.log(`[Quiz Service] Updating quiz for lesson ${lessonId}:`, payload);
    
    // Try multiple endpoints - remove /api prefix since axios already adds it
    const endpoints = [
      `/tutor/lessons/${lessonId}/quizzes`,
      `/tutor/lessons/${lessonId}/quiz`,
      `/tutor/quizzes/by-lesson/${lessonId}`,
    ];

    let response = null;
    for (const endpoint of endpoints) {
      try {
        console.log(`[Quiz Service] Attempting PUT to ${endpoint}`, { payload, lessonId });
        response = await api.put(endpoint, payload);
        
        console.log(`[Quiz Service] PUT Response status:`, response?.status);
        console.log(`[Quiz Service] PUT Response data:`, JSON.stringify(response?.data, null, 2));
        
        if (response?.status >= 200 && response?.status < 300) {
          console.log(`[Quiz Service] ✓ Quiz updated successfully at ${endpoint}:`, response?.data);
          
          // Validate that quiz was actually saved (check for quiz ID in response)
          const quizData = response?.data?.quiz || response?.data?.data || response?.data;
          if (!quizData?.id && !quizData?.quiz_id) {
            console.warn(`[Quiz Service] WARNING: Response has no quiz ID. Quiz may not have been saved:`, quizData);
          }
          
          return {
            success: true,
            data: normalizeQuizResponse(response),
          };
        }
      } catch (error) {
        console.warn(`[Quiz Service] Failed at ${endpoint}:`, {
          status: error?.response?.status,
          statusText: error?.response?.statusText,
          data: error?.response?.data,
          message: error?.message,
        });
        if (error?.response?.status === 404) {
          continue; // Try next endpoint
        }
        throw error;
      }
    }

    return {
      success: false,
      error: 'Unable to update quiz on backend',
    };
  } catch (error) {
    console.error('[Quiz Service] Error updating quiz:', error);

    let errorMessage = 'Unable to update quiz. Please try again.';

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
 * Loads quiz for a lesson
 * GET /api/lessons/{lessonId}/quizzes
 * @param {Number} lessonId - Lesson ID
 * @returns {Promise} - { success: boolean, data?: Object, error?: string }
 */
export const loadQuizByLesson = async (lessonId) => {
  try {
    if (!lessonId) {
      return {
        success: false,
        error: 'Lesson ID is required',
      };
    }

    console.log(`[Quiz Service] Loading quiz for lesson ${lessonId}`);
    
    // Try multiple endpoints - remove /api prefix since axios already adds it
    const endpoints = [
      `/tutor/lessons/${lessonId}/quiz`,
      `/tutor/lessons/${lessonId}/quizzes`,
      `/tutor/quizzes/by-lesson/${lessonId}`,
    ];

    let response = null;
    let lastError = null;

    for (const endpoint of endpoints) {
      try {
        console.log(`[Quiz Service] Attempting GET to ${endpoint}`);
        response = await api.get(endpoint);
        
        if (response?.status >= 200 && response?.status < 300) {
          console.log(`[Quiz Service] ✓ Quiz loaded from ${endpoint}:`, response?.data);
          return {
            success: true,
            data: normalizeQuizResponse(response),
          };
        }
      } catch (error) {
        lastError = error;
        console.warn(`[Quiz Service] Failed at ${endpoint}:`, {
          status: error?.response?.status,
          message: error?.response?.data?.message,
        });
        
        // If 404 or 405 (method not allowed), try next endpoint
        if (error?.response?.status === 404 || error?.response?.status === 405) {
          console.log(`[Quiz Service] Endpoint not available (${error?.response?.status}), trying next...`);
          continue;
        }
        // On other errors, break and return error
        throw error;
      }
    }

    // If we get here with a 404 or 405, return success with null data (no quiz yet)
    if (lastError?.response?.status === 404 || lastError?.response?.status === 405) {
      console.log(`[Quiz Service] No quiz found for lesson ${lessonId} (all endpoints returned 404/405)`);
      return {
        success: true,
        data: null, // No quiz yet
      };
    }

    return {
      success: false,
      error: 'Unable to load quiz',
    };
  } catch (error) {
    console.warn('[Quiz Service] Quiz not found or error loading:', error?.message);

    // If 404 or 405, just return empty quiz (not an error)
    if (error?.response?.status === 404 || error?.response?.status === 405) {
      return {
        success: true,
        data: null, // No quiz yet
      };
    }

    return {
      success: false,
      error: error?.response?.data?.message || error?.message || 'Unable to load quiz',
    };
  }
};

/**
 * Get quiz by ID (alternative to loadQuizByLesson)
 * GET /api/quizzes/{quiz_id}
 * @param {Number} quizId - Quiz ID
 * @returns {Promise} - { success: boolean, data?: Object, error?: string }
 */
export const getQuizById = async (quizId) => {
  try {
    if (!quizId) {
      return {
        success: false,
        error: 'Quiz ID is required',
      };
    }

    console.log(`[Quiz Service] Loading quiz ${quizId}`);
    const response = await api.get(`/api/quizzes/${quizId}`);

    console.log(`[Quiz Service] ✓ Quiz loaded:`, response?.data);

    if (response?.status >= 200 && response?.status < 300) {
      return {
        success: true,
        data: normalizeQuizResponse(response),
      };
    }

    return {
      success: false,
      error: response?.data?.message || 'Unable to load quiz',
    };
  } catch (error) {
    console.warn('[Quiz Service] Error loading quiz:', error?.message);

    if (error?.response?.status === 404) {
      return {
        success: true,
        data: null,
      };
    }

    return {
      success: false,
      error: error?.response?.data?.message || error?.message || 'Unable to load quiz',
    };
  }
};

/**
 * Grades a quiz answer
 * POST /api/quiz-answers/{answer_id}/grade
 * @param {Number} answerId - Answer ID to grade
 * @param {Object} gradeData - Grading data (score, feedback, etc.)
 * @returns {Promise} - { success: boolean, data?: Object, error?: string }
 */
export const gradeQuizAnswer = async (answerId, gradeData = {}) => {
  try {
    if (!answerId) {
      return {
        success: false,
        error: 'Answer ID is required',
      };
    }

    console.log(`[Quiz Service] Grading answer ${answerId}:`, gradeData);
    const response = await api.post(`/api/quiz-answers/${answerId}/grade`, gradeData);
    console.log(`[Quiz Service] ✓ Answer graded:`, response?.data);

    if (response?.status >= 200 && response?.status < 300) {
      return {
        success: true,
        data: response?.data,
      };
    }

    return {
      success: false,
      error: response?.data?.message || 'Unable to grade answer',
    };
  } catch (error) {
    console.error('[Quiz Service] Error grading answer:', error);

    return {
      success: false,
      error: error?.response?.data?.message || error?.message || 'Unable to grade answer',
    };
  }
};

/**
 * Gets empty quiz form
 * @returns {Object} - Empty quiz structure
 */
export const getEmptyQuiz = () => {
  return {
    questions: [],
    settings: {
      timeLimit: 30,
      passingScore: 70,
      shuffle: false,
    },
  };
};
