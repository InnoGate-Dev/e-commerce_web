import axios from "axios";
import { authService } from "./auth/auth";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:18081/api";

// Category API interfaces
export interface Category {
  id: number;
  name: string;
  parent_id?: string;
  is_default: boolean;
  created_by?: string;
  category_level: "main" | "sub";
  sub_categories?: Category[];
  created_at: string;
  updated_at: string;
}

export interface CreateCategoryRequest {
  name: string;
  parent_id?: string;
  category_level: "main" | "sub";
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

// API response wrapper (backend wraps responses in { success, data })
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: {
    message: string;
    code: number;
    details?: string;
  };
}

// Single endpoint for all category operations
const CATEGORIES_ENDPOINT = `${API_BASE_URL}/categories`;

// Helper to get auth headers
const getAuthHeaders = () => {
  const token = authService.getToken();
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
};

// Category API functions - all using the single /categories endpoint
export const categoryApi = {
  // Get categories with optional filtering (single endpoint with query params)
  getCategories: async (isDefault?: boolean): Promise<ApiResponse<ListCategoriesResponse>> => {
    //console.log('🔑 Auth token:', authService.getToken() ? 'Present' : 'Missing');

    const params = new URLSearchParams();
    if (isDefault !== undefined) {
      params.append('is_default', isDefault.toString());
    }

    const url = params.toString() 
      ? `${CATEGORIES_ENDPOINT}?${params}` 
      : CATEGORIES_ENDPOINT;

    const response = await axios.get<ApiResponse<ListCategoriesResponse>>(url, {
      headers: getAuthHeaders(),
    });

    return response.data;
  },

  // Get a single category by ID (different endpoint)
  getCategoryById: async (id: string): Promise<Category> => {
    const response = await axios.get(`${CATEGORIES_ENDPOINT}/${id}`, {
      headers: getAuthHeaders(),
    });
    return response.data;
  },

  // Create a new category
  createCategory: async (
    categoryData: CreateCategoryRequest,
  ): Promise<Category> => {
    const response = await axios.post(CATEGORIES_ENDPOINT, categoryData, {
      headers: getAuthHeaders(),
    });
    return response.data;
  },

  // Update a category
  updateCategory: async (
    id: string,
    updates: UpdateCategoryRequest,
  ): Promise<{ message: string }> => {
    const response = await axios.put(`${CATEGORIES_ENDPOINT}/${id}`, updates, {
      headers: getAuthHeaders(),
    });
    return response.data;
  },

  // Delete a category
  deleteCategory: async (id: string): Promise<{ message: string }> => {
    const response = await axios.delete(`${CATEGORIES_ENDPOINT}/${id}`, {
      headers: getAuthHeaders(),
    });
    return response.data;
  },
};

export default categoryApi;
