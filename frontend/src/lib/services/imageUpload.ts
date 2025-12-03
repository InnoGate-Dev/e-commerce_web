import axios from 'axios';

const backendServer: string =
  import.meta.env.VITE_BACKEND_URL || "http://localhost:18080";

interface UploadResponse {
  success: boolean;
  imageUrl?: string;
  error?: string;
}

/**
 * Uploads an image file to Google Cloud Storage via backend
 * @param file - The image file to upload
 * @param folder - The folder path in the bucket (e.g., 'profile-images', 'product-images')
 * @returns Promise with upload response
 */
export const uploadImageToGCS = async (
  file: File,
  folder: string = 'profile-images'
): Promise<UploadResponse> => {
  try {
    // Validate file
    if (!file) {
      return { success: false, error: 'No file provided' };
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      return { success: false, error: 'File must be an image' };
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return { success: false, error: 'Image must be smaller than 5MB' };
    }

    // Create FormData
    const formData = new FormData();
    formData.append('image', file);
    formData.append('folder', folder);

    // Upload to backend
    const response = await axios.post(
      `${backendServer}/api/upload/image`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000, // 30 seconds timeout
      }
    );

    if (response.data.success) {
      return {
        success: true,
        imageUrl: response.data.imageUrl,
      };
    } else {
      return {
        success: false,
        error: response.data.error || 'Upload failed',
      };
    }
  } catch (error) {
    console.error('Image upload error:', error);

    if (axios.isAxiosError(error)) {
      const message = error.response?.data?.error || error.message;
      return { success: false, error: message };
    }

    return { success: false, error: 'Upload failed' };
  }
};

/**
 * Compresses an image file before upload
 * @param file - The original image file
 * @param maxWidth - Maximum width in pixels
 * @param maxHeight - Maximum height in pixels
 * @param quality - JPEG quality (0.1 to 1.0)
 * @returns Promise with compressed file
 */
export const compressImage = (
  file: File,
  maxWidth: number = 800,
  maxHeight: number = 800,
  quality: number = 0.8
): Promise<File> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      // Calculate new dimensions
      let { width, height } = img;

      if (width > height) {
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = (width * maxHeight) / height;
          height = maxHeight;
        }
      }

      // Set canvas size
      canvas.width = width;
      canvas.height = height;

      // Draw and compress
      ctx?.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (blob) {
            const compressedFile = new File([blob], file.name, {
              type: file.type,
              lastModified: Date.now(),
            });
            resolve(compressedFile);
          } else {
            reject(new Error('Failed to compress image'));
          }
        },
        file.type,
        quality
      );
    };

    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = URL.createObjectURL(file);
  });
};

/**
 * Validates image file before upload
 * @param file - The file to validate
 * @returns Validation result
 */
export const validateImageFile = (file: File): { valid: boolean; error?: string } => {
  // Check if file exists
  if (!file) {
    return { valid: false, error: 'No file selected' };
  }

  // Check file type
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: 'Only JPEG, PNG, and WebP images are allowed' };
  }

  // Check file size (5MB max)
  const maxSize = 5 * 1024 * 1024;
  if (file.size > maxSize) {
    return { valid: false, error: 'Image must be smaller than 5MB' };
  }

  return { valid: true };
};

/**
 * Generates a preview URL for an image file
 * @param file - The image file
 * @returns Object URL for preview
 */
export const generateImagePreview = (file: File): string => {
  return URL.createObjectURL(file);
};

/**
 * Cleans up object URLs to prevent memory leaks
 * @param url - The object URL to revoke
 */
export const cleanupImagePreview = (url: string): void => {
  URL.revokeObjectURL(url);
};
