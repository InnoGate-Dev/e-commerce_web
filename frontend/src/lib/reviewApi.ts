import axios from "axios";

import { authService } from "./auth/auth";

const API_BASED_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const getAuthToken = () => {
    return authService.getToken();
};

// ── Types ──────────────────────────────────────────────────────────────────────

export interface ProductReview {
    id: string;
    product_id: string;
    customer_id: string;
    rating: number;
    comment?: string;
    created_at: string;
    updated_at: string;
    customer_name?: string;
    product_name?: string;
}

export interface CreateReviewRequest {
    rating: number;
    comment?: string;
}

export interface UpdateReviewRequest {
    rating?: number;
    comment?: string;
}

export interface ReviewsResponse {
    reviews: ProductReview[];
    total: number;
    page: number;
    limit: number;
    total_pages: number;
}

// ── API ────────────────────────────────────────────────────────────────────────

export const reviewApi = {
    /**
     * Get all reviews for a product (public endpoint – no auth required).
     */
    getProductReviews: async (
        productId: string,
        page = 1,
        limit = 10
    ): Promise<ReviewsResponse | null> => {
        try {
            const response = await axios.get(
                `${API_BASED_URL}/products/${productId}/reviews`,
                { params: { page, limit } }
            );
            // Backend returns { success, data: ReviewsResponse }
            return response.data?.data ?? response.data;
        } catch (error) {
            console.error(`Failed to fetch reviews for product ${productId}`, error);
            return null;
        }
    },

    /**
     * Get a single review by ID (public endpoint – no auth required).
     */
    getReviewById: async (reviewId: string): Promise<ProductReview | null> => {
        try {
            const response = await axios.get(`${API_BASED_URL}/reviews/${reviewId}`);
            return response.data;
        } catch (error) {
            console.error(`Failed to fetch review ${reviewId}`, error);
            return null;
        }
    },

    /**
     * Get all reviews for the authenticated customer.
     */
    getCustomerReviews: async (
        page = 1,
        limit = 10
    ): Promise<ReviewsResponse | null> => {
        try {
            const token = getAuthToken();
            const response = await axios.get(
                `${API_BASED_URL}/users/me/reviews`,
                { 
                    params: { page, limit },
                    headers: { Authorization: `Bearer ${token}` }
                }
            );
            return response.data?.data ?? response.data;
        } catch (error) {
            console.error(`Failed to fetch customer reviews`, error);
            return null;
        }
    },

    /**
     * Create a review for a product (requires customer auth).
     */
    createReview: async (
        productId: string,
        data: CreateReviewRequest
    ): Promise<ProductReview | null> => {
        try {
            const token = getAuthToken();
            console.log(data);
            const response = await axios.post(
                `${API_BASED_URL}/products/${productId}/reviews`,
                data,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            
            return response.data;
        } catch (error) {
            console.error(`Failed to create review for product ${productId}`, error);
            return null;
        }
    },

    /**
     * Update an existing review (requires auth; only the owner or admin can update).
     */
    updateReview: async (
        reviewId: string,
        data: UpdateReviewRequest
    ): Promise<boolean> => {
        try {
            const token = getAuthToken();
            await axios.put(`${API_BASED_URL}/reviews/${reviewId}`, data, {
                headers: { Authorization: `Bearer ${token}` },
            });
            return true;
        } catch (error) {
            console.error(`Failed to update review ${reviewId}`, error);
            return false;
        }
    },

    /**
     * Delete a review (requires auth; only the owner or admin can delete).
     */
    deleteReview: async (reviewId: string): Promise<boolean> => {
        try {
            const token = getAuthToken();
            await axios.delete(`${API_BASED_URL}/reviews/${reviewId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            return true;
        } catch (error) {
            console.error(`Failed to delete review ${reviewId}`, error);
            return false;
        }
    },
};

export default reviewApi;
