import axios from 'axios';
import { authService } from './auth/auth';

const API_BASE_URL = 'http://localhost:18081/api';

// Get auth token from localStorage using authService
const getAuthToken = () => {
  return authService.getToken();
};

// Category API interfaces
export interface Category {
  id: number;
  name: string;
  images: string[];
  created_at: string;
  updated_at: string;
}

export interface CreateCategoryRequest {
  name: string;
  images?: string[];
}

export interface UpdateCategoryRequest {
  name?: string;
  images?: string[];
}

export interface ListCategoriesResponse {
  categories: Category[];
  total: number;
  page: number;
  page_size: number;
}

// Category API functions
export const categoryApi = {
  // Get all categories with pagination
  getCategories: async (page: number = 1, pageSize: number = 10): Promise<ListCategoriesResponse> => {
    const token = getAuthToken();
    const response = await axios.get(`${API_BASE_URL}/categories`, {
      params: { page, page_size: pageSize },
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },

  // Get a single category by ID
  getCategoryById: async (id: string): Promise<Category> => {
    const token = getAuthToken();
    const response = await axios.get(`${API_BASE_URL}/categories/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },

  // Create a new category
  createCategory: async (categoryData: CreateCategoryRequest): Promise<Category> => {
    const token = getAuthToken();
    const response = await axios.post(`${API_BASE_URL}/categories`, categoryData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  },

  // Update a category
  updateCategory: async (id: string, updates: UpdateCategoryRequest): Promise<{ message: string }> => {
    const token = getAuthToken();
    const response = await axios.put(`${API_BASE_URL}/categories/${id}`, updates, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  },

  // Delete a category
  deleteCategory: async (id: string): Promise<{ message: string }> => {
    const token = getAuthToken();
    const response = await axios.delete(`${API_BASE_URL}/categories/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },
};

export default categoryApi;
