import api from '../axios.js';

export default {
  // Tutor endpoints
  getTutorLiveClasses() {
    return api.get('/tutor/live-classes').then(response => {
      // Handle wrapped response: { message: "...", data: [...] }
      return response.data?.data || response.data;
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
    return api.get('/live-classes').then(response => {
      console.log('[LiveClassService] Raw response:', response);
      console.log('[LiveClassService] response.data:', response.data);
      
      // The API returns: { message: "...", data: [...] }
      // So response.data.data should be the array
      const result = response.data?.data || response.data;
      console.log('[LiveClassService] Extracted result:', result);
      
      return result;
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
