import api from './api';

export const settingsApi = {
  getSettings: async () => {
    const res = await api.get('/settings');
    return res.data;
  },

  updateProfile: async (profileData) => {
    const res = await api.put('/settings/profile', profileData);
    return res.data;
  },

  updatePassword: async (passwordData) => {
    const res = await api.put('/settings/password', passwordData);
    return res.data;
  },

  updatePreferences: async (preferencesData) => {
    const res = await api.patch('/settings/preferences', preferencesData);
    return res.data;
  },

  exportData: async () => {
    const res = await api.get('/settings/export', { responseType: 'blob' });
    return res.data;
  },

  clearWorkspaceData: async () => {
    const res = await api.post('/settings/clear-workspace-data');
    return res.data;
  },

  deleteAccount: async () => {
    const res = await api.delete('/settings/account');
    return res.data;
  },
};

export default settingsApi;
