import api from './api.js';

export async function getProjects(params = {}) {
  const response = await api.get('/projects', { params });
  return response.data.data;
}

export async function getProjectById(id) {
  const response = await api.get(`/projects/${id}`);
  return response.data.data.project;
}

export async function createProject(payload) {
  const response = await api.post('/projects', payload);
  return response.data.data.project;
}

export async function updateProject(id, payload) {
  const response = await api.patch(`/projects/${id}`, payload);
  return response.data.data.project;
}

export async function deleteProject(id) {
  const response = await api.delete(`/projects/${id}`);
  return response.data.data;
}
