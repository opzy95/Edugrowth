import api from '../axios.js';

/**
 * Normalizes a single thread object (from nested forum structure)
 * Backend returns: { thread_id, question, asked_by, asked_role, asked_badge, created_at, replies: [] }
 * @param {Object} threadData - Thread object from backend
 * @returns {Object} - Normalized thread object for display
 */
const normalizeThread = (threadData) => {
  if (!threadData) return null;

  // Parse replies/messages from thread
  const messages = (threadData.replies || []).map((reply, idx) => {
    const msgText = reply.answer || reply.content || reply.text || '';
    const author = reply.replied_by || reply.answer_author || 'Unknown';
    
    return {
      id: reply.id || reply.reply_id || idx + 1,
      author: author,
      initials: author.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(),
      role: reply.replied_role || reply.role === 'tutor' ? 'tutor' : 'student',
      text: msgText,
      time: reply.created_at ? formatTime(reply.created_at) : 'Unknown',
      likes: reply.likes || 0,
      pinned: Boolean(reply.pinned),
      replies: [],
    };
  });

  return {
    id: threadData.thread_id || threadData.id,
    courseId: threadData.course_id,
    course: threadData.course || {},
    subject: threadData.lesson_title || threadData.subject || 'General',
    subjectColor: 'tag-default',
    author: threadData.asked_by || threadData.author || 'Student',
    avatar: `https://i.pravatar.cc/40?img=${Math.floor(Math.random() * 70)}`,
    online: false,
    title: threadData.question || threadData.title || 'Discussion Thread',
    preview: threadData.question || threadData.description || '',
    body: threadData.question || '',
    badge: threadData.asked_badge || 'New Activity',
    badgeClass: 'badge-new',
    badgeIcon: true,
    comments: messages.length,
    time: threadData.created_at ? formatTime(threadData.created_at) : 'Today',
    borderColor: 'border-blue',
    messages: messages,
  };
};

/**
 * Normalizes discussion thread response from backend to frontend format
 * @param {Object} response - API response object
 * @returns {Object} - Normalized thread object
 */
export const normalizeThreadResponse = (response) => {
  // Extract thread data from various response formats
  let threadData = response?.data?.thread || response?.data?.data || response?.data || {};
  
  // Handle case where response is a direct thread object
  if (response?.id && !response?.data) {
    threadData = response;
  }

  return normalizeThread(threadData);
};

/**
 * Formats timestamp to human-readable format
 * @param {String} timestamp - ISO timestamp
 * @returns {String} - Formatted time string
 */
