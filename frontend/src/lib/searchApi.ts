import axios from 'axios';
import { requirementApi, Requirement } from './requirementApi';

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
  searchProducts: async (query: string, limit: number = 20): Promise<SearchResponse<ProductSearchResult>> => {
    try {
      const response = await axios.get(`${API_BASE_URL}/search`, {
        params: { q: query, limit }
      });
      return response.data;
    } catch (error) {
      console.error("Failed to search products", error);
      return { results: [], total_hits: 0, processing_time_ms: 0 };
    }
  },

  searchShops: async (query: string, limit: number = 20): Promise<SearchResponse<ShopSearchResult>> => {
    try {
      const response = await axios.get(`${API_BASE_URL}/search/shops`, {
        params: { q: query, limit }
      });
      return response.data;
    } catch (error) {
      console.error("Failed to search shops", error);
      return { results: [], total_hits: 0, processing_time_ms: 0 };
    }
  },

  searchRequirements: async (query: string, limit: number = 100): Promise<SearchResponse<Requirement>> => {
    try {
      // Backend doesn't support search yet, so we fetch all (with limit) and filter client-side
      const response = await requirementApi.getAllRequirements(1, limit);
      const allRequirements = response.data?.requirements || [];
      
      if (!query) {
        return { 
          results: allRequirements, 
          total_hits: response.data?.total || 0, 
          processing_time_ms: 0 
        };
      }

      const lowerQuery = query.toLowerCase();
      const filtered = allRequirements.filter((req: Requirement) => 
        req.name.toLowerCase().includes(lowerQuery) || 
        (req.description && req.description.toLowerCase().includes(lowerQuery))
      );

      return {
        results: filtered,
        total_hits: filtered.length,
        processing_time_ms: 0
      };
    } catch (error) {
      console.error("Failed to search requirements", error);
      return { results: [], total_hits: 0, processing_time_ms: 0 };
    }
  }
};
