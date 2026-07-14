import api from './api';

export const employeeService = {
  getAll: async () => (await api.get('/employees')).data,
  getById: async (id) => (await api.get(`/employees/${id}`)).data,
  getByDepartment: async (departmentId) =>
    (await api.get(`/employees/department/${departmentId}`)).data,
  create: async (payload) => (await api.post('/employees', payload)).data,
  update: async (id, payload) => (await api.put(`/employees/${id}`, payload)).data,
  remove: async (id) => (await api.delete(`/employees/${id}`)).data,
};
