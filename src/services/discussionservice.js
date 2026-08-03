import api from '../axios.js';
import { normalizeAvatarUrl, buildAvatarUrl } from '../utils/urlHelpers.js';

const resolveCandidateName = (source) => {
  if (!source) return null;
  if (typeof source === 'string') return source;
  return source.name || source.full_name || source.username || source.display_name || source.author || source.asked_by || source.replied_by || source.answer_author || source.created_by || source.user?.name || source.user_name || null;
};

const resolveEntityName = (entity, fallback = 'Unknown') => {
  if (!entity) return fallback;
  if (typeof entity === 'string') return entity;

  const nestedSources = [
    entity,
    entity.user,
    entity.asked_by,
    entity.replied_by,
    entity.answer_author,
    entity.created_by,
    entity.author,
  ];

  for (const source of nestedSources) {
    const resolved = resolveCandidateName(source);
    if (resolved) return resolved;
  }

  return fallback;
};

const resolveEntityAvatar = (entity, fallback = '') => {
  if (!entity) return fallback;
  if (typeof entity === 'string') return normalizeAvatarUrl(entity);

  const nestedSources = [
    entity,
    entity.user,
    entity.asked_by,
    entity.replied_by,
    entity.answer_author,
    entity.created_by,
    entity.author,
  ];

  for (const source of nestedSources) {
    if (!source) continue;
    if (typeof source === 'string') return normalizeAvatarUrl(source);
    const candidate = source.avatar_url || source.avatar || source.profile_image || source.profile_picture || source.profile_pic || source.image_url || source.image || source.photo_url || source.photo || source.picture || source.picture_url || source.asked_avatar || source.author_avatar || source.tutor_avatar || source.user_avatar || source.reply_avatar || source.replied_avatar || source.answer_avatar || source.author_image || source.author_photo;
    if (candidate) {
      if (typeof candidate === 'string') {
        return candidate.startsWith('http') ? normalizeAvatarUrl(candidate) : buildAvatarUrl(candidate);
      }
      return normalizeAvatarUrl(String(candidate));
    }
  }

  return fallback;
};

const normalizeRoleValue = (value, fallback = 'student') => {
  if (value === null || value === undefined || value === '') return fallback;
  if (typeof value === 'boolean') return value ? 'tutor' : 'student';

  const role = String(value).trim().toLowerCase();
  if (['tutor', 'teacher', 'instructor', 'lecturer', 'staff', 'admin', 'moderator'].includes(role)) return 'tutor';
  if (['student', 'learner', 'member', 'user', 'participant'].includes(role)) return 'student';
  if (role.includes('tutor') || role.includes('teacher') || role.includes('instructor')) return 'tutor';
  if (role.includes('student') || role.includes('learner')) return 'student';
  return fallback;
};

const resolveEntityRole = (entity, fallback = 'student') => {
  if (!entity) return fallback;
  const nestedSources = [
    entity,
    entity.user,
    entity.asked_by,
    entity.replied_by,
    entity.answer_author,
    entity.created_by,
    entity.author,
  ];

  for (const source of nestedSources) {
    if (!source || typeof source === 'string') continue;

    const candidates = [
      source.role,
      source.author_role,
      source.asked_role,
      source.replied_role,
      source.answer_role,
      source.comment_role,
      source.created_role,
      source.user_role,
      source.user?.role,
      source.user_type,
      source.user?.user_type,
      source.type,
      source.account_type,
      source.user?.type,
      source.is_tutor ? 'tutor' : null,
      source.isTutor ? 'tutor' : null,
      source.user?.is_tutor ? 'tutor' : null,
      source.user?.isTutor ? 'tutor' : null,
    ];

    for (const candidate of candidates) {
      if (candidate === null || candidate === undefined || candidate === '') continue;
      const normalized = normalizeRoleValue(candidate, fallback);
      if (normalized !== fallback || candidate === 'tutor' || candidate === 'student') return normalized;
    }
  }

  return fallback;
};

const normalizeReply = (reply, idx = 0) => {
  const author = resolveEntityName(reply, 'Unknown');
  const avatar = resolveEntityAvatar(reply);
  const role = resolveEntityRole(reply, 'student');
  const text = reply.answer || reply.content || reply.text || reply.comment || '';
  const timeValue = reply.created_at || reply.created_at_at || reply.timestamp || reply.time;

  return {
    id: reply.id || reply.reply_id || reply.comment_id || idx + 1,
    author,
    initials: author.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(),
    role: role === 'tutor' ? 'tutor' : 'student',
    avatar,
    text,
    created_at: timeValue || null,
    time: timeValue ? formatTime(timeValue) : 'just now',
    likes: reply.likes || 0,
    pinned: Boolean(reply.pinned),
    replies: [],
  };
};

/**
 * Normalizes a single thread object (from nested forum structure)
 * Backend returns: { thread_id, question, asked_by, asked_role, asked_badge, created_at, replies: [] }
 * @param {Object} threadData - Thread object from backend
 * @returns {Object} - Normalized thread object for display
 */
