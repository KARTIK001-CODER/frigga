import api from './api.js';

export async function getTaskComments(taskId) {
  const response = await api.get(`/tasks/${taskId}/comments`);
  return response.data.data.comments;
}

export async function createTaskComment(taskId, content) {
  const response = await api.post(`/tasks/${taskId}/comments`, { content });
  return response.data.data.comment;
}

export async function deleteComment(commentId) {
  const response = await api.delete(`/comments/${commentId}`);
  return response.data.data;
}
