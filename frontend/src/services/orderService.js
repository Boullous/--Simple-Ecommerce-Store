import api from './api';

export const orderService = {
  async validateCart(items) {
    const { data } = await api.post('/orders/validate-cart', { items });
    return data.data;
  },

  async createOrder(payload) {
    const { data } = await api.post('/orders', payload);
    return data.data.order;
  },

  async getMyOrders() {
    const { data } = await api.get('/orders/my-orders');
    return data.data.orders;
  },

  async getOrderById(id) {
    const { data } = await api.get(`/orders/${id}`);
    return data.data.order;
  },
};
