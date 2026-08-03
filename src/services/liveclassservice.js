import api from '../axios.js';

export default {
  normalizeLiveClass(liveClass) {
    if (!liveClass || typeof liveClass !== 'object') return liveClass;

    const normalized = { ...liveClass };
    const cancellationFlags = [
      normalized.is_cancelled,
      normalized.is_canceled,
      normalized.cancelled,
      normalized.canceled,
      normalized.isCancelled,
      normalized.isCanceled,
      normalized.cancelled_at,
      normalized.canceled_at,
    ];

    const isCancelled = cancellationFlags.some(value => {
      if (value === true || value === 1 || value === '1' || value === 'true' || value === 'yes') return true;
      if (typeof value === 'string' && /cancel|canceled|cancelled/i.test(value)) return true;
      return false;
    });

    const candidates = [
      normalized.status,
      normalized.state,
      normalized.class_status,
      normalized.live_class_status,
      normalized.lesson_status,
      normalized.type,
      normalized.status_name,
      normalized.state_name,
    ];

    const rawStatus = candidates
      .filter(Boolean)
      .map(value => String(value).trim().toLowerCase())
      .find(Boolean) || '';

    const statusMap = {
      upcoming: 'scheduled',
      scheduled: 'scheduled',
      pending: 'scheduled',
      started: 'live',
      live: 'live',
      active: 'live',
      ongoing: 'live',
      ended: 'ended',
      completed: 'ended',
      done: 'ended',
      cancelled: 'cancelled',
      canceled: 'cancelled',
      cancel: 'cancelled',
      cancelled_class: 'cancelled',
      canceled_class: 'cancelled',
      cancelledclass: 'cancelled',
      canceledclass: 'cancelled',
      aborted: 'cancelled',
      closed: 'cancelled',
    };

    normalized.status = isCancelled ? 'cancelled' : (statusMap[rawStatus] || rawStatus || 'scheduled');
    normalized.start_time = normalized.start_time || normalized.startAt || normalized.starts_at || normalized.scheduled_at || '';

    return normalized;
  },

  normalizeLiveClassesResponse(payload) {
    if (Array.isArray(payload)) {
      return payload.map(item => this.normalizeLiveClass(item));
    }

    if (Array.isArray(payload?.data)) {
      return payload.data.map(item => this.normalizeLiveClass(item));
    }

    if (Array.isArray(payload?.data?.data)) {
      return payload.data.data.map(item => this.normalizeLiveClass(item));
    }

    if (Array.isArray(payload?.live_classes)) {
      return payload.live_classes.map(item => this.normalizeLiveClass(item));
    }

    if (Array.isArray(payload?.classes)) {
      return payload.classes.map(item => this.normalizeLiveClass(item));
    }

    if (Array.isArray(payload?.items)) {
      return payload.items.map(item => this.normalizeLiveClass(item));
    }

    if (payload?.data && typeof payload.data === 'object') {
      const nested = payload.data;
      if (Array.isArray(nested?.data)) {
        return nested.data.map(item => this.normalizeLiveClass(item));
      }
      if (Array.isArray(nested?.live_classes)) {
        return nested.live_classes.map(item => this.normalizeLiveClass(item));
      }
      if (Array.isArray(nested?.classes)) {
        return nested.classes.map(item => this.normalizeLiveClass(item));
      }
      if (Array.isArray(nested?.items)) {
        return nested.items.map(item => this.normalizeLiveClass(item));
      }
    }

    return [];
  },

  // Tutor endpoints
  getTutorLiveClasses() {
    return api.get('/tutor/live-classes').then(response => {
      const payload = response.data ?? response;
      return this.normalizeLiveClassesResponse(payload);
    });
  },

  createLiveClass(data) {
    return api.post('/tutor/live-classes', data).then(response => {
      return response.data?.data || response.data;
    });
  },

  startLiveClass(liveClassId) {
    return api
      .put(`/tutor/live-classes/${liveClassId}/start`)
      .then(response => response.data?.data || response.data);
  },

  endLiveClass(liveClassId) {
    return api
      .put(`/tutor/live-classes/${liveClassId}/end`)
      .then(response => response.data?.data || response.data);
  },

  deleteLiveClass(liveClassId) {
    return api
      .delete(`/tutor/live-classes/${liveClassId}`)
      .then(response => response.data?.data || response.data);
  },

  getAttendance(liveClassId) {
    return api
      .get(`/tutor/live-classes/${liveClassId}/attendance`)
      .then(response => response.data?.data || response.data);
  },

  // Student endpoints
  getStudentLiveClasses() {
    const loadFromEndpoint = (endpoint) => {
      return api.get(endpoint).then(response => {
        const payload = response.data ?? response;
        return this.normalizeLiveClassesResponse(payload);
      });
    };

    return loadFromEndpoint('/student/live-classes').catch((error) => {
      if (error?.response?.status === 404 || error?.response?.status === 405) {
        return loadFromEndpoint('/live-classes');
      }
      throw error;
    });
  },

  getStudentLiveClassesByStatus(status) {
    return api
      .get(`/student/live-classes/status/${status}`)
      .then(response => response.data?.data || response.data);
  },

  joinLiveClass(liveClassId) {
    return api
      .post(`/live-classes/${liveClassId}/join`)
      .then(response => response.data?.data || response.data);
  },

  leaveLiveClass(liveClassId) {
    return api
      .post(`/student/live-classes/${liveClassId}/leave`)
      .then(response => response.data?.data || response.data);
  },

  // Public endpoints
  getLiveClass(liveClassId) {
    return api.get(`/live-classes/${liveClassId}`).then(response => {
      return response.data?.data || response.data;
    });
  },
};
