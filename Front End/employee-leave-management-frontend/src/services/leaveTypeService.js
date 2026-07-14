import api from './api';

export const leaveTypeService = {
  getAll: async () => (await api.get('/leave-types')).data,
  getById: async (id) => (await api.get(`/leave-types/${id}`)).data,
  create: async (payload) => (await api.post('/leave-types', payload)).data,
  update: async (id, payload) => (await api.put(`/leave-types/${id}`, payload)).data,
  remove: async (id) => (await api.delete(`/leave-types/${id}`)).data,
};