const formatTime = (timestamp) => {
  try {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    const minute = 60000;
    const hour = minute * 60;
    const day = hour * 24;
    
    if (diff < minute) return 'just now';
    if (diff < hour) return `${Math.floor(diff / minute)}m ago`;
    if (diff < day) return `${Math.floor(diff / hour)}h ago`;
    if (diff < day * 7) return `${Math.floor(diff / day)}d ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } catch (e) {
    return timestamp;
  }
};

/**
 * Formats discussion thread for API submission
 * @param {Object} thread - Thread object
 * @returns {Object} - Formatted payload
 */
const formatThreadPayload = (thread) => {
  return {
    course_id: thread.courseId,
    title: thread.title,
    description: thread.preview || thread.description,
    content: thread.body || thread.content,
    status: thread.badge === '✓ Resolved' ? 'resolved' : 'pending',
  };
};

/**
 * Loads all discussion threads for a course
 * GET /api/tutor/courses/{course_id}/discussions
 * @param {Number} courseId - Course ID
 * @returns {Promise} - { success: boolean, data?: Array, error?: string }
 */
export const getDiscussionsByCourse = async (courseId) => {
  try {
    if (!courseId) {
      return {
        success: false,
        error: 'Course ID is required',
      };
    }

    console.log(`[Discussion Service] Loading discussions for course ${courseId}`);
    const response = await api.get(`/tutor/courses/${courseId}/discussions`);

    console.log(`[Discussion Service] Full response:`, response?.data);

    let threads = [];
    if (response?.data?.data && Array.isArray(response.data.data)) {
      threads = response.data.data;
    } else if (response?.data?.discussions && Array.isArray(response.data.discussions)) {
      threads = response.data.discussions;
    } else if (Array.isArray(response?.data)) {
      threads = response.data;
    }

    console.log(`[Discussion Service] ✓ ${threads.length} threads loaded`);
    return {
      success: true,
      data: threads.map(normalizeThreadResponse),
      endpoint: '/tutor/courses/{courseId}/discussions',
    };
  } catch (error) {
    console.error('[Discussion Service] Error loading discussions:', error);

    // If 404 or 405, return empty list (no discussions yet)
    if (error?.response?.status === 404 || error?.response?.status === 405) {
      return {
        success: true,
        data: [],
      };
    }

    return {
      success: false,
      error: error?.response?.data?.message || error?.message || 'Unable to load discussions',
    };
  }
};

/**
 * Loads all discussion threads for a course
 * GET /api/courses/{course_id}/forum
 * @param {Number} courseId - Course ID
 * @returns {Promise} - { success: boolean, data?: Array, error?: string }
 */
export const getTutorDiscussions = async (courseId) => {
  try {
    if (!courseId) {
      return {
        success: false,
        error: 'Course ID is required',
      };
    }

    console.log(`[Discussion Service] Loading discussions for course ${courseId}`);
    const response = await api.get(`/courses/${courseId}/forum`);

    console.log(`[Discussion Service] Full response:`, response?.data);

    let threads = [];
    
    // Backend returns forum threads array
    if (response?.data?.threads && Array.isArray(response.data.threads)) {
      threads = response.data.threads;
    } else if (response?.data?.data && Array.isArray(response.data.data)) {
      threads = response.data.data;
    } else if (Array.isArray(response?.data)) {
      threads = response.data;
    }

    console.log(`[Discussion Service] ✓ ${threads.length} threads loaded`);
    return {
      success: true,
      data: threads.map(thread => normalizeThread(thread)),
      endpoint: `/courses/${courseId}/forum`,
    };
  } catch (error) {
    console.error('[Discussion Service] Error loading course forum:', error);

    if (error?.response?.status === 404 || error?.response?.status === 405) {
      return {
        success: true,
        data: [],
      };
    }

    return {
      success: false,
      error: error?.response?.data?.message || error?.message || 'Unable to load discussions',
    };
  }
};

/**
 * Loads all discussion threads for a student in a course
 * GET /api/courses/{course_id}/forum
 * Same endpoint as tutor, used for students to load discussions
 * @param {Number} courseId - Course ID
 * @returns {Promise} - { success: boolean, data?: Array, error?: string }
 */
export const getStudentDiscussions = async (courseId) => {
  try {
    if (!courseId) {
      return {
        success: false,
        error: 'Course ID is required',
      };
    }

    console.log(`[Discussion Service] Loading student discussions for course ${courseId}`);
    const response = await api.get(`/courses/${courseId}/forum`);

    console.log(`[Discussion Service] Full response:`, response?.data);

    let threads = [];
    
    // Backend returns forum threads array
    if (response?.data?.threads && Array.isArray(response.data.threads)) {
      threads = response.data.threads;
    } else if (response?.data?.data && Array.isArray(response.data.data)) {
      threads = response.data.data;
    } else if (Array.isArray(response?.data)) {
      threads = response.data;
    }

    console.log(`[Discussion Service] ✓ ${threads.length} student discussions loaded`);
    return {
      success: true,
      data: threads.map(thread => normalizeThread(thread)),
      endpoint: `/courses/${courseId}/forum`,
    };
  } catch (error) {
    console.error('[Discussion Service] Error loading student discussions:', error);

    if (error?.response?.status === 404 || error?.response?.status === 405) {
      return {
        success: true,
        data: [],
      };
    }

    return {
      success: false,
      error: error?.response?.data?.message || error?.message || 'Unable to load discussions',
    };
  }
};

/**
 * Loads a single discussion thread by ID
 * GET /api/courses/{course_id}/forum (already have full forum data with thread details)
 * NOTE: Backend doesn't have a single thread endpoint, so we'll use the forum data we already have
 * @param {Number} discussionId - Discussion ID
 * @returns {Promise} - { success: boolean, data?: Object, error?: string }
 */
export const getDiscussionThread = async (discussionId) => {
  try {
    if (!discussionId) {
      return {
        success: false,
        error: 'Discussion ID is required',
      };
    }

    console.log(`[Discussion Service] Loading discussion ${discussionId}`);
    
    // Note: Backend doesn't have GET /api/tutor/discussions/{id} endpoint
    // We rely on the forum data already loaded which includes threads with their replies
    // If needed in future, we could add this endpoint to backend or fetch full forum again
    
    return {
      success: true,
      data: null, // Caller should use already-loaded thread data
      message: 'Use thread data from getTutorDiscussions instead'
    };
  } catch (error) {
    console.error('[Discussion Service] Error loading thread:', error);

    return {
      success: false,
      error: error?.response?.data?.message || error?.message || 'Unable to load thread',
    };
  }
};

/**
 * Creates a new discussion thread
 * POST /api/courses/{course_id}/forum/ask
 * Backend accepts: lesson_id (optional for students), question (required)
 * @param {Object} thread - Thread data with courseId, title (min 5 chars), and optionally lessonId (for tutors)
 * @returns {Promise} - { success: boolean, data?: Object, error?: string }
 */
export const createDiscussionThread = async (thread) => {
  try {
    if (!thread.courseId) {
      return {
        success: false,
        error: 'Course ID is required',
      };
    }

    if (!thread.title || !thread.title.trim()) {
      return {
        success: false,
        error: 'Question is required',
      };
    }

    const questionText = thread.title.trim();
    if (questionText.length < 5) {
      return {
        success: false,
        error: 'Question must be at least 5 characters',
      };
    }

    // Build payload with question (required)
    const payload = {
      question: questionText,
    };

    // Only add lesson_id if provided (tutor case)
    // Students don't select lessons when creating discussions
    if (thread.lessonId) {
      payload.lesson_id = thread.lessonId;
    }

    console.log(`[Discussion Service] Creating thread:`, payload);
    console.log(`[Discussion Service] POST to endpoint: /courses/${thread.courseId}/forum/ask`);
    const response = await api.post(`/courses/${thread.courseId}/forum/ask`, payload);

    console.log(`[Discussion Service] ✓ Thread created:`, response?.data);
    console.log(`[Discussion Service] Response structure:`, {
      status: response?.status,
      dataType: typeof response?.data,
      hasThread: !!response?.data?.thread,
    });

    return {
      success: true,
      data: normalizeThreadResponse(response),
    };
  } catch (error) {
    console.error('[Discussion Service] Error creating thread:', error);

    let errorMessage = 'Unable to create discussion thread. Please try again.';

    if (error?.response?.data?.errors) {
      const errors = error?.response?.data?.errors;
      // Build detailed error message from all validation errors
      const errorMessages = Object.entries(errors).map(([field, msgs]) => {
        const msg = Array.isArray(msgs) ? msgs[0] : msgs;
        return `${field}: ${msg}`;
      });
      errorMessage = errorMessages.join(' | ');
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
 * Updates a discussion thread
 * PUT /api/tutor/discussions/{discussion_id}
 * @param {Number} discussionId - Discussion ID
 * @param {Object} thread - Updated thread data
 * @returns {Promise} - { success: boolean, data?: Object, error?: string }
 */
export const updateDiscussionThread = async (discussionId, thread) => {
  try {
    if (!discussionId) {
      return {
        success: false,
        error: 'Discussion ID is required',
      };
    }

    const payload = {
      title: thread.title,
      description: thread.preview || thread.description,
      content: thread.body || thread.content,
      status: thread.badge === '✓ Resolved' ? 'resolved' : 'pending',
    };

    console.log(`[Discussion Service] Updating thread ${discussionId}:`, payload);
    const response = await api.put(`/tutor/discussions/${discussionId}`, payload);

    console.log(`[Discussion Service] ✓ Thread updated:`, response?.data);

    return {
      success: true,
      data: normalizeThreadResponse(response),
    };
  } catch (error) {
    console.error('[Discussion Service] Error updating thread:', error);

    let errorMessage = 'Unable to update discussion thread. Please try again.';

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
 * Deletes a discussion thread
 * DELETE /api/tutor/discussions/{discussion_id}
 * @param {Number} discussionId - Discussion ID
 * @returns {Promise} - { success: boolean, error?: string }
 */
export const deleteDiscussionThread = async (discussionId) => {
  try {
    if (!discussionId) {
      return {
        success: false,
        error: 'Discussion ID is required',
      };
    }

    console.log(`[Discussion Service] Deleting thread ${discussionId}`);
    const response = await api.delete(`/tutor/discussions/${discussionId}`);

    console.log(`[Discussion Service] ✓ Thread deleted`);

    return {
      success: true,
    };
  } catch (error) {
    console.error('[Discussion Service] Error deleting thread:', error);

    let errorMessage = 'Unable to delete discussion thread. Please try again.';

    if (error?.response?.data?.message) {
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
 * Adds a message/comment to a discussion thread
 * POST /api/forum/{thread_id}/reply
 * Backend expects: answer (not content!)
 * @param {Number} discussionId - Discussion/Thread ID
 * @param {String} message - Message content
 * @param {Number} parentId - Optional parent message ID for replies
 * @returns {Promise} - { success: boolean, data?: Object, error?: string }
 */
export const addMessageToThread = async (discussionId, message, parentId = null) => {
  try {
    if (!discussionId) {
      return {
        success: false,
        error: 'Discussion ID is required',
      };
    }

    if (!message || !message.trim()) {
      return {
        success: false,
        error: 'Message content is required',
      };
    }

    // Backend expects 'answer' field, not 'content'
    const payload = {
      answer: message.trim(),
    };

    console.log(`[Discussion Service] Adding message to thread ${discussionId}:`, payload);
    const response = await api.post(`/forum/${discussionId}/reply`, payload);

    console.log(`[Discussion Service] ✓ Message added:`, response?.data);

    return {
      success: true,
      data: response?.data?.reply || response?.data?.message || response?.data?.data || response?.data,
    };
  } catch (error) {
    console.error('[Discussion Service] Error adding message:', error);

    let errorMessage = 'Unable to post message. Please try again.';

    if (error?.response?.data?.message) {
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
 * Updates a message in a discussion thread
 * PUT /api/tutor/messages/{message_id}
 * @param {Number} messageId - Message ID
 * @param {String} content - Updated message content
 * @returns {Promise} - { success: boolean, data?: Object, error?: string }
 */
export const updateMessage = async (messageId, content) => {
  try {
    if (!messageId) {
      return {
        success: false,
        error: 'Message ID is required',
      };
    }

    if (!content || !content.trim()) {
      return {
        success: false,
        error: 'Message content is required',
      };
    }

    const payload = { content: content.trim() };

    console.log(`[Discussion Service] Updating message ${messageId}:`, payload);
    const response = await api.put(`/tutor/messages/${messageId}`, payload);

    console.log(`[Discussion Service] ✓ Message updated:`, response?.data);

    return {
      success: true,
      data: response?.data?.message || response?.data?.data || response?.data,
    };
  } catch (error) {
    console.error('[Discussion Service] Error updating message:', error);

    return {
      success: false,
      error: error?.response?.data?.message || error?.message || 'Unable to update message',
    };
  }
};

/**
 * Deletes a message from a discussion thread
 * DELETE /api/tutor/messages/{message_id}
 * @param {Number} messageId - Message ID
 * @returns {Promise} - { success: boolean, error?: string }
 */
export const deleteMessage = async (messageId) => {
  try {
    if (!messageId) {
      return {
        success: false,
        error: 'Message ID is required',
      };
    }

    console.log(`[Discussion Service] Deleting message ${messageId}`);
    const response = await api.delete(`/tutor/messages/${messageId}`);

    console.log(`[Discussion Service] ✓ Message deleted`);

    return {
      success: true,
    };
  } catch (error) {
    console.error('[Discussion Service] Error deleting message:', error);

    return {
      success: false,
      error: error?.response?.data?.message || error?.message || 'Unable to delete message',
    };
  }
};

/**
 * Pins a message to a thread
 * POST /api/tutor/messages/{message_id}/pin
 * @param {Number} messageId - Message ID
 * @returns {Promise} - { success: boolean, error?: string }
 */
export const pinMessage = async (messageId) => {
  try {
    if (!messageId) {
      return {
        success: false,
        error: 'Message ID is required',
      };
    }

    console.log(`[Discussion Service] Pinning message ${messageId}`);
    const response = await api.post(`/tutor/messages/${messageId}/pin`);

    console.log(`[Discussion Service] ✓ Message pinned`);

    return {
      success: true,
    };
  } catch (error) {
    console.error('[Discussion Service] Error pinning message:', error);

    if (error?.response?.status === 404 || error?.response?.status === 405) {
      // If endpoint doesn't exist, consider it a success (some backends don't support this)
      return { success: true };
    }

    return {
      success: false,
      error: error?.response?.data?.message || error?.message || 'Unable to pin message',
    };
  }
};

/**
 * Unpins a message from a thread
 * POST /api/tutor/messages/{message_id}/unpin
 * @param {Number} messageId - Message ID
 * @returns {Promise} - { success: boolean, error?: string }
 */
export const unpinMessage = async (messageId) => {
  try {
    if (!messageId) {
      return {
        success: false,
        error: 'Message ID is required',
      };
    }

    console.log(`[Discussion Service] Unpinning message ${messageId}`);
    const response = await api.post(`/tutor/messages/${messageId}/unpin`);

    console.log(`[Discussion Service] ✓ Message unpinned`);

    return {
      success: true,
    };
  } catch (error) {
    console.error('[Discussion Service] Error unpinning message:', error);

    if (error?.response?.status === 404 || error?.response?.status === 405) {
      return { success: true };
    }

    return {
      success: false,
      error: error?.response?.data?.message || error?.message || 'Unable to unpin message',
    };
  }
};

/**
 * Likes a message
 * POST /api/tutor/messages/{message_id}/like
 * @param {Number} messageId - Message ID
 * @returns {Promise} - { success: boolean, error?: string }
 */
export const likeMessage = async (messageId) => {
  try {
    if (!messageId) {
      return {
        success: false,
        error: 'Message ID is required',
      };
    }

    console.log(`[Discussion Service] Liking message ${messageId}`);
    const response = await api.post(`/tutor/messages/${messageId}/like`);

    console.log(`[Discussion Service] ✓ Message liked`);

    return {
      success: true,
    };
  } catch (error) {
    console.error('[Discussion Service] Error liking message:', error);

    if (error?.response?.status === 404 || error?.response?.status === 405) {
      return { success: true };
    }

    return {
      success: false,
      error: error?.response?.data?.message || error?.message || 'Unable to like message',
    };
  }
};

/**
 * Get empty discussion thread template
 * @returns {Object} - Empty thread structure
 */
export const getEmptyThread = () => {
  return {
    id: null,
    courseId: null,
    course: {},
    subject: '',
    author: '',
    avatar: '',
    online: false,
    title: '',
    preview: '',
    body: '',
    badge: 'New Activity',
    badgeClass: 'badge-new',
    badgeIcon: true,
    comments: 0,
    time: 'just now',
    borderColor: 'border-blue',
    messages: [],
  };
};
