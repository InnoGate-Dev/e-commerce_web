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
  parent_id?: string;
  is_default: boolean;
  created_by?: string;
  category_level: 'main' | 'sub';
  sub_categories?: Category[];
  created_at: string;
  updated_at: string;
}

export interface CreateCategoryRequest {
  name: string;
  parent_id?: string;
  category_level: 'main' | 'sub';
  is_default?: boolean;
}

export interface UpdateCategoryRequest {
  name?: string;
}

export interface ListCategoriesResponse {
  categories: Category[];
  total: number;
  page: number;
  page_size: number;
}

// Category API functions
export const categoryApi = {
  // Get all categories with optional filtering
  getCategories: async (params?: {
    category_level?: 'main' | 'sub';
    is_default?: boolean;
    parent_id?: string;
    page?: number;
    page_size?: number;
  }): Promise<ListCategoriesResponse> => {
    const token = getAuthToken();
    const response = await axios.get(`${API_BASE_URL}/categories`, {
      params: params || {},
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },

  // Get main categories only
  getMainCategories: async (isDefault?: boolean): Promise<ListCategoriesResponse> => {
    const token = getAuthToken();
    const params: any = { category_level: 'main' };
    if (isDefault !== undefined) {
      params.is_default = isDefault;
    }
    const response = await axios.get(`${API_BASE_URL}/categories`, {
      params,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },

  // Get sub-categories for a parent
  getSubCategories: async (parentId: string): Promise<ListCategoriesResponse> => {
    const token = getAuthToken();
    const response = await axios.get(`${API_BASE_URL}/categories`, {
      params: { parent_id: parentId },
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

  // Create a new category (main or sub)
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
