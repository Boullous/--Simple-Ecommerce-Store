import api from './api';

export const adminService = {
  async getStats() {
    const { data } = await api.get('/admin/stats');
    return data.data;
  },

  async getProducts(params = {}) {
    const { data } = await api.get('/admin/products', { params });
    return data.data;
  },

  async createProduct(formData) {
    const { data } = await api.post('/admin/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data.product;
  },

  async updateProduct(id, formData) {
    const { data } = await api.put(`/admin/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data.product;
  },

  async deleteProduct(id) {
    const { data } = await api.delete(`/admin/products/${id}`);
    return data;
  },

  async createCategory(payload) {
    const { data } = await api.post('/admin/categories', payload);
    return data.data.category;
  },

  async updateCategory(id, payload) {
    const { data } = await api.put(`/admin/categories/${id}`, payload);
    return data.data.category;
  },

  async deleteCategory(id) {
    const { data } = await api.delete(`/admin/categories/${id}`);
    return data;
  },

  async getOrders(params = {}) {
    const { data } = await api.get('/admin/orders', { params });
    return data.data.orders;
  },

  async getOrderById(id) {
    const { data } = await api.get(`/admin/orders/${id}`);
    return data.data.order;
  },

  async updateOrderStatus(id, status) {
    const { data } = await api.patch(`/admin/orders/${id}/status`, { status });
    return data.data.order;
  },

  async getCustomers(params = {}) {
    const { data } = await api.get('/admin/customers', { params });
    return data.data.customers;
  },

  async getCustomerById(id) {
    const { data } = await api.get(`/admin/customers/${id}`);
    return data.data;
  },

  async updateSettings(payload) {
    const { data } = await api.put('/admin/settings', payload);
    return data.data.settings;
  },
};
