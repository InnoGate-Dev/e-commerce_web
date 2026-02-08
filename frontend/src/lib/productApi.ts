import axios from 'axios';
import { authService } from './auth/auth';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:18081/api';

const getAuthToken = () => {
  return authService.getToken();
};

export interface Product {
    id: string;
    name: string;
    description: string;
    price: number;
    original_price: number;
    stock: number;
    images?: string[];
    rating?: number;
    reviews_count?: number;
    discount: number;
    category_id: string;
    shop_id: string;
    created_at?: string;
    updated_at?: string;
}

export const productApi = {
    getProduct: async (id: string): Promise<Product | null> => {
        try {
            const token = getAuthToken();
            // Allow public access if token is missing? 
            // Product details are usually public.
            const headers: any = {};
            if (token) {
                headers.Authorization = `Bearer ${token}`;
            }
            
            const response = await axios.get(`${API_BASE_URL}/products/${id}`, {
                headers,
            });
            return response.data;
        } catch (error) {
            console.error(`Failed to fetch product ${id}`, error);
            return null;
        }
    }
};

export default productApi;
