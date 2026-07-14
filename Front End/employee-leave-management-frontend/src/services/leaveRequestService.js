import api from './api';

export const leaveRequestService = {
  getAll: async () => (await api.get('/leave-requests')).data,
  getById: async (id) => (await api.get(`/leave-requests/${id}`)).data,
  getByStatus: async (status) =>
    (await api.get(`/leave-requests/status/${status}`)).data,
  getByEmployee: async (employeeId) =>
    (await api.get(`/leave-requests/employee/${employeeId}`)).data,
  create: async (payload) => (await api.post('/leave-requests', payload)).data,
  update: async (id, payload) => (await api.put(`/leave-requests/${id}`, payload)).data,
  updateStatus: async (id, payload) =>
    (await api.put(`/leave-requests/${id}/status`, payload)).data,
  remove: async (id) => (await api.delete(`/leave-requests/${id}`)).data,
};
