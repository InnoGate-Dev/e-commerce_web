import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:18081/api';

const getAuthToken = () => localStorage.getItem('authToken');

export interface Quotation {
  id: string;
  customer_id: string;
  seller_id: string;
  subject: string;
  quo_type: 'initial' | 'custom';
  total_price?: number;
  status: 'pending' | 'offered' | 'rejected' | 'accepted';
  created_at: string;
  updated_at: string;
  customer_name?: string;
  seller_name?: string;
  item_count?: number;
}

export const quotationApi = {
  getSellerQuotations: async (page: number = 1, limit: number = 100) => {
    const token = getAuthToken();
    const response = await axios.get(`${API_BASE_URL}/quotations/seller`, {
      params: { page, limit },
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  getQuotationById: async (quotationId: string) => {
    const token = getAuthToken();
    const response = await axios.get(`${API_BASE_URL}/quotations/${quotationId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    console.log(response);
    return response.data;
  },

  updateQuotation: async (quotationId: string, updates: { total_price?: number; status?: string }) => {
    const token = getAuthToken();
    const response = await axios.put(
      `${API_BASE_URL}/quotations/${quotationId}`,
      updates,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  },

  createQuotation: async (data: {
    seller_id: string;
    items: { product_id: string; quantity: number; price_type: 'retail' | 'wholesale'; requested_price?: number }[];
    location?: string;
    subject: string;
    quo_type: 'initial' | 'custom';
  }) => {
    const token = getAuthToken();
    const response = await axios.post(
      `${API_BASE_URL}/quotations`,
      data,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  },

  addComment: async (quotationId: string, comment: string) => {
    const token = getAuthToken();
    const response = await axios.post(
      `${API_BASE_URL}/quotations/${quotationId}/comments`,
      { comment },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  },
};

export default quotationApi;
