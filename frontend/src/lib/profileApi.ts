import { authService } from './auth/auth';

// Get backend URL from environment variables or use a default
const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:18081';

// Profile API interfaces
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  is_seller?: boolean;
  profile_image?: string;
  created_at: string;
  updated_at: string;
}

export interface UpdateProfileRequest {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  is_seller?: boolean;
  profile_image?: string;
}

export interface ChangePasswordRequest {
  new_password: string;
}

// Profile API functions
export const profileApi = {
  // Get current user profile
  getUserProfile: async (userId: string): Promise<UserProfile> => {
    const token = authService.getToken();
    
    if (!token) {
      throw new Error('Authentication token not found');
    }

    if (!userId) {
      throw new Error('User ID not found');
    }

    const response = await fetch(`${API_BASE_URL}/api/users/${userId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Failed to fetch profile');
    }

    const result = await response.json();
    // Handle nested response structure {success: true, data: {...}}
    return result.data || result;
  },

  // Update user profile
  updateProfile: async (userId: string, updates: UpdateProfileRequest): Promise<{ message: string }> => {
    const token = authService.getToken();
    
    if (!token) {
      throw new Error('Authentication token not found');
    }

    if (!userId) {
      throw new Error('User ID not found');
    }

    const response = await fetch(`${API_BASE_URL}/api/users/${userId}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Failed to update profile');
    }

    const result = await response.json();
    // Handle nested response structure {success: true, data: {...}}
    return result.data || result;
  },

  // Change password
  changePassword: async (userId: string, currentPassword: string, newPassword: string): Promise<{ message: string }> => {
    const token = authService.getToken();
    
    if (!userId) {
      throw new Error('User ID not found');
    }

    if (!token) {
      throw new Error('Authentication token not found');
    }

    const response = await fetch(
      `${API_BASE_URL}/api/users/${userId}/password`,
      {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          current_password: currentPassword,
          new_password: newPassword 
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      // Backend sends: {success: false, error: {message: "Current password is incorrect", code: 401, details: "..."}}
      // Extract the message from the nested error object
      const errorMessage = errorData.error?.message || errorData.message || errorData.error || 'Failed to change password';
      throw new Error(errorMessage);
    }

    return response.json();
  },

  // Upload profile image
  uploadProfileImage: async (userId: string, file: File): Promise<{ message: string; file: any; user: UserProfile }> => {
    const token = authService.getToken();
    
    if (!userId) {
      throw new Error('User ID not found');
    }

    if (!token) {
      throw new Error('Authentication token not found');
    }

    const formData = new FormData();
    formData.append('profile_image', file);

    const response = await fetch(
      `${API_BASE_URL}/api/users/${userId}/upload-profile-image`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Failed to upload image');
    }

    return response.json();
  },
};

export default profileApi;
