import api from './axios';

export const getApplications = (params) => api.get('/applications', { params });
export const getKanbanData = () => api.get('/applications/kanban');
export const getApplicationStats = () => api.get('/applications/stats');
export const getApplication = (id) => api.get(`/applications/${id}`);
export const createApplication = (data) => api.post('/applications', data);
export const updateApplication = (id, data) => api.put(`/applications/${id}`, data);
export const updateApplicationStatus = (id, data) => api.patch(`/applications/${id}/status`, data);
export const deleteApplication = (id) => api.delete(`/applications/${id}`);
