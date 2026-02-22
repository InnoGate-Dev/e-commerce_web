import axios from 'axios';
import { authService } from './auth/auth';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:18081/api';

const getAuthToken = () => {
  return authService.getToken();
};

export interface Product {
    id: string;
    shop_id: string;
    seller_id: string;
    name: string;
    category_id?: string;
    retail_price?: number;
    wholesale_price?: number;
    min_order_qty: number;
    description?: string;
    images?: string[];
    created_at: string;
    updated_at: string;
    category_name?: string;
    shop_name?: string;
    seller_name?: string;
    average_rating?: number;
    review_count?: number;
    stock_quantity: number;
}

export interface ProductsResponse {
    products: Product[];
    total: number;
    page: number;
    limit: number;
    total_pages: number;
}

export interface ProductFilter {
    page?: number;
    limit?: number;
    search?: string;
    category_id?: string;
    shop_id?: string;
    min_price?: number;
    max_price?: number;
    section?: string; // For frontend logic, might map to category or handled client side
}

export const productApi = {
    getProduct: async (id: string): Promise<Product | null> => {
        try {
            const token = getAuthToken();
            const headers: any = {};
            if (token) {
                headers.Authorization = `Bearer ${token}`;
            }
            
            const response = await axios.get(`${API_BASE_URL}/products/${id}`, {
                headers,
            });
            // Backend returns { success: true, data: Product }
            return response.data?.data ?? response.data;
        } catch (error) {
            console.error(`Failed to fetch product ${id}`, error);
            return null;
        }
    },

    getProducts: async (filter: ProductFilter = {}): Promise<ProductsResponse> => {
        try {
            const token = getAuthToken();
            const headers: any = {};
            if (token) {
                headers.Authorization = `Bearer ${token}`;
            }

            const params = new URLSearchParams();
            if (filter.page) params.append('page', filter.page.toString());
            if (filter.limit) params.append('limit', filter.limit.toString());
            if (filter.search) params.append('search', filter.search);
            if (filter.category_id) params.append('category_id', filter.category_id);
            if (filter.shop_id) params.append('shop_id', filter.shop_id);
            if (filter.min_price) params.append('min_price', filter.min_price.toString());
            if (filter.max_price) params.append('max_price', filter.max_price.toString());

            const response = await axios.get(`${API_BASE_URL}/products`, {
                headers,
                params,
            });
            // The backend returns { success: true, data: { products: [], ... } }
            // axios response.data is the whole JSON object.
            // So response.data.data contains the actual payload.
            const payload = response.data.data || {};
            
            return {
                products: payload.products || [],
                total: payload.total || 0,
                page: payload.page || 1,
                limit: payload.limit || 10,
                total_pages: payload.total_pages || 0
            };
        } catch (error) {
            console.error('Failed to fetch products', error);
            // Return empty structure on error to prevent crashes
            return {
                products: [],
                total: 0,
                page: 1,
                limit: 10,
                total_pages: 0
            };
        }
    }
};

export default productApi;
