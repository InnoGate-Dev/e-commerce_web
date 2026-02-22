import axios from 'axios';
import { Requirement } from './requirementApi';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:18081/api/v1';

export interface ProductSearchResult {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
}

export interface ShopSearchResult {
  id: string;
  name: string;
  description: string;
}

export interface SearchResponse<T> {
  results: T[];
  total_hits: number;
  processing_time_ms: number;
}

export const searchApi = {
  searchProducts: async (query: string, limit?: number): Promise<SearchResponse<ProductSearchResult>> => {
    try {
      const params: any = { q: query };
      if (limit) {
        params.limit = limit;
      }
      const response = await axios.get(`${API_BASE_URL}/v1/search`, {
        params: params
      });
      console.log("search responce data => ");
      console.log(response.data);
      return response.data;
    } catch (error) {
      console.error("Failed to search products", error);
      return { results: [], total_hits: 0, processing_time_ms: 0 };
    }
  },

  searchShops: async (query: string): Promise<SearchResponse<ShopSearchResult>> => {
    try {
      const response = await axios.get(`${API_BASE_URL}/v1/search/shops`, {
        params: { q: query }
      });
      console.log("search responce data => ");
      console.log(response.data);
      return response.data;
    } catch (error) {
      console.error("Failed to search shops", error);
      return { results: [], total_hits: 0, processing_time_ms: 0 };
    }
  },

  searchRequirements: async (query: string): Promise<SearchResponse<Requirement>> => {
     try {
      const response = await axios.get(`${API_BASE_URL}/v1/search/requirements`, {
        params: { q: query}
      });
      console.log("search responce data => ");
      console.log(response.data);
      return response.data;
    } catch (error) {
      console.error("Failed to search product requirments", error);
      return { results: [], total_hits: 0, processing_time_ms: 0 };
    }
  },

  // Suggestions/autocomplete endpoint - use same search endpoint with limit
  getRequirementSuggestions: async (query: string): Promise<any[]> => {
    try {
      const response = await axios.get(`${API_BASE_URL}/v1/search/requirements`, {
        params: { q: query, limit: 5 }
      });
      return response.data.results || [];
    } catch (error) {
      console.error("Failed to get requirement suggestions", error);
      return [];
    }
  }
};
