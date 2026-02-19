import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:18081/api';

// Create a configured axios instance
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor to include the auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('authToken');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export interface CartItem {
    id: string; // Cart Item ID
    user_id: string;
    product_id: string;
    product_name: string;
    product_image?: string;
    retail_price?: number;
    wholesale_price?: number;
    quantity: number;
    subtotal: number;
}

export interface CartResponse {
    items: CartItem[];
    total_items: number;
    total_price: number;
}

export const cartApi = {
    addToCart: async (productId: string, quantity: number) => {
        console.log("add to cart", productId, quantity);
        const response = await api.post('/cart', {
            product_id: productId,
            quantity: quantity
        });
        console.log("add to cart", response.data);
        return response.data.data;
    },

    getCart: async (): Promise<CartResponse> => {
        const response = await api.get('/cart');
        console.log("get cart", response.data); 
        return response.data.data;
    },

    updateCartItem: async (cartItemId: string, quantity: number) => {
        const response = await api.put(`/cart/${cartItemId}`, {
            quantity: quantity
        });
        return response.data.data;
    },

    removeFromCart: async (cartItemId: string) => {
        const response = await api.delete(`/cart/${cartItemId}`);
        return response.data.data;
    },

    clearCart: async () => {
        const response = await api.delete('/cart/clear');
        return response.data.data;
    }
};
