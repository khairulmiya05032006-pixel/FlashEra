import api from './api';

export const aiApi = {
  summarizeNote: (data) => api.post('/ai/summarize', data),
  improveWriting: (data) => api.post('/ai/improve', data),
  extractTasks: (data) => api.post('/ai/extract-tasks', data),
  generateTitle: (data) => api.post('/ai/generate-title', data),
  continueWriting: (data) => api.post('/ai/continue', data),
  meetingActionItems: (data) => api.post('/ai/meeting-action-items', data),
  summarizeDocument: (data) => api.post('/ai/summarize-document', data),
};
