import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:18081/api';

const getAuthToken = () => localStorage.getItem('authToken');

export interface Order {
  id: string;
  quotation_id?: string;
  product_id: string;
  shop_id: string;
  customer_id: string;
  seller_id: string;
  quantity: number;
  total_price: number;
  price_type: 'retail' | 'wholesale';
  status: 'pending' | 'accepted' | 'shipped' | 'delivered' | 'cancelled';
  created_at: string;
  updated_at: string;
  product_name?: string;
  shop_name?: string;
  customer_name?: string;
  seller_name?: string;
}

export const orderApi = {
  getSellerOrders: async (page: number = 1, limit: number = 100) => {
    const token = getAuthToken();
    const response = await axios.get(`${API_BASE_URL}/orders/seller`, {
      params: { page, limit },
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  getOrderById: async (orderId: string) => {
    const token = getAuthToken();
    const response = await axios.get(`${API_BASE_URL}/orders/${orderId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  updateOrderStatus: async (orderId: string, status: string) => {
    const token = getAuthToken();
    const response = await axios.put(
      `${API_BASE_URL}/orders/${orderId}/status`,
      { status },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  },
};

export default orderApi;
