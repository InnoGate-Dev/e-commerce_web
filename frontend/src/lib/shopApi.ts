import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('token');
};

// Shop API interfaces
export interface Shop {
  id: string;
  seller_id: string;
  shop_name: string;
  description?: string;
  logo?: string;
  banner?: string;
  status: 'active' | 'inactive' | 'suspended';
  created_at: string;
  updated_at: string;
  seller_name?: string;
  seller_email?: string;
}

export interface CreateShopRequest {
  name: string;
  description?: string;
  logo?: string;
  banner?: string;
}

export interface UpdateShopRequest {
  name?: string;
  description?: string;
  logo?: string;
  banner?: string;
  status?: 'active' | 'inactive' | 'suspended';
}

export interface ShopsResponse {
  shops: Shop[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

// Shop API functions
export const shopApi = {
  // Create a new shop
  createShop: async (shopData: CreateShopRequest): Promise<{ message: string; shop: Shop }> => {
    const token = getAuthToken();
    const response = await axios.post(`${API_BASE_URL}/shops`, shopData, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },

  // Get current user's shops
  getUserShops: async (page: number = 1, limit: number = 10): Promise<ShopsResponse> => {
    const token = getAuthToken();
    const response = await axios.get(`${API_BASE_URL}/shops/my-shops`, {
      params: { page, limit },
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },

  // Get a single shop by ID
  getShop: async (shopId: string): Promise<Shop> => {
    const token = getAuthToken();
    const response = await axios.get(`${API_BASE_URL}/shops/${shopId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },

  // Get all shops (with optional filters)
  getAllShops: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
  }): Promise<ShopsResponse> => {
    const token = getAuthToken();
    const response = await axios.get(`${API_BASE_URL}/shops`, {
      params,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },

  // Update shop
  updateShop: async (shopId: string, updates: UpdateShopRequest): Promise<{ message: string }> => {
    const token = getAuthToken();
    const response = await axios.put(`${API_BASE_URL}/shops/${shopId}`, updates, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },

  // Delete shop
  deleteShop: async (shopId: string): Promise<{ message: string }> => {
    const token = getAuthToken();
    const response = await axios.delete(`${API_BASE_URL}/shops/${shopId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },
};

export default shopApi;
