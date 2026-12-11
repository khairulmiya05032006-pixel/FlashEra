import api from './api';

export const chatApi = {
  getConversations: (page = 1) => api.get(`/chat/conversations?page=${page}`).then(res => res.data),
  searchConversations: (q) => api.get(`/chat/conversations/search?q=${encodeURIComponent(q)}`).then(res => res.data),
  createConversation: (data) => api.post('/chat/conversations', data).then(res => res.data),
  getConversation: (id) => api.get(`/chat/conversations/${id}`).then(res => res.data),
  updateConversation: (id, data) => api.patch(`/chat/conversations/${id}`, data).then(res => res.data),
  deleteConversation: (id) => api.delete(`/chat/conversations/${id}`).then(res => res.data),
  deleteLastMessage: (id, messageId) => api.delete(`/chat/conversations/${id}/messages/${messageId}`).then(res => res.data)
};

export const parseSSE = (frame) => {
  if (!frame) return null;
  const lines = frame.split('\n');
  let event = 'message';
  let data = null;

  for (const line of lines) {
    if (line.startsWith('event: ')) {
      event = line.slice(7).trim();
    } else if (line.startsWith('data: ')) {
      const dataStr = line.slice(6).trim();
      try {
        data = JSON.parse(dataStr);
      } catch (e) {
        data = dataStr;
      }
    }
  }

  if (!data) return null;
  return { event, data };
};
