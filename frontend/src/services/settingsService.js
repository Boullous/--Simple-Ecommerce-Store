import api from './api';

export const settingsService = {
  async getSettings() {
    const { data } = await api.get('/settings');
    return data.data.settings;
  },
};
