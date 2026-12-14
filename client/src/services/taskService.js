import api from './api.js';

export async function getTasks(params = {}) {
  const response = await api.get('/tasks', { params });
  return response.data.data;
}

export async function getTaskById(id) {
  const response = await api.get(`/tasks/${id}`);
  return response.data.data.task;
}

export async function createTask(payload) {
  const response = await api.post('/tasks', payload);
  return response.data.data.task;
}

export async function updateTask(id, payload) {
  const response = await api.patch(`/tasks/${id}`, payload);
  return response.data.data.task;
}

export async function deleteTask(id) {
  const response = await api.delete(`/tasks/${id}`);
  return response.data.data;
}