const normalizeThread = (threadData) => {
  if (!threadData) return null;

  const rawMessages = threadData.replies || threadData.messages || threadData.answers || threadData.comments || threadData.data?.replies || threadData.data?.messages || [];
  const messageArray = Array.isArray(rawMessages) ? rawMessages : [];

  const messages = messageArray.map((reply, idx) => normalizeReply(reply, idx));

  const authorAvatar = resolveEntityAvatar(threadData);

  const threadAuthor = resolveEntityName(threadData, threadData.asked_by || threadData.author || 'Student');
  const threadRole = resolveEntityRole(threadData, 'student');

  return {
    id: threadData.thread_id || threadData.id,
    courseId: threadData.course_id,
    course: threadData.course || {},
    subject: threadData.lesson_title || threadData.subject || 'General',
    subjectColor: 'tag-default',
    author: threadAuthor,
    role: threadRole === 'tutor' ? 'tutor' : 'student',
    avatar: authorAvatar,
    online: false,
    title: threadData.question || threadData.title || threadData.subject || 'Discussion Thread',
    preview: threadData.question || threadData.description || threadData.body || '',
    body: threadData.question || threadData.body || threadData.description || '',
    badge: threadData.asked_badge || 'New Activity',
    badgeClass: 'badge-new',
    badgeIcon: false,
    comments: messages.length,
    created_at: threadData.created_at || threadData.timestamp || threadData.time || null,
    _avatarBroken: false,
    time: threadData.created_at ? formatTime(threadData.created_at) : (threadData.timestamp ? formatTime(threadData.timestamp) : (threadData.time ? formatTime(threadData.time) : 'Today')),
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

export const flattenForumThreads = (forumData, courseId = null) => {
  if (!Array.isArray(forumData)) return [];

  return forumData.flatMap((lessonGroup) => {
    const threads = Array.isArray(lessonGroup?.threads) ? lessonGroup.threads : [];

    return threads.map((thread) => normalizeThread({
      ...thread,
      course_id: thread.course_id || courseId || lessonGroup?.course_id,
      lesson_id: thread.lesson_id ?? lessonGroup?.lesson_id,
      lesson_title: thread.lesson_title || lessonGroup?.lesson_title || 'General',
      course: thread.course || lessonGroup?.course || {},
    }));
  }).filter(Boolean);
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

    if (response?.data?.forum && Array.isArray(response.data.forum)) {
      threads = flattenForumThreads(response.data.forum, response.data.course_id || courseId);
    } else if (response?.data?.threads && Array.isArray(response.data.threads)) {
      threads = response.data.threads;
    } else if (response?.data?.data && Array.isArray(response.data.data)) {
      threads = response.data.data;
    } else if (Array.isArray(response?.data)) {
      threads = response.data;
    }

    console.log(`[Discussion Service] ✓ ${threads.length} threads loaded`);
    return {
      success: true,
      data: threads.map((thread) => normalizeThread(thread)),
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

    if (response?.data?.forum && Array.isArray(response.data.forum)) {
      threads = flattenForumThreads(response.data.forum, response.data.course_id || courseId);
    } else if (response?.data?.threads && Array.isArray(response.data.threads)) {
      threads = response.data.threads;
    } else if (response?.data?.data && Array.isArray(response.data.data)) {
      threads = response.data.data;
    } else if (Array.isArray(response?.data)) {
      threads = response.data;
    }

    console.log(`[Discussion Service] ✓ ${threads.length} student discussions loaded`);
    return {
      success: true,
      data: threads.map((thread) => normalizeThread(thread)),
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
export const getDiscussionThread = async (discussionId, courseId = null) => {
  try {
    if (!discussionId) {
      return {
        success: false,
        error: 'Discussion ID is required',
      };
    }

    if (!courseId) {
      return {
        success: false,
        error: 'Course ID is required to fetch discussion details',
      };
    }

    console.log(`[Discussion Service] Loading discussion ${discussionId} for course ${courseId}`);
    const response = await api.get(`/courses/${courseId}/forum`);

    let threads = [];
    if (response?.data?.forum && Array.isArray(response.data.forum)) {
      threads = flattenForumThreads(response.data.forum, response.data.course_id || courseId);
    } else if (response?.data?.threads && Array.isArray(response.data.threads)) {
      threads = response.data.threads.map((thread) => normalizeThread(thread));
    } else if (response?.data?.data && Array.isArray(response.data.data)) {
      threads = response.data.data.map((thread) => normalizeThread(thread));
    } else if (Array.isArray(response?.data)) {
      threads = response.data.map((thread) => normalizeThread(thread));
    }

    const found = threads.find((thread) => thread.id === discussionId || thread.id === Number(discussionId));
    if (!found) {
      return {
        success: false,
        error: 'Discussion thread not found',
      };
    }

    return {
      success: true,
      data: normalizeThread(found),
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

    if (parentId) {
      payload.parent_id = parentId;
      payload.parentId = parentId;
    }

    console.log(`[Discussion Service] Adding message to thread ${discussionId}:`, payload);
    const response = await api.post(`/forum/${discussionId}/reply`, payload);

    console.log('[Discussion Service] ✓ Message added response:', response?.data);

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
export { normalizeReply };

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
