import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:18081/api';

const getAuthToken = () => localStorage.getItem('authToken');

export interface ProductReview {
  id: string;
  product_id: string;
  customer_id: string;
  rating: number;
  comment?: string;
  created_at: string;
  updated_at: string;
  customer_name?: string;
}

export interface ProductReviewStats {
  total_reviews: number;
  average_rating: number;
  rating_distribution: {
    [key: number]: number;
  };
}

export const reviewApi = {
  // Get reviews for seller's products
  getSellerProductReviews: async (productId?: string) => {
    const token = getAuthToken();
    const url = productId 
      ? `${API_BASE_URL}/reviews/product/${productId}`
      : `${API_BASE_URL}/reviews`; // Assuming you have an endpoint for all seller reviews
    
    const response = await axios.get(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  getReviewById: async (reviewId: string) => {
    const token = getAuthToken();
    const response = await axios.get(`${API_BASE_URL}/reviews/${reviewId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },
};

export default reviewApi;
