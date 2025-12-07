/**
 * API service for backend communication
 */
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Patient API
export const patientAPI = {
  getAll: (location) => {
    const params = location ? { location } : {};
    return api.get('/api/patients', { params });
  },
  getById: (id) => api.get(`/api/patients/${id}`),
  create: (data) => api.post('/api/patients', data),
  update: (id, data) => api.put(`/api/patients/${id}`, data),
  delete: (id) => api.delete(`/api/patients/${id}`),
  getByDoctor: (doctorId) => api.get(`/api/doctors/${doctorId}/patients`),
};

// Doctor API
export const doctorAPI = {
  getAll: (location) => {
    const params = location ? { location } : {};
    return api.get('/api/doctors', { params });
  },
  getById: (id) => api.get(`/api/doctors/${id}`),
  create: (formData) => api.post('/api/doctors', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update: (id, formData) => api.put(`/api/doctors/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  delete: (id) => api.delete(`/api/doctors/${id}`),
};

// Assignment API
export const assignmentAPI = {
  getAll: () => api.get('/api/assignments'),
  create: (data) => api.post('/api/assignments', data),
  delete: (id) => api.delete(`/api/assignments/${id}`),
  getByDoctor: (doctorId) => api.get(`/api/doctors/${doctorId}/assignments`),
};

// Call Management API
export const inquiryAPI = {
  getAll: (status) => {
    const params = status ? { status } : {};
    return api.get('/api/inquiries', { params });
  },
  getFollowUpDue: () => api.get('/api/inquiries/follow-up-due'),
  getById: (id) => api.get(`/api/inquiries/${id}`),
  create: (data) => api.post('/api/inquiries', data),
  update: (id, data) => api.put(`/api/inquiries/${id}`, data),
  addCallNote: (id, data) => api.post(`/api/inquiries/${id}/call-note`, data),
  convertToPatient: (id, data) => api.post(`/api/inquiries/${id}/convert`, data),
  reject: (id) => api.post(`/api/inquiries/${id}/reject`),
  delete: (id) => api.delete(`/api/inquiries/${id}`),
};

// Visit API
export const visitAPI = {
  create: (data) => api.post('/api/visits', data),
  getByPatient: (patientId) => api.get(`/api/visits/patient/${patientId}`),
  getByDoctor: (doctorId) => api.get(`/api/visits/doctor/${doctorId}`),
  getTodayByDoctor: (doctorId) => api.get(`/api/visits/doctor/${doctorId}/today`),
  update: (id, data) => api.put(`/api/visits/${id}`, data),
  getById: (id) => api.get(`/api/visits/${id}`),
};

export default api;

