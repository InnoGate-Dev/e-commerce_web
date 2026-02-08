import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:18081/api';

const getAuthToken = () => localStorage.getItem('authToken');

export interface Requirement {
  id: string;
  customer_id: string;
  name: string;
  description?: string;
  quantity?: number;
  created_at: string;
  updated_at: string;
  customer_name?: string;
}

export interface RequirementComment {
  id: string;
  requirement_id: string;
  user_id: string;
  comment: string;
  created_at: string;
  user_name?: string;
  user_image?: string;
}

export interface RequirementCommentReply {
  id: string;
  comment_id: string;
  user_id: string;
  reply_text: string;
  created_at: string;
  updated_at: string;
  user_name?: string;
  user_image?: string;
}

export const requirementApi = {
  getAllRequirements: async (page: number = 1, limit: number = 100) => {
    const token = getAuthToken();
    const headers: Record<string, string> = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    
    const response = await axios.get(`${API_BASE_URL}/requirements`, {
      params: { page, limit },
      headers,
    });
    return response.data;
  },

  createRequirement: async (data: { name: string; description?: string; quantity?: number; created_at?: string }) => {
    const token = getAuthToken();
    const response = await axios.post(`${API_BASE_URL}/requirements`, data, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  getRequirementById: async (requirementId: string) => {
    const token = getAuthToken();
    const headers: Record<string, string> = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await axios.get(`${API_BASE_URL}/requirements/${requirementId}`, {
      headers,
    });
    return response.data;
  },

  getRequirementComments: async (requirementId: string) => {
    const token = getAuthToken();
    const response = await axios.get(`${API_BASE_URL}/requirements/${requirementId}/comments`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    // The backend returns { success: true, data: { comments: [...] } }
    // So we need to access response.data.data.comments
    return response.data.data?.comments || [];
  },

  addRequirementComment: async (requirementId: string, comment: string) => {
    const token = getAuthToken();
    const response = await axios.post(
      `${API_BASE_URL}/requirements/${requirementId}/comments`,
      { comment },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  },

  getCustomerRequirements: async (page: number = 1, limit: number = 100) => {
    const token = getAuthToken();
    const response = await axios.get(`${API_BASE_URL}/customer/requirements`, {
      params: { page, limit },
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  updateRequirement: async (id: string, data: { name?: string; description?: string; quantity?: number }) => {
    const token = getAuthToken();
    const response = await axios.put(`${API_BASE_URL}/requirements/${id}`, data, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  deleteRequirement: async (id: string) => {
    const token = getAuthToken();
    const response = await axios.delete(`${API_BASE_URL}/requirements/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  // Requirement Comment Reply methods
  getRequirementCommentReplies: async (commentId: string) => {
    const token = getAuthToken();
    const response = await axios.get(
      `${API_BASE_URL}/requirements/comments/${commentId}/replies`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data.data?.replies || [];
  },

  addRequirementCommentReply: async (commentId: string, replyText: string) => {
    const token = getAuthToken();
    const response = await axios.post(
      `${API_BASE_URL}/requirements/comments/${commentId}/replies`,
      { reply_text: replyText },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  },

  updateRequirementCommentReply: async (replyId: string, replyText: string) => {
    const token = getAuthToken();
    const response = await axios.put(
      `${API_BASE_URL}/requirements/comments/replies/${replyId}`,
      { reply_text: replyText },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  },

  deleteRequirementCommentReply: async (replyId: string) => {
    const token = getAuthToken();
    const response = await axios.delete(
      `${API_BASE_URL}/requirements/comments/replies/${replyId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  },
};

export default requirementApi;
