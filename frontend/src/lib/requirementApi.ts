import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:18081/api';

// Create axios instance with optimized defaults
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 second timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Simple in-memory cache
const cache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

const getCacheKey = (url: string, params?: any) => {
  return `${url}?${JSON.stringify(params || {})}`;
};

const getFromCache = (key: string) => {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  cache.delete(key);
  return null;
};

const setCache = (key: string, data: any) => {
  cache.set(key, { data, timestamp: Date.now() });
};

export interface Requirement {
  id: string;
  customer_id: string;
  name: string;
  description?: string;
  quantity?: number;
  priority: 'low' | 'medium' | 'high';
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
  getAllRequirements: async (page: number = 1, limit: number = 20) => {
    const cacheKey = getCacheKey('/requirements', { page, limit });
    const cached = getFromCache(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const response = await apiClient.get('/requirements', {
        params: { page, limit },
      });
      const data = response.data;
      setCache(cacheKey, data);
      return data;
    } catch (error) {
      console.error('Error fetching requirements:', error);
      throw error;
    }
  },

  createRequirement: async (data: { name: string; description?: string; quantity?: number; priority?: 'low' | 'medium' | 'high'; created_at?: string }) => {
    try {
      const response = await apiClient.post('/requirements', data);
      // Clear cache when new data is added
      cache.clear();
      return response.data;
    } catch (error) {
      console.error('Error creating requirement:', error);
      throw error;
    }
  },

  getRequirementById: async (requirementId: string) => {
    const cacheKey = getCacheKey(`/requirements/${requirementId}`);
    const cached = getFromCache(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const response = await apiClient.get(`/requirements/${requirementId}`);
      const data = response.data;
      setCache(cacheKey, data);
      return data;
    } catch (error) {
      console.error('Error fetching requirement:', error);
      throw error;
    }
  },

  getRequirementComments: async (requirementId: string) => {
    const cacheKey = getCacheKey(`/requirements/${requirementId}/comments`);
    const cached = getFromCache(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const response = await apiClient.get(`/requirements/${requirementId}/comments`);
      const comments = response.data.data?.comments || [];
      setCache(cacheKey, comments);
      return comments;
    } catch (error) {
      console.error('Error fetching comments:', error);
      return [];
    }
  },

  addRequirementComment: async (requirementId: string, comment: string) => {
    try {
      const response = await apiClient.post(
        `/requirements/${requirementId}/comments`,
        { comment }
      );
      // Clear relevant cache
      cache.delete(getCacheKey(`/requirements/${requirementId}/comments`));
      return response.data;
    } catch (error) {
      console.error('Error adding comment:', error);
      throw error;
    }
  },

  getCustomerRequirements: async (page: number = 1, limit: number = 20) => {
    const cacheKey = getCacheKey('/customer/requirements', { page, limit });
    const cached = getFromCache(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const response = await apiClient.get('/customer/requirements', {
        params: { page, limit },
      });
      const data = response.data;
      setCache(cacheKey, data);
      return data;
    } catch (error) {
      console.error('Error fetching customer requirements:', error);
      throw error;
    }
  },

  updateRequirement: async (id: string, data: { name?: string; description?: string; quantity?: number; priority?: 'low' | 'medium' | 'high' }) => {
    try {
      const response = await apiClient.put(`/requirements/${id}`, data);
      // Clear relevant caches
      cache.delete(getCacheKey(`/requirements/${id}`));
      cache.clear(); // Clear list cache as well
      return response.data;
    } catch (error) {
      console.error('Error updating requirement:', error);
      throw error;
    }
  },

  deleteRequirement: async (id: string) => {
    try {
      const response = await apiClient.delete(`/requirements/${id}`);
      // Clear relevant caches
      cache.delete(getCacheKey(`/requirements/${id}`));
      cache.clear(); // Clear list cache as well
      return response.data;
    } catch (error) {
      console.error('Error deleting requirement:', error);
      throw error;
    }
  },

  // Requirement Comment Reply methods
  getRequirementCommentReplies: async (commentId: string) => {
    const cacheKey = getCacheKey(`/requirements/comments/${commentId}/replies`);
    const cached = getFromCache(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const response = await apiClient.get(
        `/requirements/comments/${commentId}/replies`
      );
      const replies = response.data.data?.replies || [];
      setCache(cacheKey, replies);
      return replies;
    } catch (error) {
      console.error('Error fetching replies:', error);
      return [];
    }
  },

  addRequirementCommentReply: async (commentId: string, replyText: string) => {
    try {
      const response = await apiClient.post(
        `/requirements/comments/${commentId}/replies`,
        { reply_text: replyText }
      );
      // Clear relevant cache
      cache.delete(getCacheKey(`/requirements/comments/${commentId}/replies`));
      return response.data;
    } catch (error) {
      console.error('Error adding reply:', error);
      throw error;
    }
  },

  updateRequirementCommentReply: async (replyId: string, replyText: string) => {
    try {
      const response = await apiClient.put(
        `/requirements/comments/replies/${replyId}`,
        { reply_text: replyText }
      );
      // Clear relevant cache
      cache.clear(); // Clear all caches since we don't track parent comment ID
      return response.data;
    } catch (error) {
      console.error('Error updating reply:', error);
      throw error;
    }
  },

  deleteRequirementCommentReply: async (replyId: string) => {
    try {
      const response = await apiClient.delete(
        `/requirements/comments/replies/${replyId}`
      );
      // Clear relevant cache
      cache.clear(); // Clear all caches since we don't track parent comment ID
      return response.data;
    } catch (error) {
      console.error('Error deleting reply:', error);
      throw error;
    }
  },
};

export default requirementApi;
