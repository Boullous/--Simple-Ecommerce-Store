import api from './api';

export const categoryService = {
  async getCategories() {
    const { data } = await api.get('/categories');
    return data.data.categories;
  },

  async getCategoryById(id) {
    const { data } = await api.get(`/categories/${id}`);
    return data.data.category;
  },
};
