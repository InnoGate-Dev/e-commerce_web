import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:18081/api';

const getAuthToken = () => localStorage.getItem('authToken');

export interface Quotation {
  id: string;
  customer_id: string;
  seller_id: string;
  subject: string;
  location?: string;
  quo_type: 'initial' | 'custom';
  total_price?: number;
  status: 'pending' | 'approved' | 'negotiation' | 'finalised' | 'rejected';
  created_at: string;
  updated_at: string;
  customer_name?: string;
  seller_name?: string;
  item_count?: number;
}

export interface QuotationComment {
  id: string;
  quotation_id: string;
  user_id: string;
  comment: string;
  created_at: string;
  user_name?: string;
}

export interface QuotationCommentReply {
  id: string;
  comment_id: string;
  user_id: string;
  reply_text: string;
  created_at: string;
  user_name?: string;
  user_image?: string;
}

export interface QuotationItem {
  id: string;
  quotation_id: string;
  product_id: string;
  quantity: number;
  requested_price?: number;
  offered_price?: number;
  final_price?: number;
  price_type: 'retail' | 'wholesale';
  created_at: string;
  updated_at: string;
  product_name?: string;
  shop_name?: string;
  unit_price?: number;
}

export const quotationApi = {
  // ... existing methods ...
  getCustomerQuotations: async (page: number = 1, limit: number = 100) => {
    const token = getAuthToken();
    const response = await axios.get(`${API_BASE_URL}/quotations/customer`, {
      params: { page, limit },
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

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
    return response.data;
  },

  getComments: async (quotationId: string) => {
    const token = getAuthToken();
    const response = await axios.get(`${API_BASE_URL}/quotations/${quotationId}/comments`, {
      headers: { Authorization: `Bearer ${token}` },
    });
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

  // New methods for features
  getQuotationItems: async (quotationId: string) => {
    const token = getAuthToken();
    const response = await axios.get(`${API_BASE_URL}/quotations/${quotationId}/items`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  updateQuotationItem: async (quotationId: string, itemId: string, updates: { final_price?: number; offered_price?: number; quantity?: number }) => {
    const token = getAuthToken();
    const response = await axios.put(`${API_BASE_URL}/quotations/${quotationId}/items/${itemId}`, updates, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  getQuotationCommentReplies: async (quotationId: string, commentId: string) => {
    const token = getAuthToken();
    const response = await axios.get(`${API_BASE_URL}/quotations/${quotationId}/comments/${commentId}/replies`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  addQuotationCommentReply: async (quotationId: string, commentId: string, replyText: string) => {
    const token = getAuthToken();
    const response = await axios.post(`${API_BASE_URL}/quotations/${quotationId}/comments/${commentId}/replies`, { reply_text: replyText }, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  }
};

export default quotationApi;

